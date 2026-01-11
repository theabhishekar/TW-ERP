// @ts-nocheck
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
    return tasks.map((task: any) => task.id);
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
    'h-[75vh] max-h-[75vh] w-[350px] min-w-[300px] max-w-full bg-secondary flex flex-col shrink-0 snap-center',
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
            {tasks.map((task: any) => (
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
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const variations = cva('px-2 pb-4 md:px-0 flex lg:justify-start', {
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
      const { scrollLeft, scrollWidth, clientWidth } = scrollArea;
      setCanScrollLeft(scrollLeft > 5); // Add small buffer for better UX
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
    }
  };

  useEffect(() => {
    const scrollArea = scrollAreaRef.current?.querySelector(
      '[data-radix-scroll-area-viewport]'
    );

    // Initial check
    const initialCheck = () => {
      setTimeout(checkScrollability, 100); // Allow time for content to render
    };
    initialCheck();

    if (scrollArea) {
      scrollArea.addEventListener('scroll', checkScrollability);

      // Also check on resize
      const resizeObserver = new ResizeObserver(checkScrollability);
      resizeObserver.observe(scrollArea);

      // Keyboard navigation
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.target === scrollArea || scrollArea.contains(e.target as Node)) {
          if (e.key === 'ArrowLeft' && e.ctrlKey) {
            e.preventDefault();
            scrollLeft();
          } else if (e.key === 'ArrowRight' && e.ctrlKey) {
            e.preventDefault();
            scrollRight();
          }
        }
      };

      // Horizontal wheel scrolling
      const handleWheel = (e: Event) => {
        const wheelEvent = e as WheelEvent;
        if (Math.abs(wheelEvent.deltaX) > Math.abs(wheelEvent.deltaY)) {
          // Horizontal scroll
          e.preventDefault();
          scrollArea.scrollBy({ left: wheelEvent.deltaX, behavior: 'smooth' });
        } else if (wheelEvent.shiftKey) {
          // Shift + vertical wheel = horizontal scroll
          e.preventDefault();
          scrollArea.scrollBy({ left: wheelEvent.deltaY, behavior: 'smooth' });
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      scrollArea.addEventListener('wheel', handleWheel, { passive: false });

      return () => {
        scrollArea.removeEventListener('scroll', checkScrollability);
        resizeObserver.disconnect();
        document.removeEventListener('keydown', handleKeyDown);
        scrollArea.removeEventListener('wheel', handleWheel);
      };
    }
  }, [children]);

  const scrollLeft = () => {
    const scrollArea = scrollAreaRef.current?.querySelector(
      '[data-radix-scroll-area-viewport]'
    );
    if (scrollArea) {
      scrollArea.scrollBy({ left: -370, behavior: 'smooth' }); // Slightly more than column width for better positioning
    }
  };

  const scrollRight = () => {
    const scrollArea = scrollAreaRef.current?.querySelector(
      '[data-radix-scroll-area-viewport]'
    );
    if (scrollArea) {
      scrollArea.scrollBy({ left: 370, behavior: 'smooth' }); // Slightly more than column width for better positioning
    }
  };

  // Touch handlers for swipe gestures
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && canScrollRight) {
      scrollRight();
    }
    if (isRightSwipe && canScrollLeft) {
      scrollLeft();
    }
  };

  return (
    <div className='relative'>
      {/* Left scroll gradient and button */}
      {canScrollLeft && (
        <>
          <div className='from-background pointer-events-none absolute top-0 bottom-0 left-0 z-10 w-8 bg-gradient-to-r to-transparent' />
          <Button
            variant='outline'
            size='icon'
            className='bg-background/95 hover:bg-background/100 absolute top-1/2 left-2 z-20 -translate-y-1/2 border-2 shadow-lg transition-all duration-200'
            onClick={scrollLeft}
            title='Scroll left (Ctrl + ←)'
          >
            <ChevronLeft className='h-4 w-4' />
          </Button>
        </>
      )}

      {/* Right scroll gradient and button */}
      {canScrollRight && (
        <>
          <div className='from-background pointer-events-none absolute top-0 right-0 bottom-0 z-10 w-8 bg-gradient-to-l to-transparent' />
          <Button
            variant='outline'
            size='icon'
            className='bg-background/95 hover:bg-background/100 absolute top-1/2 right-2 z-20 -translate-y-1/2 border-2 shadow-lg transition-all duration-200'
            onClick={scrollRight}
            title='Scroll right (Ctrl + →)'
          >
            <ChevronRight className='h-4 w-4' />
          </Button>
        </>
      )}

      <ScrollArea
        ref={scrollAreaRef}
        className='w-full rounded-md'
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className={variations({
            dragging: dndContext.active ? 'active' : 'default'
          })}
        >
          <div className='flex min-w-fit flex-row items-start gap-4 px-4'>
            {children}
          </div>
        </div>
        <ScrollBar orientation='horizontal' className='h-3' />
      </ScrollArea>
    </div>
  );
}
