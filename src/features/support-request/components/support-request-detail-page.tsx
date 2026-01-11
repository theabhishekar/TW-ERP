// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  IconArrowLeft,
  IconUser,
  IconCalendar,
  IconTag,
  IconClock
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ElapsedTime } from '@/components/ui/elapsed-time';
import { SupportRequestChat } from '@/components/support-request-chat';

interface SupportRequest {
  id: string;
  title: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  category: string;
  comments?: string | null;
  relatedRecordId?: string | null;
  relatedRecordType?: string | null;
  relatedRecordSubType?: string | null;
  relatedRecordTitle?: string | null;
  projectStage?: string | null;
  requestedBy: {
    firstName: string;
    lastName: string;
    email: string;
  };
  assignedTo?: {
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface CurrentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'INTERNAL_USER' | 'CLIENT';
}

const statusColors = {
  OPEN: 'bg-blue-100 text-blue-800',
  IN_PROGRESS: 'bg-purple-100 text-purple-800',
  RESOLVED: 'bg-green-100 text-green-800',
  CLOSED: 'bg-muted text-muted-foreground'
};

interface Props {
  requestId: string;
}

export default function SupportRequestDetailPage({ requestId }: Props) {
  const router = useRouter();
  const [request, setRequest] = useState<SupportRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    fetchSupportRequest();
    fetchCurrentUser();
  }, [requestId]);

  const fetchCurrentUser = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        setCurrentUser(data.user);
      }
    } catch (error) {
      console.error('Error fetching current user:', error);
    }
  };

  const fetchSupportRequest = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/support-requests/${requestId}`);
      if (response.ok) {
        const data = await response.json();
        setRequest(data.request);
      } else {
        toast.error('Failed to fetch support request');
      }
    } catch (error) {
      console.error('Error fetching support request:', error);
      toast.error('Error loading support request');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/support-requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        toast.success('Status updated successfully');
        fetchSupportRequest();
      } else {
        toast.error('Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Error updating status');
    }
  };

  if (loading) {
    return (
      <div className='container mx-auto p-6'>
        <div className='flex items-center justify-center py-8'>
          <div className='text-center'>
            <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600'></div>
            <p className='text-muted-foreground'>Loading support request...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className='container mx-auto p-6'>
        <div className='py-8 text-center'>
          <p className='text-muted-foreground'>Support request not found</p>
          <Button onClick={() => router.back()} className='mt-4'>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className='container mx-auto p-6'>
      <div className='flex flex-col gap-6'>
        {/* Header */}
        <div className='flex items-center gap-4'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => router.back()}
            className='flex items-center justify-center p-2'
          >
            <IconArrowLeft className='h-4 w-4' />
          </Button>
          <div>
            <h1 className='text-3xl font-bold'>Support Request Details</h1>
            <p className='text-muted-foreground'>
              Complete information about the support request
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          {/* Left Column - Main Details */}
          <div className='space-y-6 lg:col-span-2'>
            {/* Project Information */}
            <Card>
              <CardHeader>
                <CardTitle>Project Information</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  <div>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Record ID
                    </label>
                    <p className='text-lg font-semibold'>
                      {request.relatedRecordId ||
                        (request.description + ' ' + request.title).match(
                          /TW\/[A-Z]+\/\d+\/\d+/
                        )?.[0] ||
                        request.id.slice(0, 8)}
                    </p>
                  </div>
                  <div>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Project Type
                    </label>
                    <div className='mt-1'>
                      <Badge
                        className={
                          request.relatedRecordType === 'PROJECT' ||
                          request.title.includes('Project')
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-green-100 text-green-800'
                        }
                      >
                        {request.relatedRecordType === 'PROJECT' ||
                        request.title.includes('Project')
                          ? 'PD'
                          : 'FAB & MFG'}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Project Name
                    </label>
                    <p className='font-medium'>
                      {request.relatedRecordTitle ||
                        request.title.replace(
                          /^Support for (Project|Order):\s*/,
                          ''
                        )}
                    </p>
                  </div>
                  <div>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Category
                    </label>
                    <p>{request.category}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Client Text */}
            <Card>
              <CardHeader>
                <CardTitle>Client Text</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='bg-muted/50 rounded-lg border-l-4 border-blue-500 p-4'>
                  <p className='text-foreground whitespace-pre-wrap'>
                    {request.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Team Discussion Chat */}
            <SupportRequestChat
              supportRequestId={requestId}
              currentUserId={currentUser?.id}
            />
          </div>

          {/* Right Column - Status & Actions */}
          <div className='space-y-6'>
            {/* Status Card */}
            <Card>
              <CardHeader>
                <CardTitle>Status & Actions</CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Current Status
                  </label>
                  <div className='mt-1'>
                    <Badge className={statusColors[request.status]}>
                      {request.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>

                <div>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Update Status
                  </label>
                  <Select
                    value={request.status}
                    onValueChange={handleStatusUpdate}
                  >
                    <SelectTrigger className='mt-1'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='OPEN'>Open</SelectItem>
                      <SelectItem value='IN_PROGRESS'>In Progress</SelectItem>
                      <SelectItem value='RESOLVED'>Resolved</SelectItem>
                      <SelectItem value='CLOSED'>Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Waiting Time
                  </label>
                  <div className='mt-1'>
                    <ElapsedTime createdAt={request.createdAt} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Client Information */}
            <Card>
              <CardHeader>
                <CardTitle>Client Information</CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                <div className='flex items-center gap-2'>
                  <IconUser className='text-muted-foreground h-4 w-4' />
                  <span>
                    {request.requestedBy.firstName}{' '}
                    {request.requestedBy.lastName}
                  </span>
                </div>
                <div className='flex items-center gap-2'>
                  <IconTag className='text-muted-foreground h-4 w-4' />
                  <span>{request.requestedBy.email}</span>
                </div>
                <div className='flex items-center gap-2'>
                  <IconCalendar className='text-muted-foreground h-4 w-4' />
                  <span>
                    {new Date(request.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {request.assignedTo && (
                  <div className='border-t pt-2'>
                    <p className='text-muted-foreground text-sm font-medium'>
                      Assigned To
                    </p>
                    <p>
                      {request.assignedTo.firstName}{' '}
                      {request.assignedTo.lastName}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
