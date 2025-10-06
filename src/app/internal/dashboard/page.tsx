import { requireInternalRole } from '@/lib/auth';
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
  Users,
  Package,
  FileText,
  TrendingUp,
  Clock
} from 'lucide-react';
import { redirect } from 'next/navigation';

async function getInternalAnalytics() {
  const [
    totalClients,
    activeProjects,
    pendingOrders,
    recentProjects,
    recentOrders,
    projectsByStatus,
    ordersByStatus
  ] = await Promise.all([
    db.user.count({ where: { role: 'CLIENT' } }),
    db.project.count({
      where: { status: { in: ['FABRICATION', 'PAYMENT_PENDING'] } }
    }),
    db.order.count({
      where: { status: { in: ['RFQ_SUBMITTED', 'QUOTE_SUBMITTED'] } }
    }),
    db.project.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: { user: true }
    }),
    db.order.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        user: true,
        project: true,
        createdBy: true
      }
    }),
    db.project.groupBy({
      by: ['status'],
      _count: { status: true }
    }),
    db.order.groupBy({
      by: ['status'],
      _count: { status: true }
    })
  ]);

  return {
    totalClients,
    activeProjects,
    pendingOrders,
    recentProjects,
    recentOrders,
    projectsByStatus,
    ordersByStatus
  };
}

export default async function InternalDashboard() {
  let user;
  try {
    user = await requireInternalRole();
  } catch (error) {
    console.error('Internal dashboard auth error:', error);
    redirect('/auth/sign-in?error=session_expired');
  }

  const analytics = await getInternalAnalytics();

  const statusColors = {
    RFQ_SUBMITTED: 'bg-blue-100 text-blue-800',
    QUOTE_SUBMITTED: 'bg-purple-100 text-purple-800',
    PAYMENT_PENDING: 'bg-orange-100 text-orange-800',
    FABRICATION: 'bg-yellow-100 text-yellow-800',
    COMPLETE: 'bg-emerald-100 text-emerald-800',
    CLOSED: 'bg-red-100 text-red-800'
  };

  return (
    <div className='container mx-auto px-4 py-10'>
      <div className='mb-8'>
        <h1 className='mb-2 text-3xl font-bold'>Internal Dashboard</h1>
        <p className='text-muted-foreground'>
          Manage client projects and orders
        </p>
      </div>

      {/* Overview Stats */}
      <div className='mb-8 grid gap-6 md:grid-cols-4'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Clients</CardTitle>
            <Users className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{analytics.totalClients}</div>
            <p className='text-muted-foreground text-xs'>Registered clients</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Active Projects
            </CardTitle>
            <Package className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{analytics.activeProjects}</div>
            <p className='text-muted-foreground text-xs'>
              In progress/approved
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Pending Orders
            </CardTitle>
            <FileText className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{analytics.pendingOrders}</div>
            <p className='text-muted-foreground text-xs'>Needs attention</p>
          </CardContent>
        </Card>

        {/* Hide Create Order quick action for internal/admin/manager roles */}
        {!(
          user.role === 'ADMIN' ||
          user.role === 'MANAGER' ||
          user.role === 'INTERNAL_USER'
        ) && (
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Quick Action
              </CardTitle>
              <Plus className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <Link href='/services'>
                <Button size='sm' className='w-full'>
                  Create Order
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      <div className='grid gap-6 md:grid-cols-1'>
        {/* Project Status Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Project Status Overview</CardTitle>
            <CardDescription>Breakdown of all projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              {analytics.projectsByStatus.map(
                (status: { status: string; _count: { status: number } }) => (
                  <div
                    key={status.status}
                    className='flex items-center justify-between'
                  >
                    <div className='flex items-center space-x-2'>
                      <Badge
                        className={
                          statusColors[
                            status.status as keyof typeof statusColors
                          ]
                        }
                        variant='secondary'
                      >
                        {status.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <span className='font-medium'>{status._count.status}</span>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>

        {/* Order Status Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Order Status Overview</CardTitle>
            <CardDescription>Breakdown of all orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              {analytics.ordersByStatus.map(
                (status: { status: string; _count: { status: number } }) => (
                  <div
                    key={status.status}
                    className='flex items-center justify-between'
                  >
                    <div className='flex items-center space-x-2'>
                      <Badge
                        className={
                          statusColors[
                            status.status as keyof typeof statusColors
                          ]
                        }
                        variant='secondary'
                      >
                        {status.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <span className='font-medium'>{status._count.status}</span>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className='mt-8'>
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common internal operations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-3'>
              <Link href='/internal/client-forms'>
                <Button className='w-full'>
                  <Plus className='mr-2 h-4 w-4' />
                  Fill Forms for Clients
                </Button>
              </Link>

              {user.role === 'ADMIN' && (
                <Link href='/admin/dashboard'>
                  <Button variant='outline' className='w-full'>
                    <TrendingUp className='mr-2 h-4 w-4' />
                    View Admin Dashboard
                  </Button>
                </Link>
              )}

              <Button variant='outline' className='w-full' disabled>
                <Users className='mr-2 h-4 w-4' />
                Manage Users (Coming Soon)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
