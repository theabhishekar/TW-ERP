// @ts-nocheck
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Task } from '../utils/store';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cva } from 'class-variance-authority';
import { IconGripVertical } from '@tabler/icons-react';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';

// export interface Task {
//   id: UniqueIdentifier;
//   columnId: ColumnId;
//   content: string;
// }

interface TaskCardProps {
  task: Task;
  isOverlay?: boolean;
  isReadOnly?: boolean;
}

export type TaskType = 'Task';

export interface TaskDragData {
  type: TaskType;
  task: Task;
}

export function TaskCard({
  task,
  isOverlay,
  isReadOnly = false
}: TaskCardProps) {
  const router = useRouter();

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task
    } satisfies TaskDragData,
    attributes: {
      roleDescription: 'Task'
    }
  });

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't trigger click when dragging
    if (isDragging) return;

    // Don't trigger click if clicking on the drag handle button
    const target = e.target as HTMLElement;
    if (target.closest('button[data-drag-handle="true"]')) return;

    // Don't navigate if we don't have the required data
    if (!task.projectId || !task.category) return;

    // For FAB_PRO orders, check if it's a multipart order
    if (task.category === 'FAB_PRO' && task.parts && task.parts.length > 0) {
      // Navigate to parts details page for multipart orders
      router.push(`/dashboard/user-dashboard/orders/${task.projectId}/parts`);
    } else {
      // Navigate to form view for single part orders and PD projects
      const routeType = task.category === 'PD' ? 'pd' : 'fab-pro';
      router.push(`/dashboard/form-view/${routeType}/${task.projectId}`);
    }
  };
  const style = {
    transition,
    transform: CSS.Translate.toString(transform)
  };

  const variants = cva('mb-2', {
    variants: {
      dragging: {
        over: 'ring-2 opacity-30',
        overlay: 'ring-2 ring-primary'
      }
    }
  });

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`${variants({
        dragging: isOverlay ? 'overlay' : isDragging ? 'over' : undefined
      })} ${task.projectId && task.category ? 'cursor-pointer transition-shadow hover:shadow-md' : ''}`}
      onClick={handleCardClick}
    >
      <CardHeader className='space-between border-secondary relative flex flex-row border-b-2 px-3 py-3'>
        {!isReadOnly && (
          <Button
            variant={'ghost'}
            {...attributes}
            {...listeners}
            data-drag-handle='true'
            className='text-secondary-foreground/50 -ml-2 h-auto cursor-grab p-1'
          >
            <span className='sr-only'>Move task</span>
            <IconGripVertical />
          </Button>
        )}
        <Badge variant={'outline'} className='ml-auto text-xs font-semibold'>
          {task.category || 'Unknown'}
          {task.recordType && ` (${task.recordType})`}
        </Badge>
      </CardHeader>
      <CardContent className='px-3 pt-3 pb-6 text-left'>
        <div className='space-y-2'>
          <div className='text-sm font-medium'>{task.title}</div>
          {task.description && (
            <div className='text-muted-foreground text-xs'>
              {task.description}
            </div>
          )}
          {task.customerName && (
            <div className='text-xs font-medium text-blue-600'>
              {task.customerName}
            </div>
          )}
          {task.organizationName && (
            <div className='text-xs text-gray-500'>{task.organizationName}</div>
          )}
          {task.createdAt && (
            <div className='text-xs text-gray-400'>
              Created: {new Date(task.createdAt).toLocaleDateString()}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
