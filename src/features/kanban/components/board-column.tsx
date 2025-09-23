import { Task } from '../utils/store';
import { useDndContext, type UniqueIdentifier } from '@dnd-kit/core';
import { SortableContext, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cva } from 'class-variance-authority';
import { IconGripVertical } from '@tabler/icons-react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ColumnActions } from './column-action';
import { TaskCard } from './task-card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';

export interface Column {
  id: UniqueIdentifier;
  title: string;
}

export type ColumnType = 'Column';

export interface ColumnDragData {
  type: ColumnType;
  column: Column;
}

interface BoardColumnProps {
  column: Column;
  tasks: Task[];
  isOverlay?: boolean;
  isReadOnly?: boolean;
}

export function BoardColumn({
  column,
  tasks,
  isOverlay,
  isReadOnly = false
}: BoardColumnProps) {
  const tasksIds = useMemo(() => {
    return tasks.map((task) => task.id);
  }, [tasks]);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: column.id,
    data: {
      type: 'Column',
      column
    } satisfies ColumnDragData,
    attributes: {
      roleDescription: `Column: ${column.title}`
    }
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform)
  };

  const variants = cva(
    'h-[75vh] max-h-[75vh] w-[350px] max-w-full bg-secondary flex flex-col shrink-0 snap-center',
    {
      variants: {
        dragging: {
          default: 'border-2 border-transparent',
          over: 'ring-2 opacity-30',
          overlay: 'ring-2 ring-primary'
        }
      }
    }
  );

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={variants({
        dragging: isOverlay ? 'overlay' : isDragging ? 'over' : undefined
      })}
    >
      <CardHeader className='space-between flex flex-row items-center border-b-2 p-4 text-left font-semibold'>
        {!isReadOnly && (
          <Button
            variant={'ghost'}
            {...attributes}
            {...listeners}
            className='text-primary/50 relative -ml-2 h-auto cursor-grab p-1'
          >
            <span className='sr-only'>{`Move column: ${column.title}`}</span>
            <IconGripVertical />
          </Button>
        )}
        {isReadOnly && <span className='mr-auto'>{column.title}</span>}
        {!isReadOnly && <ColumnActions id={column.id} title={column.title} />}
      </CardHeader>
      <CardContent className='flex grow flex-col gap-4 overflow-x-hidden p-2'>
        <ScrollArea className='h-full'>
          <SortableContext items={tasksIds}>
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} isReadOnly={isReadOnly} />
            ))}
          </SortableContext>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export function BoardContainer({ children }: { children: React.ReactNode }) {
  const dndContext = useDndContext();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const variations = cva('px-2  pb-4 md:px-0 flex lg:justify-start', {
    variants: {
      dragging: {
        default: '',
        active: 'snap-none'
      }
    }
  });

  const checkScrollability = () => {
    const scrollArea = scrollAreaRef.current?.querySelector(
      '[data-radix-scroll-area-viewport]'
    );
    if (scrollArea) {
      setCanScrollLeft(scrollArea.scrollLeft > 0);
      setCanScrollRight(
        scrollArea.scrollLeft < scrollArea.scrollWidth - scrollArea.clientWidth
      );
    }
  };

  useEffect(() => {
    checkScrollability();
    const scrollArea = scrollAreaRef.current?.querySelector(
      '[data-radix-scroll-area-viewport]'
    );
    if (scrollArea) {
      scrollArea.addEventListener('scroll', checkScrollability);
      return () => scrollArea.removeEventListener('scroll', checkScrollability);
    }
  }, [children]);

  const scrollLeft = () => {
    const scrollArea = scrollAreaRef.current?.querySelector(
      '[data-radix-scroll-area-viewport]'
    );
    if (scrollArea) {
      scrollArea.scrollBy({ left: -350, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    const scrollArea = scrollAreaRef.current?.querySelector(
      '[data-radix-scroll-area-viewport]'
    );
    if (scrollArea) {
      scrollArea.scrollBy({ left: 350, behavior: 'smooth' });
    }
  };

  return (
    <div className='relative'>
      {canScrollLeft && (
        <Button
          variant='outline'
          size='icon'
          className='bg-background/80 absolute top-1/2 left-2 z-10 -translate-y-1/2 backdrop-blur-sm'
          onClick={scrollLeft}
        >
          <ChevronLeft className='h-4 w-4' />
        </Button>
      )}

      {canScrollRight && (
        <Button
          variant='outline'
          size='icon'
          className='bg-background/80 absolute top-1/2 right-2 z-10 -translate-y-1/2 backdrop-blur-sm'
          onClick={scrollRight}
        >
          <ChevronRight className='h-4 w-4' />
        </Button>
      )}

      <ScrollArea
        ref={scrollAreaRef}
        className='w-full rounded-md whitespace-nowrap'
      >
        <div
          className={variations({
            dragging: dndContext.active ? 'active' : 'default'
          })}
        >
          <div className='flex flex-row items-start justify-center gap-4'>
            {children}
          </div>
        </div>
        <ScrollBar orientation='horizontal' />
      </ScrollArea>
    </div>
  );
}
