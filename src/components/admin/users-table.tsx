// @ts-nocheck
'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  canManageUser,
  canSuspendUser,
  canDeleteUser,
  getToggleAction,
  getDisplayStatus,
  getStatusBadgeVariant,
  UserWithStatus,
  UserStatus
} from '@/lib/user-status';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  MoreHorizontal,
  Pencil,
  Search,
  TrendingUp,
  UserX,
  UserCheck,
  Trash2
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { showToast } from '@/lib/toast';

interface User {
  id: string;
  clientId: string | null;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
  isVerified: boolean;
  status: UserStatus;
  createdAt: Date;
  crmIntake: any;
  _count: {
    projects: number;
    orders: number;
  };
  department?: string | null;
}

interface CurrentUser {
  id: string;
  role: 'ADMIN' | 'MANAGER' | 'INTERNAL_USER' | 'CLIENT';
  firstName: string | null;
  lastName: string | null;
  email: string;
}

interface UsersTableProps {
  users: User[];
  currentUser: CurrentUser | null;
}

export function UsersTable({ users, currentUser }: UsersTableProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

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

  const handleUpdateDepartment = async (
    userId: string,
    newDepartment: string
  ) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/edit`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ department: newDepartment })
      });

      if (response.ok) {
        showToast.success('Department updated successfully');
        window.location.reload();
      } else {
        const error = await response.json();
        showToast.error(
          'Failed to update department',
          error.error || 'Please try again later.'
        );
      }
    } catch (error) {
      showToast.error('Error updating department');
    }
  };

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;

    return users.filter((user: any) => {
      const fullName =
        `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase();
      const email = user.email.toLowerCase();
      const role = user.role.toLowerCase();
      const clientId = (user.clientId || '').toLowerCase();
      const search = searchTerm.toLowerCase();

      return (
        fullName.includes(search) ||
        email.includes(search) ||
        role.includes(search) ||
        clientId.includes(search)
      );
    });
  }, [users, searchTerm]);

  const handlePromoteUser = async (userId: string) => {
    if (
      !confirm('Are you sure you want to promote this user to Internal User?')
    )
      return;

    setLoading(userId);
    try {
      const response = await fetch(`/api/admin/users/${userId}/promote`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        window.location.reload();
      } else {
        const error = await response.json();
        showToast.error(
          'Failed to promote user',
          error.error || 'Please try again later.'
        );
      }
    } catch (error) {
      showToast.error('Error promoting user', 'An unexpected error occurred.');
    } finally {
      setLoading(null);
    }
  };

  const handleToggleUserStatus = async (userId: string, user: User) => {
    if (!currentUser) return;

    // Create UserWithStatus objects for permission checking
    const currentUserWithStatus: UserWithStatus = {
      id: currentUser.id,
      role: currentUser.role,
      status: 'ACTIVE', // Admin/Manager users are assumed active
      email: currentUser.email,
      firstName: currentUser.firstName,
      lastName: currentUser.lastName
    };

    const targetUserWithStatus: UserWithStatus = {
      id: user.id,
      role: user.role as any,
      status: user.status,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName
    };

    // Check permissions
    if (!canManageUser(currentUserWithStatus, targetUserWithStatus)) {
      showToast.error(
        'Permission denied',
        'You do not have permission to manage this user.'
      );
      return;
    }

    const action = getToggleAction(targetUserWithStatus);
    console.log(
      `Attempting to ${action} user ${userId}, current status: ${user.status}`
    );

    if (
      !confirm(
        `Are you sure you want to ${action} this user? ${action === 'suspend' ? 'They will not be able to access the system.' : 'They will regain access to the system.'}`
      )
    )
      return;

    setLoading(userId);
    try {
      console.log(`Making request to /api/admin/users/${userId}/status`);
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('Response status:', response.status);

      let responseData;
      try {
        const rawResponse = await response.text();
        console.log('Raw response:', rawResponse);
        responseData = JSON.parse(rawResponse);
        console.log('Parsed response data:', responseData);
      } catch (parseError) {
        console.error('JSON parsing error:', parseError);
        showToast.error('Server error', 'Server returned invalid response.');
        return;
      }

      if (response.ok && responseData.success) {
        console.log(`Successfully ${action}d user`);
        window.location.reload();
      } else {
        console.error('Error response:', responseData);
        showToast.error(
          `Failed to ${action} user`,
          responseData.error || 'Please try again later.'
        );
      }
    } catch (error) {
      console.error(`Error ${action}ing user:`, error);
      showToast.error(
        `Error ${action}ing user`,
        'An unexpected error occurred.'
      );
    } finally {
      setLoading(null);
    }
  };

  const handleDeleteUser = async (userId: string, user: User) => {
    if (!currentUser) return;

    // Create UserWithStatus objects for permission checking
    const currentUserWithStatus: UserWithStatus = {
      id: currentUser.id,
      role: currentUser.role,
      status: 'ACTIVE', // Admin users are assumed active
      email: currentUser.email,
      firstName: currentUser.firstName,
      lastName: currentUser.lastName
    };

    const targetUserWithStatus: UserWithStatus = {
      id: user.id,
      role: user.role as any,
      status: user.status,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName
    };

    // Check permissions
    if (!canDeleteUser(currentUserWithStatus, targetUserWithStatus)) {
      showToast.error(
        'Permission denied',
        'You do not have permission to delete this user.'
      );
      return;
    }

    const userName =
      user.firstName && user.lastName
        ? `${user.firstName} ${user.lastName}`
        : user.email;

    if (
      !confirm(
        `Are you sure you want to permanently delete ${userName}? This action cannot be undone and will remove all associated data including projects, orders, and other records.`
      )
    )
      return;

    setLoading(userId);
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      let responseData;
      try {
        const rawResponse = await response.text();
        responseData = JSON.parse(rawResponse);
      } catch (parseError) {
        console.error('JSON parsing error:', parseError);
        showToast.error('Server error', 'Server returned invalid response.');
        return;
      }

      if (response.ok) {
        showToast.success(
          'User deleted successfully',
          'The user and all associated data have been removed.'
        );
        window.location.reload();
      } else {
        console.error('Error response:', responseData);
        showToast.error(
          'Failed to delete user',
          responseData.error || 'Please try again later.'
        );
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      showToast.error('Error deleting user', 'An unexpected error occurred.');
    } finally {
      setLoading(null);
    }
  };

  const roleColors = {
    ADMIN: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    MANAGER:
      'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    INTERNAL_USER:
      'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    CLIENT: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
  };

  return (
    <div className='space-y-4'>
      <div className='flex justify-end'>
        <div className='relative w-64'>
          <Search className='text-muted-foreground absolute top-2.5 left-2 h-4 w-4' />
          <Input
            placeholder='Search by name, email, role, or client ID...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='pl-8'
          />
        </div>
      </div>
      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Projects</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className='text-right'>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user: User, index: number) => (
              <TableRow key={`user-row-${user.id}-${index}`}>
                <TableCell className='font-mono text-sm'>
                  {user.clientId || '—'}
                </TableCell>
                <TableCell className='font-medium'>
                  <Link
                    href={`/admin/users/${user.id}`}
                    className='text-blue-600 hover:text-blue-800 hover:underline'
                  >
                    {user.firstName && user.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : '—'}
                  </Link>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  {user.role === 'CLIENT' ? (
                    'non'
                  ) : currentUser?.role === 'ADMIN' ? (
                    <Select
                      defaultValue={user.department || undefined}
                      onValueChange={(value) =>
                        handleUpdateDepartment(user.id, value)
                      }
                    >
                      <SelectTrigger className='h-8 w-[140px]'>
                        <SelectValue placeholder='Select' />
                      </SelectTrigger>
                      <SelectContent>
                        {user.role === 'MANAGER' && (
                          <SelectItem value=' '>No Department</SelectItem>
                        )}
                        {departments.map((dept) => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    user.department || '-'
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant='outline'
                    className={roleColors[user.role as keyof typeof roleColors]}
                  >
                    {user.role.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className='flex flex-col gap-1'>
                    <Badge
                      variant='outline'
                      className={
                        user.isVerified
                          ? 'border-green-200 bg-green-100 text-green-800 dark:border-green-800 dark:bg-green-900 dark:text-green-300'
                          : 'border-red-200 bg-red-100 text-red-800 dark:border-red-800 dark:bg-red-900 dark:text-red-300'
                      }
                    >
                      {user.isVerified ? 'Verified' : 'Not Verified'}
                    </Badge>
                    <Badge variant={getStatusBadgeVariant(user.status)}>
                      {getDisplayStatus(user.status)}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>{user._count.projects}</TableCell>
                <TableCell>{user._count.orders}</TableCell>
                <TableCell suppressHydrationWarning>
                  {new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    timeZone: 'UTC'
                  })}
                </TableCell>
                <TableCell className='text-right'>
                  <DropdownMenu key={`dropdown-${user.id}-${index}`}>
                    <DropdownMenuTrigger asChild suppressHydrationWarning>
                      <Button variant='ghost' className='h-8 w-8 p-0'>
                        <span className='sr-only'>Open menu</span>
                        <MoreHorizontal className='h-4 w-4' />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end'>
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      {currentUser?.role === 'ADMIN' && (
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/users/${user.id}/edit`}>
                            <Pencil className='mr-2 h-4 w-4' />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                      )}
                      {/* Promote button - for ADMIN and MANAGER users, only for CLIENT users */}
                      {['ADMIN', 'MANAGER'].includes(currentUser?.role || '') &&
                        user.role === 'CLIENT' && (
                          <DropdownMenuItem
                            onClick={() => handlePromoteUser(user.id)}
                            className='text-blue-600'
                            disabled={loading === user.id}
                          >
                            <TrendingUp className='mr-2 h-4 w-4' />
                            {loading === user.id
                              ? 'Promoting...'
                              : 'Change to Internal User'}
                          </DropdownMenuItem>
                        )}
                      {/* Suspend/Activate button - for ADMIN and MANAGER users */}
                      {['ADMIN', 'MANAGER'].includes(currentUser?.role || '') &&
                        currentUser &&
                        canSuspendUser(
                          {
                            id: currentUser.id,
                            role: currentUser.role,
                            status: 'ACTIVE',
                            email: currentUser.email,
                            firstName: currentUser.firstName,
                            lastName: currentUser.lastName
                          },
                          {
                            id: user.id,
                            role: user.role as any,
                            status: user.status,
                            email: user.email,
                            firstName: user.firstName,
                            lastName: user.lastName
                          }
                        ) && (
                          <DropdownMenuItem
                            onClick={() =>
                              handleToggleUserStatus(user.id, user)
                            }
                            className={
                              user.status === 'SUSPENDED'
                                ? 'text-green-600'
                                : 'text-orange-600'
                            }
                            disabled={loading === user.id}
                          >
                            {user.status === 'SUSPENDED' ? (
                              <UserCheck className='mr-2 h-4 w-4' />
                            ) : (
                              <UserX className='mr-2 h-4 w-4' />
                            )}
                            {loading === user.id
                              ? user.status === 'SUSPENDED'
                                ? 'Activating...'
                                : 'Suspending...'
                              : user.status === 'SUSPENDED'
                                ? 'Activate User'
                                : 'Suspend User'}
                          </DropdownMenuItem>
                        )}
                      {/* Delete button - only for ADMIN users */}
                      {currentUser?.role === 'ADMIN' &&
                        currentUser.id !== user.id && (
                          <DropdownMenuItem
                            onClick={() => handleDeleteUser(user.id, user)}
                            className='text-red-600'
                            disabled={loading === user.id}
                          >
                            <Trash2 className='mr-2 h-4 w-4' />
                            {loading === user.id
                              ? 'Deleting...'
                              : 'Delete User'}
                          </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
