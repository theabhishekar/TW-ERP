'use client';

import { useState, useEffect } from 'react';
import PageContainer from '@/components/layout/page-container';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Package, BarChart3, TrendingUp, Clock } from 'lucide-react';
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
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold sm:text-3xl'>
              Welcome{user?.firstName ? `, ${user.firstName}` : ''}
            </h1>
            <p className='text-muted-foreground text-sm sm:text-base'>
              Track your PD projects and Fab & Pro orders in one place
            </p>
          </div>
          <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2'>
            {/* Client Projects button for INTERNAL users */}
            {user?.role === 'INTERNAL_USER' && (
              <Link href='/internal/client-projects'>
                <Button
                  variant='outline'
                  size='sm'
                  className='w-full sm:w-auto'
                >
                  <FileText className='mr-2 h-4 w-4' />
                  Client Projects
                </Button>
              </Link>
            )}
            {/* Status History button for clients with projects or orders */}
            {user?.role === 'CLIENT' &&
              (pdProjects.length > 0 || fabProOrders.length > 0) && (
                <Link href='/dashboard/status-history'>
                  <Button variant='outline'>
                    <Clock className='mr-2 h-4 w-4' />
                    Status History
                  </Button>
                </Link>
              )}
          </div>
        </div>

        {/* CRM Status Alert */}
        {user && !user.crmIntake && (
          <Card className='border-yellow-200 bg-yellow-50'>
            <CardHeader className='pb-3'>
              <CardTitle className='flex items-center text-sm text-yellow-800 sm:text-base'>
                <Clock className='mr-2 h-4 w-4 sm:h-5 sm:w-5' />
                Complete Your Profile
              </CardTitle>
              <CardDescription className='text-xs text-yellow-700 sm:text-sm'>
                Complete your profile to unlock all features and start creating
                projects and orders.
              </CardDescription>
            </CardHeader>
            <CardContent className='pt-0'>
              <Link href='/crm-intake'>
                <Button
                  className='w-full bg-yellow-600 hover:bg-yellow-700 sm:w-auto'
                  size='sm'
                >
                  Complete Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className='grid gap-4 sm:gap-6 md:grid-cols-2'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Completed</CardTitle>
              <BarChart3 className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-xl font-bold sm:text-2xl'>
                {completedProjects}
              </div>
              <p className='text-muted-foreground text-xs'>Projects finished</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Pending</CardTitle>
              <Clock className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-xl font-bold sm:text-2xl'>
                {totalPending}
              </div>
              <p className='text-muted-foreground text-xs'>
                {pendingProjects} projects, {pendingOrders} orders
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Full Tables */}
        <DashboardTables />
      </div>
    </PageContainer>
  );
}
