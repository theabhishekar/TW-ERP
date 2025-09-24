'use client';

import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Button } from '@/components/ui/button';
import { KanbanBoard } from './kanban-board';
import NewTaskDialog from './new-task-dialog';
import { useState } from 'react';
import { useCurrentUser } from '@/hooks/use-current-user';

type KanbanViewType = 'PD' | 'FAB_PRO';

export default function KanbanViewPage() {
  const [activeView, setActiveView] = useState<KanbanViewType>('PD');
  const { user, isClient } = useCurrentUser();

  return (
    <PageContainer scrollable={false}>
      <div className='w-full space-y-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title={`Kanban`}
            description={
              isClient ? 'View tasks (Read Only)' : 'Manage tasks by dnd'
            }
          />
          {!isClient && <NewTaskDialog viewType={activeView} />}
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
          💡 Tip: Use arrow buttons, scroll horizontally, or Ctrl + arrow keys
          to navigate between columns
        </div>

        {/* Kanban Board Container */}
        <div className='w-full overflow-hidden'>
          <KanbanBoard viewType={activeView} isReadOnly={isClient} />
        </div>
      </div>
    </PageContainer>
  );
}
