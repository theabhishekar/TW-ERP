import { requireAdminRole } from '@/lib/auth';
import { db } from '@/lib/db';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  FileText,
  Package,
  TrendingUp,
  Clock,
  CheckCircle
} from 'lucide-react';
import { redirect } from 'next/navigation';

async function getAnalytics() {
  const [
    totalUsers,
    totalProjects,
    totalOrders,
    recentUsers,
    recentProjects,
    usersByRole,
    projectsByStatus,
    ordersByStatus
  ] = await Promise.all([
    db.user.count(),
    db.project.count(),
    db.order.count(),
    db.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { crmIntake: true }
    }),
    db.project.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: true }
    }),
    db.user.groupBy({
      by: ['role'],
      _count: { role: true }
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
    totalUsers,
    totalProjects,
    totalOrders,
    recentUsers,
    recentProjects,
    usersByRole,
    projectsByStatus,
    ordersByStatus
  };
}

export default async function AdminDashboard() {
  try {
    await requireAdminRole();
  } catch (error) {
    redirect('/auth/sign-in');
  }

  const analytics = await getAnalytics();

  const roleColors = {
    ADMIN: 'bg-red-100 text-red-800',
    INTERNAL_USER: 'bg-blue-100 text-blue-800',
    CLIENT: 'bg-green-100 text-green-800'
  };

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
        <h1 className='mb-2 text-3xl font-bold'>Admin Dashboard</h1>
        <p className='text-muted-foreground'>
          Complete overview of your T-Works client portal
        </p>
      </div>

      {/* Overview Stats */}
      <div className='mb-8 grid gap-6 md:grid-cols-3'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Users</CardTitle>
            <Users className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{analytics.totalUsers}</div>
            <div className='text-muted-foreground mt-2 text-xs'>
              {analytics.usersByRole.map((role) => (
                <div key={role.role} className='flex justify-between'>
                  <span>{role.role}:</span>
                  <span>{role._count.role}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Total Projects
            </CardTitle>
            <Package className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{analytics.totalProjects}</div>
            <div className='text-muted-foreground mt-2 text-xs'>
              {analytics.projectsByStatus.map((status) => (
                <div key={status.status} className='flex justify-between'>
                  <span>{status.status}:</span>
                  <span>{status._count.status}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Orders</CardTitle>
            <FileText className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{analytics.totalOrders}</div>
            <div className='text-muted-foreground mt-2 text-xs'>
              {analytics.ordersByStatus.map((status) => (
                <div key={status.status} className='flex justify-between'>
                  <span>{status.status}:</span>
                  <span>{status._count.status}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className='grid gap-6 md:grid-cols-2'>
        {/* Recent Users */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
            <CardDescription>Latest user registrations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {analytics.recentUsers.map((user) => (
                <div
                  key={user.id}
                  className='flex items-center justify-between'
                >
                  <div>
                    <p className='font-medium'>
                      {user.firstName} {user.lastName}
                    </p>
                    <p className='text-muted-foreground text-sm'>
                      {user.email}
                    </p>
                    {user.crmIntake && (
                      <p className='text-muted-foreground text-xs'>
                        {user.crmIntake.organizationName}
                      </p>
                    )}
                  </div>
                  <div className='flex flex-col items-end space-y-1'>
                    <Badge className={roleColors[user.role]}>
                      {user.role.replace('_', ' ')}
                    </Badge>
                    <div className='text-muted-foreground flex items-center text-xs'>
                      {user.isVerified ? (
                        <CheckCircle className='mr-1 h-3 w-3 text-green-500' />
                      ) : (
                        <Clock className='mr-1 h-3 w-3 text-yellow-500' />
                      )}
                      {user.isVerified ? 'Verified' : 'Pending'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Projects */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Projects</CardTitle>
            <CardDescription>Latest project submissions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {analytics.recentProjects.map((project) => (
                <div
                  key={project.id}
                  className='flex items-center justify-between'
                >
                  <div>
                    <p className='font-medium'>{project.title}</p>
                    <p className='text-muted-foreground text-sm'>
                      {project.user.firstName} {project.user.lastName}
                    </p>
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
          </CardContent>
        </Card>
      </div>

      {/* Role Distribution */}
      <div className='mt-8'>
        <Card>
          <CardHeader>
            <CardTitle>User Role Distribution</CardTitle>
            <CardDescription>Breakdown of users by role</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-3'>
              {analytics.usersByRole.map((role) => (
                <div
                  key={role.role}
                  className='rounded-lg border p-4 text-center'
                >
                  <div className='text-2xl font-bold'>{role._count.role}</div>
                  <div className='text-muted-foreground text-sm'>
                    {role.role.replace('_', ' ')}
                  </div>
                  <div className='text-muted-foreground text-xs'>
                    (
                    {((role._count.role / analytics.totalUsers) * 100).toFixed(
                      1
                    )}
                    %)
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
