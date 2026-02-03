// @ts-nocheck
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
  department: string | null;
  crmIntake: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    organizationName: string | null;
    shippingAddress: string | null;
    billingAddress: string | null;
    userType: string;
    otherUserType: string | null;
    projectDescription: string;
    discoverySource: string;
    otherSource: string | null;
  } | null;
}

interface UserEditFormProps {
  user: User;
}

export function UserEditForm({ user }: UserEditFormProps) {
  const departments = [
    'ARP',
    'Laser',
    'Metal',
    'Wood',
    'Textile',
    'Ceramics',
    '3DP',
    'PCB',
    'Sensor Lab',
    'Electronics Lab'
  ];

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    department: user.department || '',
    fullName: user.crmIntake?.fullName || '',
    email: user.crmIntake?.email || user.email,
    phone: user.crmIntake?.phone || '',
    organizationName: user.crmIntake?.organizationName || '',
    shippingAddress: user.crmIntake?.shippingAddress || '',
    billingAddress: user.crmIntake?.billingAddress || '',
    userType: user.crmIntake?.userType || 'INDIVIDUAL',
    otherUserType: user.crmIntake?.otherUserType || '',
    projectDescription: user.crmIntake?.projectDescription || '',
    discoverySource: user.crmIntake?.discoverySource || 'WEBSITE',
    otherSource: user.crmIntake?.otherSource || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/users/${user.id}/edit`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        toast.success('User updated successfully');
        router.push(`/admin/users/${user.id}`);
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update user');
      }
    } catch (error) {
      toast.error('Error updating user');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <Link href={`/admin/users/${user.id}`}>
            <Button variant='outline' className='mb-4'>
              <ArrowLeft className='mr-2 h-4 w-4' />
              Back to User Details
            </Button>
          </Link>
          <h1 className='text-3xl font-bold'>Edit User</h1>
          <p className='text-muted-foreground'>{user.email}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className='space-y-6'>
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <Label htmlFor='firstName'>First Name</Label>
                <Input
                  id='firstName'
                  value={formData.firstName}
                  onChange={(e) =>
                    handleInputChange('firstName', e.target.value)
                  }
                />
              </div>
              <div>
                <Label htmlFor='lastName'>Last Name</Label>
                <Input
                  id='lastName'
                  value={formData.lastName}
                  onChange={(e) =>
                    handleInputChange('lastName', e.target.value)
                  }
                />
              </div>
            </div>

            {(user.role === 'INTERNAL_USER' || user.role === 'MANAGER') && (
              <div>
                <Label htmlFor='department'>
                  Department {user.role === 'MANAGER' && '(Optional)'}
                </Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) =>
                    handleInputChange('department', value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder='Select department' />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div>
              <Label htmlFor='fullName'>Full Name (CRM)</Label>
              <Input
                id='fullName'
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor='email'>Email (CRM)</Label>
              <Input
                id='email'
                type='email'
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor='phone'>Phone</Label>
              <Input
                id='phone'
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor='organizationName'>Organization Name</Label>
              <Input
                id='organizationName'
                value={formData.organizationName}
                onChange={(e) =>
                  handleInputChange('organizationName', e.target.value)
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Address Information</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <Label htmlFor='shippingAddress'>Shipping Address</Label>
              <Textarea
                id='shippingAddress'
                value={formData.shippingAddress}
                onChange={(e) =>
                  handleInputChange('shippingAddress', e.target.value)
                }
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor='billingAddress'>Billing Address</Label>
              <Textarea
                id='billingAddress'
                value={formData.billingAddress}
                onChange={(e) =>
                  handleInputChange('billingAddress', e.target.value)
                }
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>User Type & Project Information</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <Label htmlFor='userType'>User Type</Label>
              <Select
                value={formData.userType}
                onValueChange={(value) => handleInputChange('userType', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='INDIVIDUAL'>Individual</SelectItem>
                  <SelectItem value='STARTUP'>Startup</SelectItem>
                  <SelectItem value='INDUSTRY_CORPORATION'>
                    Industry Corporation
                  </SelectItem>
                  <SelectItem value='ACADEMIA_UNIVERSITY'>
                    Academia/University
                  </SelectItem>
                  <SelectItem value='VENDOR'>Vendor</SelectItem>
                  <SelectItem value='OTHER'>Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.userType === 'OTHER' && (
              <div>
                <Label htmlFor='otherUserType'>Other User Type</Label>
                <Input
                  id='otherUserType'
                  value={formData.otherUserType}
                  onChange={(e) =>
                    handleInputChange('otherUserType', e.target.value)
                  }
                />
              </div>
            )}
            <div>
              <Label htmlFor='projectDescription'>Project Description</Label>
              <Textarea
                id='projectDescription'
                value={formData.projectDescription}
                onChange={(e) =>
                  handleInputChange('projectDescription', e.target.value)
                }
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Discovery Information</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <Label htmlFor='discoverySource'>How did you discover us?</Label>
              <Select
                value={formData.discoverySource}
                onValueChange={(value) =>
                  handleInputChange('discoverySource', value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='NEWSLETTER'>Newsletter</SelectItem>
                  <SelectItem value='SOCIAL_MEDIA'>Social Media</SelectItem>
                  <SelectItem value='WEBSITE'>Website</SelectItem>
                  <SelectItem value='WALK_IN'>Walk In</SelectItem>
                  <SelectItem value='REFERRAL'>Referral</SelectItem>
                  <SelectItem value='OTHER'>Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.discoverySource === 'OTHER' && (
              <div>
                <Label htmlFor='otherSource'>Other Source</Label>
                <Input
                  id='otherSource'
                  value={formData.otherSource}
                  onChange={(e) =>
                    handleInputChange('otherSource', e.target.value)
                  }
                />
              </div>
            )}
          </CardContent>
        </Card>

        <div className='flex justify-end space-x-4'>
          <Link href={`/admin/users/${user.id}`}>
            <Button type='button' variant='outline'>
              Cancel
            </Button>
          </Link>
          <Button type='submit' disabled={loading}>
            <Save className='mr-2 h-4 w-4' />
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
