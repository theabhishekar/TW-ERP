'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Trash,
  Search,
  TrendingUp,
  UserX,
  UserCheck
} from 'lucide-react';
import {
  isUserSuspended,
  canManageUser,
  getDisplayRole,
  getToggleAction,
  getActionConfirmationMessage,
  UserWithStatus
} from '@/lib/user-status';

interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
  isVerified: boolean;
  isDisabled?: boolean; // Legacy field - will be replaced by role-based status
  createdAt: Date;
  crmIntake: any;
  _count: {
    projects: number;
    orders: number;
  };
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

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;

    return users.filter((user) => {
      const fullName =
        `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase();
      const email = user.email.toLowerCase();
      const role = user.role.toLowerCase();
      const search = searchTerm.toLowerCase();

      return (
        fullName.includes(search) ||
        email.includes(search) ||
        role.includes(search)
      );
    });
  }, [users, searchTerm]);

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    setLoading(userId);
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        window.location.reload();
      } else {
        alert('Failed to delete user');
      }
    } catch (error) {
      alert('Error deleting user');
    } finally {
      setLoading(null);
    }
  };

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
        alert(error.error || 'Failed to promote user');
      }
    } catch (error) {
      alert('Error promoting user');
    } finally {
      setLoading(null);
    }
  };

  const handleToggleUserStatus = async (userId: string, user: User) => {
    const userWithStatus: UserWithStatus = {
      id: user.id,
      role: user.role as any,
      isDisabled: user.isDisabled,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName
    };

    const action = getToggleAction(userWithStatus);
    const confirmMessage = getActionConfirmationMessage(userWithStatus);

    console.log(`Attempting to ${action} user ${userId}`);

    if (!confirm(confirmMessage)) return;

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
      console.log('Response headers:', response.headers);

      let responseData;
      try {
        const responseText = await response.text();
        console.log('Raw response:', responseText);
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.error('Failed to parse response as JSON:', parseError);
        responseData = { error: 'Invalid server response' };
      }

      console.log('Parsed response data:', responseData);

      if (response.ok) {
        console.log(`Successfully ${action}ed user`);
        window.location.reload();
      } else {
        console.error('Error response:', responseData);
        const errorMessage =
          responseData?.error ||
          responseData?.message ||
          `Failed to ${action} user (Status: ${response.status})`;
        alert(errorMessage);
      }
    } catch (error) {
      console.error(`Error ${action}ing user:`, error);
      alert(`Error ${action}ing user`);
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
            placeholder='Search by name, email, or role...'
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
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Projects</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className='text-right'>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user: User) => (
              <TableRow key={user.id}>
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
                  <Badge
                    variant='outline'
                    className={roleColors[user.role as keyof typeof roleColors]}
                  >
                    {getDisplayRole({
                      id: user.id,
                      role: user.role as any,
                      isDisabled: user.isDisabled,
                      email: user.email,
                      firstName: user.firstName,
                      lastName: user.lastName
                    })}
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
                    {isUserSuspended({
                      id: user.id,
                      role: user.role as any,
                      isDisabled: user.isDisabled,
                      email: user.email,
                      firstName: user.firstName,
                      lastName: user.lastName
                    }) && (
                      <Badge
                        variant='outline'
                        className='border-orange-200 bg-orange-100 text-orange-800 dark:border-orange-800 dark:bg-orange-900 dark:text-orange-300'
                      >
                        Suspended
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>{user._count.projects}</TableCell>
                <TableCell>{user._count.orders}</TableCell>
                <TableCell>
                  {new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit'
                  })}
                </TableCell>
                <TableCell className='text-right'>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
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
                      {(currentUser?.role === 'ADMIN' ||
                        currentUser?.role === 'MANAGER') &&
                        user.role === 'CLIENT' && (
                          <DropdownMenuItem
                            onClick={() => handlePromoteUser(user.id)}
                            className='text-blue-600'
                            disabled={loading === user.id}
                          >
                            <TrendingUp className='mr-2 h-4 w-4' />
                            {loading === user.id
                              ? 'Promoting...'
                              : 'Promote to Internal User'}
                          </DropdownMenuItem>
                        )}
                      {/* Suspend/Activate button - check permissions with new status system */}
                      {(() => {
                        if (!currentUser) return null;

                        const currentUserWithStatus: UserWithStatus = {
                          id: currentUser.id,
                          role: currentUser.role as any,
                          isDisabled: false, // Assume current user is active
                          email: currentUser.email,
                          firstName: currentUser.firstName,
                          lastName: currentUser.lastName
                        };

                        const targetUserWithStatus: UserWithStatus = {
                          id: user.id,
                          role: user.role as any,
                          isDisabled: user.isDisabled,
                          email: user.email,
                          firstName: user.firstName,
                          lastName: user.lastName
                        };

                        if (
                          !canManageUser(
                            currentUserWithStatus,
                            targetUserWithStatus
                          )
                        ) {
                          return null;
                        }

                        const isSuspended =
                          isUserSuspended(targetUserWithStatus);

                        return (
                          <DropdownMenuItem
                            onClick={() =>
                              handleToggleUserStatus(user.id, user)
                            }
                            className={
                              isSuspended ? 'text-green-600' : 'text-orange-600'
                            }
                            disabled={loading === user.id}
                          >
                            {isSuspended ? (
                              <UserCheck className='mr-2 h-4 w-4' />
                            ) : (
                              <UserX className='mr-2 h-4 w-4' />
                            )}
                            {loading === user.id
                              ? isSuspended
                                ? 'Activating...'
                                : 'Suspending...'
                              : isSuspended
                                ? 'Activate User'
                                : 'Suspend User'}
                          </DropdownMenuItem>
                        );
                      })()}
                      <DropdownMenuItem
                        onClick={() => handleDeleteUser(user.id)}
                        className='text-red-600'
                        disabled={loading === user.id}
                      >
                        <Trash className='mr-2 h-4 w-4' />
                        {loading === user.id ? 'Deleting...' : 'Delete'}
                      </DropdownMenuItem>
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
