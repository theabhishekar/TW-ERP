import { requireAdminRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import {
  Package,
  FileText,
  User,
  CheckCircle,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { redirect, notFound } from 'next/navigation';

import { PDProject, FabProOrder, ProjectStatus } from '@/types/dashboard';
import { UserProjectsAndOrders } from '@/components/admin/user-details/user-projects-and-orders';
import { kanbanToDashboardStatus } from '@/lib/status-sync';

async function getUserData(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      crmIntake: true,
      projects: {
        orderBy: { createdAt: 'desc' }
      },
      orders: {
        orderBy: { createdAt: 'desc' },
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

interface UserDetailsPageProps {
  params: Promise<{
    userId: string;
  }>;
}

export default async function UserDetailsPage({
  params
}: UserDetailsPageProps) {
  try {
    await requireAdminRole();
  } catch (error) {
    redirect('/auth/sign-in');
  }

  const { userId } = await params;
  const userData = await getUserData(userId);
  if (!userData) {
    notFound();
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

  const roleColors = {
    ADMIN: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    INTERNAL_USER:
      'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    CLIENT: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
  };

  const pdProjects: PDProject[] = userData.projects
    .filter((project) => project.serviceType === 'PRODUCT_DEVELOPMENT')
    .map((project) => {
      const formData = project.formData as any;
      return {
        id: project.id,
        projectId: project.projectNumber,
        projectName: project.title,
        customerName: `${userData.firstName} ${userData.lastName}`,
        startDate: project.createdAt.toISOString().split('T')[0],
        dueDate: formData?.dueDate || '',
        createdAt: project.createdAt.toISOString(),
        status: kanbanToDashboardStatus(project.status as any),
        briefOverview: project.description,
        applicationUseCase: formData?.applicationUseCase || '',
        projectDuration: formData?.projectDuration || '',
        organizationName:
          userData.crmIntake?.organizationName ||
          formData?.organizationName ||
          '',
        description: project.description,
        requirements: '',
        budget: 0,
        timeline: '',
        serviceType: project.serviceType,
        updatedAt: project.updatedAt.toISOString(),
        // Include all form data for the form view functionality
        ...formData
      };
    });

  const fabProOrders: FabProOrder[] = userData.orders.map((order) => {
    const orderData = order.orderData as any;
    return {
      id: order.id,
      orderId: order.orderNumber,
      orderName: orderData?.orderName || order.project?.title || 'Order',
      customerName: `${userData.firstName} ${userData.lastName}`,
      startDate: order.createdAt.toISOString().split('T')[0],
      dueDate: orderData?.dueDate || '',
      createdAt: order.createdAt.toISOString(),
      status: kanbanToDashboardStatus(order.status as any),
      quantity: orderData?.quantity || '',
      materialType: orderData?.materialType || '',
      processFlow: orderData?.processFlow || '',
      // Include all form data for the form view functionality
      ...orderData
    };
  });

  return (
    <div className='container mx-auto px-4 py-10'>
      <div className='mb-8'>
        <Link href='/admin/users'>
          <Button variant='outline' className='mb-4'>
            <ArrowLeft className='mr-2 h-4 w-4' />
            Back to Users
          </Button>
        </Link>
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='mb-2 text-3xl font-bold'>
              {userData.firstName} {userData.lastName}
            </h1>
            <p className='text-muted-foreground'>{userData.email}</p>
          </div>
          <Badge
            variant='outline'
            className={roleColors[userData.role as keyof typeof roleColors]}
          >
            {userData.role.replace('_', ' ')}
          </Badge>
        </div>
      </div>

      {/* Overview Stats */}
      <div className='mb-8 grid gap-6 md:grid-cols-3'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Total Projects
            </CardTitle>
            <Package className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{userData._count.projects}</div>
            <p className='text-muted-foreground text-xs'>All projects</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Orders</CardTitle>
            <FileText className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{userData._count.orders}</div>
            <p className='text-muted-foreground text-xs'>All orders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Profile Status
            </CardTitle>
            <User className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='flex items-center'>
              {userData.crmIntake ? (
                <>
                  <CheckCircle className='mr-2 h-5 w-5 text-green-500' />
                  <span className='text-sm font-medium'>Complete</span>
                </>
              ) : (
                <>
                  <Clock className='mr-2 h-5 w-5 text-yellow-500' />
                  <span className='text-sm font-medium'>Incomplete</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projects and Orders Table */}
      <UserProjectsAndOrders
        projects={pdProjects}
        orders={fabProOrders}
        userName={`${userData.firstName} ${userData.lastName}`}
      />
    </div>
  );
}
