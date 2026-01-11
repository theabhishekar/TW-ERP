// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  User,
  Mail,
  Calendar,
  Shield,
  FileText,
  ArrowLeft
} from 'lucide-react';
import CRMViewModal from '@/components/modal/crm-view-modal';
import { showToast } from '@/lib/toast';

interface UserData {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  isVerified: boolean;
  createdAt: string;
  crmIntake?: {
    organizationName?: string;
    userType: string;
    canUpdate?: boolean;
  };
}

interface ProfileUpdateRequest {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: string;
  rejectionReason?: string;
}

export default function ProfileViewPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCRMModal, setShowCRMModal] = useState(false);
  const [updateRequest, setUpdateRequest] =
    useState<ProfileUpdateRequest | null>(null);
  const [requestLoading, setRequestLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userResponse, requestResponse] = await Promise.all([
          fetch('/api/auth/me'),
          fetch('/api/profile-update-request')
        ]);

        if (userResponse.ok) {
          const userData = await userResponse.json();
          setUser(userData.user);
        }

        if (requestResponse.ok) {
          const requestData = await requestResponse.json();
          setUpdateRequest(requestData.data);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className='flex w-full flex-col p-4'>
        <Card>
          <CardHeader>
            <CardTitle>Loading Profile...</CardTitle>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className='flex w-full flex-col p-4'>
        <Card>
          <CardHeader>
            <CardTitle>Profile Not Found</CardTitle>
            <CardDescription>
              Unable to load your profile information.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const handleUpdateRequest = async () => {
    setRequestLoading(true);
    try {
      const response = await fetch('/api/profile-update-request', {
        method: 'POST'
      });

      if (response.ok) {
        const data = await response.json();
        setUpdateRequest(data.data);
        showToast.success(
          'Profile update request submitted successfully!',
          'Your request is being reviewed by our team.'
        );
      } else {
        const error = await response.json();
        showToast.error(
          'Failed to submit request',
          error.error || 'Please try again later.'
        );
      }
    } catch (error) {
      console.error('Error submitting request:', error);
      showToast.error(
        'Failed to submit request',
        'An unexpected error occurred.'
      );
    } finally {
      setRequestLoading(false);
    }
  };

  const getUpdateButtonContent = () => {
    if (user?.crmIntake?.canUpdate) {
      return (
        <Button
          onClick={() => router.push('/crm-intake')}
          className='bg-green-600 hover:bg-green-700'
        >
          Update Profile
        </Button>
      );
    }

    if (updateRequest) {
      if (updateRequest.status === 'PENDING') {
        return (
          <div>
            <Button variant='outline' disabled>
              Request Pending
            </Button>
            <p className='text-muted-foreground mt-2 text-sm'>
              Your profile update request is being reviewed.
            </p>
          </div>
        );
      }

      if (updateRequest.status === 'REJECTED') {
        return (
          <div>
            <Button
              onClick={handleUpdateRequest}
              disabled={requestLoading}
              variant='outline'
            >
              {requestLoading ? 'Submitting...' : 'Request Profile Update'}
            </Button>
            <p className='text-destructive mt-2 text-sm'>
              Previous request rejected: {updateRequest.rejectionReason}
            </p>
          </div>
        );
      }
    }

    return (
      <Button
        onClick={handleUpdateRequest}
        disabled={requestLoading}
        variant='outline'
      >
        {requestLoading ? 'Submitting...' : 'Request Profile Update'}
      </Button>
    );
  };

  return (
    <div className='flex w-full flex-col space-y-6 p-4'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={() => router.back()}
            aria-label='Back'
            title='Back'
            className='h-8 w-8 p-0'
          >
            <ArrowLeft className='h-4 w-4' />
          </Button>
          <div>
            <h2 className='text-3xl font-bold tracking-tight'>Profile</h2>
            <p className='text-muted-foreground'>
              Manage your account settings and preferences.
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <User className='h-5 w-5' />
            Personal Information
          </CardTitle>
          <CardDescription>
            Your basic account information and details.
          </CardDescription>
          <div className='mt-4 flex gap-3'>
            {!user.crmIntake ? (
              <div>
                <Button
                  onClick={() => (window.location.href = '/crm-intake')}
                  className='bg-blue-600 hover:bg-blue-700'
                >
                  Complete Profile
                </Button>
                <p className='text-muted-foreground mt-2 text-sm'>
                  Complete your profile to access all features and start
                  creating projects.
                </p>
              </div>
            ) : (
              <Button
                onClick={() => setShowCRMModal(true)}
                variant='outline'
                className='flex items-center gap-2'
              >
                <FileText className='h-4 w-4' />
                View CRM Form
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <div className='space-y-2'>
              <Label htmlFor='firstName'>First Name</Label>
              <Input
                id='firstName'
                value={user.firstName || ''}
                disabled
                className='bg-muted'
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='lastName'>Last Name</Label>
              <Input
                id='lastName'
                value={user.lastName || ''}
                disabled
                className='bg-muted'
              />
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='email' className='flex items-center gap-2'>
              <Mail className='h-4 w-4' />
              Email Address
            </Label>
            <Input
              id='email'
              value={user.email}
              disabled
              className='bg-muted'
            />
          </div>
        </CardContent>
      </Card>

      {/* Additional Profile Information */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>Your detailed account information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-2'>
            <div>
              <p className='text-sm font-medium'>Email</p>
              <p className='text-muted-foreground text-sm'>{user.email}</p>
            </div>
            <div>
              <p className='text-sm font-medium'>Name</p>
              <p className='text-muted-foreground text-sm'>
                {user.firstName} {user.lastName}
              </p>
            </div>
            {user.crmIntake && (
              <>
                <div>
                  <p className='text-sm font-medium'>Organization</p>
                  <p className='text-muted-foreground text-sm'>
                    {user.crmIntake.organizationName || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className='text-sm font-medium'>User Type</p>
                  <p className='text-muted-foreground text-sm'>
                    {user.crmIntake.userType.replace('_', ' ')}
                  </p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Shield className='h-5 w-5' />
            Account Status
          </CardTitle>
          <CardDescription>
            Your account role and verification status.
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex items-center justify-between'>
            <Label>Role</Label>
            <Badge variant='outline'>{user.role.replace('_', ' ')}</Badge>
          </div>

          <div className='flex items-center justify-between'>
            <Label>Verification Status</Label>
            <Badge variant={user.isVerified ? 'default' : 'secondary'}>
              {user.isVerified ? 'Verified' : 'Pending'}
            </Badge>
          </div>

          <div className='flex items-center justify-between'>
            <Label className='flex items-center gap-2'>
              <Calendar className='h-4 w-4' />
              Member Since
            </Label>
            <span className='text-muted-foreground text-sm'>
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Update Profile</CardTitle>
          <CardDescription>
            Request permission to update your profile information.
          </CardDescription>
        </CardHeader>
        <CardContent>{getUpdateButtonContent()}</CardContent>
      </Card>

      {/* CRM View Modal */}
      <CRMViewModal
        isOpen={showCRMModal}
        onClose={() => setShowCRMModal(false)}
      />
    </div>
  );
}
