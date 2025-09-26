import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import {
  Plus,
  Package,
  FileText,
  User,
  CheckCircle,
  Clock
} from 'lucide-react';
import { redirect } from 'next/navigation';
import { ClientStatusHistory } from '@/components/client-status-history';

async function getUserData(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      crmIntake: true,
      projects: {
        orderBy: { createdAt: 'desc' },
        take: 5
      },
      orders: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { project: true }
      },
      _count: {
        select: {
          projects: true,
          orders: true
        }
      }
    }
  });

  return user;
}

export default async function ClientDashboard() {
  let user;
  try {
    user = await requireAuth();
    if (user.role !== 'CLIENT') {
      if (user.role === 'ADMIN') {
        redirect('/admin/dashboard');
      } else if (user.role === 'INTERNAL_USER') {
        redirect('/internal/dashboard');
      }
    }
  } catch (error) {
    redirect('/auth/sign-in');
  }

  const userData = await getUserData(user.id);
  if (!userData) {
    redirect('/auth/sign-in');
  }

  const statusColors = {
    DRAFT: 'bg-gray-100 text-gray-800',
    SUBMITTED: 'bg-yellow-100 text-yellow-800',
    IN_REVIEW: 'bg-blue-100 text-blue-800',
    APPROVED: 'bg-green-100 text-green-800',
    IN_PROGRESS: 'bg-purple-100 text-purple-800',
    COMPLETED: 'bg-emerald-100 text-emerald-800',
    CANCELLED: 'bg-red-100 text-red-800'
  };

  return (
    <div className='container mx-auto px-4 py-10'>
      <div className='mb-8'>
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='mb-2 text-3xl font-bold'>
              Welcome, {userData.firstName} {userData.lastName}
            </h1>
            <p className='text-muted-foreground'>
              Manage your projects and track your orders
            </p>
          </div>
          <div className='flex items-center gap-4'>
            {userData.projects.length > 0 && (
              <ClientStatusHistory
                projects={userData.projects.map(
                  (p: (typeof userData.projects)[number]) => ({
                    ...p,
                    type: 'project' as const
                  })
                )}
                userId={userData.id}
              />
            )}
          </div>
        </div>
      </div>

      <div className='mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
        {/* Statistics Cards */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center'>
              <FileText className='mr-2 h-5 w-5' />
              Projects
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{userData._count.projects}</div>
            <p className='text-muted-foreground text-sm'>Total projects</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className='flex items-center'>
              <Package className='mr-2 h-5 w-5' />
              Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{userData._count.orders}</div>
            <p className='text-muted-foreground text-sm'>Total orders</p>
          </CardContent>
        </Card>
      </div>

      {/* CRM Status Alert */}
      {!userData.crmIntake && (
        <Card className='mb-6 border-yellow-200 bg-yellow-50'>
          <CardHeader>
            <CardTitle className='flex items-center text-yellow-800'>
              <Clock className='mr-2 h-5 w-5' />
              Complete Your Profile
            </CardTitle>
            <CardDescription className='text-yellow-700'>
              Complete your profile to unlock all features and start creating
              projects and orders.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href='/crm-intake'>
              <Button className='bg-yellow-600 hover:bg-yellow-700'>
                Complete Profile
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
