'use client';

import { useState, useEffect } from 'react';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FileText,
  Package,
  BarChart3,
  TrendingUp,
  Clock,
  Plus,
  Kanban
} from 'lucide-react';
import Link from 'next/link';
import DashboardTables from './dashboard-tables';
import { useDashboardStore } from '../store/dashboard-store';

export default function UserDashboardPage() {
  const { pdProjects, fabProOrders } = useDashboardStore();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const userData = await response.json();
          setUser(userData.user);
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
      }
    };

    fetchUser();
  }, []);

  // Calculate statistics
  const totalProjects = pdProjects.length;
  const totalOrders = fabProOrders.length;
  const activeProjects = pdProjects.filter(
    (p) =>
      p.status === 'Fabrication' ||
      p.status === 'Quote Submitted' ||
      p.status === 'Payment Pending'
  ).length;
  const completedProjects = pdProjects.filter(
    (p) => p.status === 'Complete'
  ).length;
  const pendingProjects = pdProjects.filter(
    (p) => p.status !== 'Complete' && p.status !== 'Closed'
  ).length;
  const pendingOrders = fabProOrders.filter(
    (o) => o.status !== 'Complete' && o.status !== 'Closed'
  ).length;
  const totalPending = pendingProjects + pendingOrders;

  const recentProjects = pdProjects.slice(0, 3);
  const recentOrders = fabProOrders.slice(0, 3);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RFQ Submitted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Quote Submitted':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Payment Pending':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Fabrication':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Complete':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Closed':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <PageContainer scrollable>
      <div className='w-full space-y-6'>
        {/* Header */}
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold'>
              Welcome{user?.firstName ? `, ${user.firstName}` : ''}
            </h1>
            <p className='text-muted-foreground'>
              Track your PD projects and Fab & Pro orders in one place
            </p>
          </div>
          <div className='flex items-center gap-2'>
            {user?.role === 'CLIENT' && (
              <Link href='/dashboard/kanban'>
                <Button variant='outline'>
                  <Kanban className='mr-2 h-4 w-4' />
                  Stages
                </Button>
              </Link>
            )}
            <Link href='/dashboard/start-journey'>
              <Button>
                <Plus className='mr-2 h-4 w-4' />
                New Project
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className='grid gap-6 md:grid-cols-4'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Total Projects
              </CardTitle>
              <FileText className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{totalProjects}</div>
              <p className='text-muted-foreground text-xs'>
                {activeProjects} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Total Orders
              </CardTitle>
              <Package className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{totalOrders}</div>
              <p className='text-muted-foreground text-xs'>Fab & Pro orders</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Completed</CardTitle>
              <BarChart3 className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{completedProjects}</div>
              <p className='text-muted-foreground text-xs'>Projects finished</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Pending</CardTitle>
              <Clock className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{totalPending}</div>
              <p className='text-muted-foreground text-xs'>
                {pendingProjects} projects, {pendingOrders} orders
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className='grid gap-6 md:grid-cols-2'>
          {/* Recent Projects */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <FileText className='h-5 w-5' />
                Recent Projects
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentProjects.length > 0 ? (
                <div className='space-y-4'>
                  {recentProjects.map((project) => (
                    <div
                      key={project.id}
                      className='flex items-center justify-between rounded-lg border p-3'
                    >
                      <div className='flex-1'>
                        <p className='font-medium'>{project.projectName}</p>
                        <p className='text-muted-foreground text-sm'>
                          {project.projectId}
                        </p>
                        {user?.role !== 'CLIENT' && (
                          <p className='text-muted-foreground text-xs'>
                            {project.customerName}
                          </p>
                        )}
                      </div>
                      <div className='flex flex-col items-end gap-1'>
                        <Badge
                          variant='outline'
                          className={getStatusColor(project.status)}
                        >
                          {project.status}
                        </Badge>
                        <span className='text-muted-foreground text-xs'>
                          {new Date(project.startDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className='py-8 text-center'>
                  <FileText className='text-muted-foreground mx-auto mb-4 h-12 w-12' />
                  <p className='text-muted-foreground'>No projects yet</p>
                  <p className='text-muted-foreground text-sm'>
                    Start your first project to see it here
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Package className='h-5 w-5' />
                Recent Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentOrders.length > 0 ? (
                <div className='space-y-4'>
                  {recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className='flex items-center justify-between rounded-lg border p-3'
                    >
                      <div className='flex-1'>
                        <p className='font-medium'>{order.orderName}</p>
                        <p className='text-muted-foreground text-sm'>
                          {order.orderId}
                        </p>
                        {user?.role !== 'CLIENT' && (
                          <p className='text-muted-foreground text-xs'>
                            {order.customerName}
                          </p>
                        )}
                      </div>
                      <div className='flex flex-col items-end gap-1'>
                        <Badge
                          variant='outline'
                          className={getStatusColor(order.status)}
                        >
                          {order.status}
                        </Badge>
                        <span className='text-muted-foreground text-xs'>
                          {new Date(order.startDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className='py-8 text-center'>
                  <Package className='text-muted-foreground mx-auto mb-4 h-12 w-12' />
                  <p className='text-muted-foreground'>No orders yet</p>
                  <p className='text-muted-foreground text-sm'>
                    Create your first order to see it here
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Full Tables */}
        <DashboardTables />
      </div>
    </PageContainer>
  );
}
