// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  createUserSchema,
  type CreateUserFormData
} from '@/lib/validations/user';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function CreateUserPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: '',
    department: ''
  });
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);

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

  useEffect(() => {
    // Fetch current user role to determine if Manager creation is allowed
    (async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const json = await res.json();
          setCurrentUserRole(json?.user?.role || null);
        }
      } catch (err) {
        console.error('Failed to fetch current user role', err);
      }
    })();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRoleChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      role: value,
      // Clear department if not Internal User or Manager
      department:
        value === 'INTERNAL_USER' || value === 'MANAGER' ? prev.department : ''
    }));
  };

  const handleDepartmentChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      department: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form data using Zod schema
    try {
      createUserSchema.parse(formData);
    } catch (error: any) {
      if (error.errors && error.errors.length > 0) {
        toast.error(error.errors[0].message);
      } else {
        toast.error('Please check your input and try again');
      }
      return;
    }

    setIsLoading(true);

    // Prevent non-admins from creating MANAGER accounts
    if (formData.role === 'MANAGER' && currentUserRole !== 'ADMIN') {
      toast.error('Only admins may create Manager accounts');
      setIsLoading(false);
      return;
    }
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.details && data.details.length > 0) {
          // Handle Zod validation errors from backend
          toast.error(data.details[0].message);
        } else {
          throw new Error(data.error || 'Failed to create user');
        }
        return;
      }

      toast.success('User created successfully');
      router.push('/admin/users');
    } catch (error: any) {
      console.error('Create user error:', error);
      toast.error(error.message || 'Failed to create user');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='flex-1 space-y-4 p-4 pt-6 md:p-8'>
      <div className='flex items-center space-x-2'>
        <Link href='/admin/users'>
          <Button variant='ghost' size='sm'>
            <ArrowLeft className='mr-2 h-4 w-4' />
            Back to Users
          </Button>
        </Link>
      </div>

      <div className='flex items-center justify-between space-y-2'>
        <h2 className='text-3xl font-bold tracking-tight'>Add New User</h2>
      </div>

      <div className='mx-auto max-w-2xl'>
        <Card>
          <CardHeader>
            <CardTitle>Create User Account</CardTitle>
            <CardDescription>
              Add a new client or internal user to the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className='space-y-4'>
              <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-2'>
                  <Label htmlFor='firstName'>First Name</Label>
                  <Input
                    id='firstName'
                    name='firstName'
                    type='text'
                    placeholder='Enter first name'
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='lastName'>Last Name</Label>
                  <Input
                    id='lastName'
                    name='lastName'
                    type='text'
                    placeholder='Enter last name'
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='email'>Email Address</Label>
                <Input
                  id='email'
                  name='email'
                  type='email'
                  placeholder='Enter email address'
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className='space-y-2'>
                <Label htmlFor='password'>Password</Label>
                <Input
                  id='password'
                  name='password'
                  type='password'
                  placeholder='Enter password (minimum 6 characters)'
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  minLength={6}
                />
              </div>

              <div className='space-y-2'>
                <Label htmlFor='role'>User Role</Label>
                <Select onValueChange={handleRoleChange} required>
                  <SelectTrigger>
                    <SelectValue placeholder='Select user role' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='CLIENT'>Client</SelectItem>
                    <SelectItem value='INTERNAL_USER'>Internal User</SelectItem>
                    {currentUserRole === 'ADMIN' && (
                      <SelectItem value='MANAGER'>Manager</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              {(formData.role === 'INTERNAL_USER' ||
                formData.role === 'MANAGER') && (
                <div className='space-y-2'>
                  <Label htmlFor='department'>
                    Department {formData.role === 'MANAGER' && '(Optional)'}
                  </Label>
                  <Select
                    onValueChange={handleDepartmentChange}
                    required={formData.role === 'INTERNAL_USER'}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Select department' />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept: any) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className='flex gap-4 pt-4'>
                <Button type='submit' disabled={isLoading} className='flex-1'>
                  {isLoading && (
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  )}
                  Create User
                </Button>
                <Link href='/admin/users' className='flex-1'>
                  <Button type='button' variant='outline' className='w-full'>
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
