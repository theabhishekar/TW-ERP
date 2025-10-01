import { requireAdminRole, getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { UsersTable } from '@/components/admin/users-table';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

async function getUsers() {
  // Try to include clientId, fallback if field doesn't exist
  let users;
  try {
    users = await db.user.findMany({
      select: {
        id: true,
        clientId: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isVerified: true,
        status: true,
        createdAt: true,
        crmIntake: true,
        _count: {
          select: {
            projects: true,
            orders: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    // Fallback without clientId if field doesn't exist
    users = await db.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isVerified: true,
        status: true,
        createdAt: true,
        crmIntake: true,
        _count: {
          select: {
            projects: true,
            orders: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  return users;
}

export default async function UsersPage() {
  try {
    await requireAdminRole();
  } catch (error) {
    redirect('/auth/sign-in');
  }

  const currentUser = await getCurrentUser();
  const users = await getUsers();

  return (
    <div className='flex-1 space-y-4 p-4 pt-6 md:p-8'>
      <div className='flex items-center justify-between space-y-2'>
        <h2 className='text-3xl font-bold tracking-tight'>Users Management</h2>
        <div className='flex items-center space-x-2'>
          <Link href='/admin/users/create'>
            <Button>
              <Plus className='mr-2 h-4 w-4' />
              Add User
            </Button>
          </Link>
        </div>
      </div>

      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{users.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Admins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {users.filter((u) => u.role === 'ADMIN').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Internal Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {users.filter((u) => u.role === 'INTERNAL_USER').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Clients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {users.filter((u) => u.role === 'CLIENT').length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            Manage users, their roles and permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UsersTable users={users} currentUser={currentUser} />
        </CardContent>
      </Card>
    </div>
  );
}
