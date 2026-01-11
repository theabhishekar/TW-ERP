// @ts-nocheck
'use client';

import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Database } from 'lucide-react';
import { Task, useTaskStore } from '../utils/store';
import { KanbanBoard } from './kanban-board';
import { toast } from 'sonner';

type KanbanViewType = 'PD' | 'FAB_PRO' | 'ALL';

interface KanbanStats {
  pdCount: number;
  fabProCount: number;
  totalCount: number;
}

export default function AdminKanbanViewPage() {
  const [activeView, setActiveView] = useState<KanbanViewType>('ALL');
  const [stats, setStats] = useState<KanbanStats>({
    pdCount: 0,
    fabProCount: 0,
    totalCount: 0
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState<string>('');

  // Use the existing task store but populate it with admin data
  const setTasks = useTaskStore((state) => state.setTasks);
  const allTasks = useTaskStore((state) => state.tasks);

  // Filter tasks based on viewType for display
  const filteredTasks =
    activeView === 'ALL'
      ? allTasks
      : allTasks.filter((task: any) => task.category === activeView);

  // Update current time on client side only
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString());
    };

    updateTime(); // Set initial time
    const interval = setInterval(updateTime, 1000); // Update every second

    return () => clearInterval(interval);
  }, []);

  // Fetch tasks from admin API
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/kanban');
      if (!response.ok) {
        throw new Error('Failed to fetch kanban tasks');
      }
      const data = await response.json();

      // Transform the admin API data to match the existing task store format
      const transformedTasks: Task[] = data.tasks.map((task: any) => ({
        id: task.id,
        title: task.title,
        description: task.description,
        status: task.status,
        category: task.category,
        projectId: task.projectId,
        customerName: task.customerName,
        organizationName: task.organizationName,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
        recordType: task.recordType,
        serviceType: task.serviceType,
        // Add any additional fields from admin API
        projectNumber: task.projectNumber,
        orderNumber: task.orderNumber,
        customerEmail: task.customerEmail,
        userType: task.userType,
        phone: task.phone
      }));

      // Update the task store with admin data
      setTasks(transformedTasks);

      // Update stats
      setStats({
        pdCount: data.pdCount,
        fabProCount: data.fabProCount,
        totalCount: data.tasks.length
      });

      // Update the current time when data is fetched
      setCurrentTime(new Date().toLocaleTimeString());
    } catch (error) {
      console.error('Error fetching kanban tasks:', error);
      toast.error('Failed to load kanban data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <PageContainer scrollable={false}>
      <div className='w-full space-y-4'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center gap-4'>
            <div>
              <Heading
                title='Admin Kanban Board'
                description='Manage all PD projects and Fab & Mfg orders by drag and drop'
              />
            </div>
            <div className='flex items-center gap-2'>
              <Database className='text-muted-foreground h-4 w-4' />
              <span className='text-muted-foreground text-sm'>
                Live Database
              </span>
            </div>
          </div>
          <Button
            variant='outline'
            size='sm'
            onClick={handleRefresh}
            className='flex items-center gap-2'
          >
            <RefreshCw className='h-4 w-4' />
            Refresh
          </Button>
        </div>

        {/* Stats Display */}
        <div className='bg-muted/50 flex items-center gap-4 rounded-lg border p-4'>
          <div className='flex items-center gap-2'>
            <span className='text-sm font-medium'>Total Records:</span>
            <Badge variant='secondary'>{stats.totalCount}</Badge>
          </div>
          <div className='flex items-center gap-2'>
            <span className='text-sm font-medium'>PD Projects:</span>
            <Badge
              variant='outline'
              className='border-blue-200 bg-blue-50 text-blue-700'
            >
              {stats.pdCount}
            </Badge>
          </div>
          <div className='flex items-center gap-2'>
            <span className='text-sm font-medium'>Fab & Mfg:</span>
            <Badge
              variant='outline'
              className='border-green-200 bg-green-50 text-green-700'
            >
              {stats.fabProCount}
            </Badge>
          </div>
          <div className='text-muted-foreground ml-auto text-xs'>
            Last updated: {currentTime || 'Loading...'}
          </div>
        </div>

        {/* View Toggle Buttons */}
        <div className='flex space-x-2 border-b'>
          <Button
            variant={activeView === 'ALL' ? 'default' : 'ghost'}
            onClick={() => setActiveView('ALL')}
            className='rounded-b-none'
          >
            All Records
            <Badge variant='secondary' className='ml-2'>
              {stats.totalCount}
            </Badge>
          </Button>
          <Button
            variant={activeView === 'PD' ? 'default' : 'ghost'}
            onClick={() => setActiveView('PD')}
            className='rounded-b-none'
          >
            PD Projects
            <Badge variant='secondary' className='ml-2'>
              {stats.pdCount}
            </Badge>
          </Button>
          <Button
            variant={activeView === 'FAB_PRO' ? 'default' : 'ghost'}
            onClick={() => setActiveView('FAB_PRO')}
            className='rounded-b-none'
          >
            Fab & Mfg Orders
            <Badge variant='secondary' className='ml-2'>
              {stats.fabProCount}
            </Badge>
          </Button>
        </div>

        {/* Help Text */}
        <div className='text-muted-foreground mb-2 text-sm'>
          💡 Tip: Use arrow buttons, scroll horizontally, or Ctrl + arrow keys
          to navigate between columns. Drag tasks to update their status in
          real-time.
        </div>

        {/* Use the existing KanbanBoard component */}
        <div className='w-full overflow-hidden'>
          {loading ? (
            <div className='flex h-64 items-center justify-center'>
              <div className='text-muted-foreground'>
                Loading kanban data...
              </div>
            </div>
          ) : (
            <KanbanBoard
              viewType={activeView}
              isReadOnly={false}
              isAdminMode={true}
            />
          )}
        </div>
      </div>
    </PageContainer>
  );
}
