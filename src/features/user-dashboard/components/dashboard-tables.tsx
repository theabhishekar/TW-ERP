'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Package, BarChart3 } from 'lucide-react';
import { useDashboardStore } from '../store/dashboard-store';
import { DataTable } from './data-table';
import { pdColumns } from './pd-columns';
import { fabProColumns } from './fab-pro-columns';
import { DashboardDataType } from '@/types/dashboard';

export default function DashboardTables() {
  const {
    pdProjects,
    fabProOrders,
    currentView,
    setCurrentView,
    clearPersistentData
  } = useDashboardStore();

  const handleViewChange = (view: DashboardDataType) => {
    setCurrentView(view);
  };

  const isPDView = currentView === 'pd';

  // Calculate stats
  const pdStats = {
    total: pdProjects.length
  };

  const fabProStats = {
    total: fabProOrders.length
  };

  const currentStats = isPDView ? pdStats : fabProStats;

  return (
    <div className='space-y-6'>
      {/* Toggle Buttons */}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex items-center gap-2'>
          <Button
            variant={isPDView ? 'default' : 'outline'}
            onClick={() => handleViewChange('pd')}
            className='flex items-center gap-2'
          >
            <FileText className='h-4 w-4' />
            PD Projects
            <Badge variant='secondary' className='ml-2'>
              {pdProjects.length}
            </Badge>
          </Button>
          <Button
            variant={!isPDView ? 'default' : 'outline'}
            onClick={() => handleViewChange('fab-pro')}
            className='flex items-center gap-2'
          >
            <Package className='h-4 w-4' />
            Fab & Pro Orders
            <Badge variant='secondary' className='ml-2'>
              {fabProOrders.length}
            </Badge>
          </Button>
        </div>

        {/* Temporary clear button - remove after testing */}
        {(pdProjects.length > 0 || fabProOrders.length > 0) && (
          <Button
            variant='destructive'
            size='sm'
            onClick={() => {
              if (confirm('Are you sure you want to clear all data?')) {
                clearPersistentData();
              }
            }}
          >
            Clear All Data
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className='grid max-w-sm gap-4 md:grid-cols-1'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Total {isPDView ? 'Projects' : 'Orders'}
            </CardTitle>
            <BarChart3 className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{currentStats.total}</div>
            <p className='text-muted-foreground text-xs'>
              {currentStats.total === 0
                ? `No ${isPDView ? 'projects' : 'orders'} yet`
                : `${isPDView ? 'Projects' : 'Orders'} created`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            {isPDView ? (
              <>
                <FileText className='h-5 w-5' />
                PD Projects
              </>
            ) : (
              <>
                <Package className='h-5 w-5' />
                Fab & Pro Orders
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isPDView ? (
            <DataTable
              columns={pdColumns}
              data={pdProjects}
              searchKey='projectName'
              searchPlaceholder='Search projects...'
            />
          ) : (
            <DataTable
              columns={fabProColumns}
              data={fabProOrders}
              searchKey='orderName'
              searchPlaceholder='Search orders...'
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
