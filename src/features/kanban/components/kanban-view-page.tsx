'use client';

import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Button } from '@/components/ui/button';
import { KanbanBoard } from './kanban-board';
import NewTaskDialog from './new-task-dialog';
import { useState } from 'react';
import { useCurrentUser } from '@/hooks/use-current-user';
import { RefreshCw } from 'lucide-react';

type KanbanViewType = 'PD' | 'FAB_PRO';

export default function KanbanViewPage() {
  const [activeView, setActiveView] = useState<KanbanViewType>('PD');
  const [refreshKey, setRefreshKey] = useState(0);
  const { user, isClient } = useCurrentUser();

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <PageContainer scrollable={false}>
      <div className='w-full space-y-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title={`Kanban`}
            description={
              isClient
                ? 'View your project and order progress (Read Only)'
                : 'Manage tasks by dnd'
            }
          />
          <div className='flex items-center gap-2'>
            {isClient && (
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
            {!isClient && <NewTaskDialog viewType={activeView} />}
          </div>
        </div>

        {/* Toggle Sections */}
        <div className='flex space-x-2 border-b'>
          <Button
            variant={activeView === 'PD' ? 'default' : 'ghost'}
            onClick={() => setActiveView('PD')}
            className='rounded-b-none'
          >
            PD
          </Button>
          <Button
            variant={activeView === 'FAB_PRO' ? 'default' : 'ghost'}
            onClick={() => setActiveView('FAB_PRO')}
            className='rounded-b-none'
          >
            FAB & PRO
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
          <KanbanBoard
            key={refreshKey}
            viewType={activeView}
            isReadOnly={isClient}
          />
        </div>
      </div>
    </PageContainer>
  );
}
