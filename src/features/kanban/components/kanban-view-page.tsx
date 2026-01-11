// @ts-nocheck
'use client';

import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { KanbanBoard } from './kanban-board';
import { useState, useEffect } from 'react';
import { useCurrentUser } from '@/hooks/use-current-user';
import { RefreshCw, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTaskStore } from '../utils/store';
import { useDashboardStore } from '@/features/user-dashboard/store/dashboard-store';
import { toast } from 'sonner';

type KanbanViewType = 'PD' | 'FAB_PRO';

interface KanbanStats {
  pdCount: number;
  fabProCount: number;
  totalCount: number;
}

export default function KanbanViewPage() {
  const router = useRouter();
  const [activeView, setActiveView] = useState<KanbanViewType>('PD');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<KanbanStats>({
    pdCount: 0,
    fabProCount: 0,
    totalCount: 0
  });
  const { user, isClient, isAdmin, isManager, isInternalUser } =
    useCurrentUser();
  const isAuthorizedUser = isClient || isAdmin || isManager || isInternalUser;
  const setTasks = useTaskStore((state) => state.setTasks);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // Get counts from dashboard store for client users
  const { pdProjects, fabProOrders } = useDashboardStore();

  useEffect(() => {
    if (isAuthorizedUser) {
      setLoading(true);
      // Update stats from dashboard store
      setStats({
        pdCount: pdProjects.length,
        fabProCount: fabProOrders.length,
        totalCount: pdProjects.length + fabProOrders.length
      });
      setLoading(false);
    }
  }, [refreshKey, isAuthorizedUser, pdProjects.length, fabProOrders.length]);

  return (
    <PageContainer scrollable={false}>
      <div className='w-full space-y-4'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center gap-3'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => router.back()}
              aria-label='Back'
              title='Back'
              className='h-8 w-8 p-0'
            >
              <ArrowLeft className='h-4 w-4' />
            </Button>
            <Heading
              title={`Kanban`}
              description={
                isClient
                  ? 'View your project and order progress (Read Only)'
                  : 'Manage tasks by dnd'
              }
            />
          </div>
          <div className='flex items-center gap-2'>
            {isAuthorizedUser && (
              <Button
                variant='outline'
                size='sm'
                onClick={handleRefresh}
                className='flex items-center gap-2'
              >
                <RefreshCw className='h-4 w-4' />
                Refresh
              </Button>
            )}
          </div>
        </div>

        {/* Stats Display */}
        {!loading && (
          <div className='bg-muted/50 flex items-center gap-4 rounded-lg border p-4'>
            <div className='flex items-center gap-2'>
              <span className='text-sm font-medium'>Your Projects:</span>
              <Badge
                variant='outline'
                className='border-blue-200 bg-blue-50 text-blue-700'
              >
                {stats.pdCount}
              </Badge>
            </div>
            <div className='flex items-center gap-2'>
              <span className='text-sm font-medium'>Your Orders:</span>
              <Badge
                variant='outline'
                className='border-green-200 bg-green-50 text-green-700'
              >
                {stats.fabProCount}
              </Badge>
            </div>
            <div className='flex items-center gap-2'>
              <span className='text-sm font-medium'>Total:</span>
              <Badge variant='secondary'>{stats.totalCount}</Badge>
            </div>
          </div>
        )}

        {/* Toggle Sections */}
        <div className='flex space-x-2 border-b'>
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
            FAB & MFG Orders
            <Badge variant='secondary' className='ml-2'>
              {stats.fabProCount}
            </Badge>
          </Button>
        </div>

        {/* Help Text */}
        <div className='text-muted-foreground mb-2 text-sm'>
          {isClient
            ? '💡 This shows your projects and orders in different stages of completion'
            : '💡 Tip: Use arrow buttons, scroll horizontally, or Ctrl + arrow keys to navigate between columns'}
        </div>

        {/* Kanban Board Container */}
        <div className='w-full overflow-hidden'>
          {loading ? (
            <div className='flex h-64 items-center justify-center'>
              <div className='text-center'>
                <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent'></div>
                <p className='text-muted-foreground text-sm'>
                  Loading your projects and orders...
                </p>
              </div>
            </div>
          ) : (
            <KanbanBoard
              key={refreshKey}
              viewType={activeView}
              isReadOnly={isClient}
            />
          )}
        </div>
      </div>
    </PageContainer>
  );
}
