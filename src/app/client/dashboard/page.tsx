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
        <h1 className='mb-2 text-3xl font-bold'>
          Welcome, {userData.firstName} {userData.lastName}
        </h1>
        <p className='text-muted-foreground'>
          Manage your projects and track your orders
        </p>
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
              Please complete your CRM intake form to start creating projects
              and orders.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href='/crm-intake'>
              <Button>Complete CRM Intake</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Overview Stats */}
      <div className='mb-8 grid gap-6 md:grid-cols-3'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>My Projects</CardTitle>
            <Package className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{userData._count.projects}</div>
            <p className='text-muted-foreground text-xs'>Active projects</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>My Orders</CardTitle>
            <FileText className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{userData._count.orders}</div>
            <p className='text-muted-foreground text-xs'>Total orders</p>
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

      <div className='grid gap-6 md:grid-cols-2'>
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Start a new project or order</CardDescription>
          </CardHeader>
          <CardContent className='space-y-3'>
            {userData.crmIntake ? (
              <Link href='/services'>
                <Button className='w-full'>
                  <Plus className='mr-2 h-4 w-4' />
                  New Project/Order
                </Button>
              </Link>
            ) : (
              <Link href='/crm-intake'>
                <Button className='w-full'>Complete CRM Intake First</Button>
              </Link>
            )}
            {userData.crmIntake && (
              <Link href='/crm-intake'>
                <Button variant='outline' className='w-full'>
                  Update Profile Information
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>

        {/* Recent Projects */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Projects</CardTitle>
            <CardDescription>Your latest projects</CardDescription>
          </CardHeader>
          <CardContent>
            {userData.projects.length > 0 ? (
              <div className='space-y-4'>
                {userData.projects.map((project) => (
                  <div
                    key={project.id}
                    className='flex items-center justify-between'
                  >
                    <div>
                      <p className='font-medium'>{project.title}</p>
                      <p className='text-muted-foreground text-xs'>
                        {project.projectNumber}
                      </p>
                    </div>
                    <div className='flex flex-col items-end space-y-1'>
                      <Badge className={statusColors[project.status]}>
                        {project.status.replace('_', ' ')}
                      </Badge>
                      <Badge variant='outline' className='text-xs'>
                        {project.serviceType.replace('_', ' & ')}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className='text-muted-foreground text-sm'>
                No projects yet. Create your first project to get started!
              </p>
            )}
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Your latest orders</CardDescription>
          </CardHeader>
          <CardContent>
            {userData.orders.length > 0 ? (
              <div className='space-y-4'>
                {userData.orders.map((order) => (
                  <div
                    key={order.id}
                    className='flex items-center justify-between'
                  >
                    <div>
                      <p className='font-medium'>{order.project.title}</p>
                      <p className='text-muted-foreground text-xs'>
                        {order.orderNumber}
                      </p>
                    </div>
                    <div className='flex flex-col items-end space-y-1'>
                      <Badge className={statusColors[order.status]}>
                        {order.status.replace('_', ' ')}
                      </Badge>
                      {order.totalAmount && (
                        <span className='text-muted-foreground text-xs'>
                          ₹{order.totalAmount}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className='text-muted-foreground text-sm'>
                No orders yet. Start with creating a project!
              </p>
            )}
          </CardContent>
        </Card>

        {/* Profile Information */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Your account details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-2'>
              <div>
                <p className='text-sm font-medium'>Email</p>
                <p className='text-muted-foreground text-sm'>
                  {userData.email}
                </p>
              </div>
              <div>
                <p className='text-sm font-medium'>Name</p>
                <p className='text-muted-foreground text-sm'>
                  {userData.firstName} {userData.lastName}
                </p>
              </div>
              {userData.crmIntake && (
                <>
                  <div>
                    <p className='text-sm font-medium'>Organization</p>
                    <p className='text-muted-foreground text-sm'>
                      {userData.crmIntake.organizationName || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <p className='text-sm font-medium'>User Type</p>
                    <p className='text-muted-foreground text-sm'>
                      {userData.crmIntake.userType.replace('_', ' ')}
                    </p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
