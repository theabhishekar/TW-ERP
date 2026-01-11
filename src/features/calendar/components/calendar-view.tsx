// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  ArrowLeft
} from 'lucide-react';
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  addDays,
  addWeeks,
  addMonths,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  isBefore,
  startOfDay
} from 'date-fns';
import { cn } from '@/lib/utils';

type ViewMode = 'week' | 'month';

interface Event {
  id: string;
  eventName: string;
  date: string;
  time: string;
  tags: string[];
  limitRegistration: boolean;
  registrationLimit?: number;
}

export default function CalendarView() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events');
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const goToPrevious = () => {
    if (viewMode === 'week') {
      setCurrentDate(addWeeks(currentDate, -1));
    } else {
      setCurrentDate(addMonths(currentDate, -1));
    }
  };

  const goToNext = () => {
    if (viewMode === 'week') {
      setCurrentDate(addWeeks(currentDate, 1));
    } else {
      setCurrentDate(addMonths(currentDate, 1));
    }
  };

  const getEventsForDate = (date: Date) => {
    return events.filter((event: any) => {
      const eventDate = parseISO(event.date);
      return isSameDay(eventDate, date);
    });
  };

  const handleDateClick = (date: Date) => {
    // Only allow clicking on today or future dates
    const today = startOfDay(new Date());
    const clickedDate = startOfDay(date);

    if (!isBefore(clickedDate, today)) {
      setSelectedDate(date);
      setShowConfirmDialog(true);
    }
  };

  const handleConfirmCreateEvent = () => {
    if (selectedDate) {
      // Format date as YYYY-MM-DD for the URL
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      router.push(`/dashboard/event?date=${dateStr}`);
    }
    setShowConfirmDialog(false);
  };

  const handleCancelCreateEvent = () => {
    setShowConfirmDialog(false);
    setSelectedDate(null);
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
    const days = [];
    let day = weekStart;

    while (day <= weekEnd) {
      days.push(day);
      day = addDays(day, 1);
    }

    return (
      <div className='bg-border grid grid-cols-7 gap-px'>
        {/* Header row */}
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(
          (dayName, index) => (
            <div
              key={dayName}
              className='bg-card text-card-foreground p-2 text-center text-sm font-semibold'
            >
              {dayName}
            </div>
          )
        )}

        {/* Day cells */}
        {days.map((day, index) => {
          const dayEvents = getEventsForDate(day);
          const isCurrentDay = isToday(day);
          const today = startOfDay(new Date());
          const currentDayStart = startOfDay(day);
          const isClickable = !isBefore(currentDayStart, today);

          return (
            <div
              key={day.toString()}
              onClick={() => isClickable && handleDateClick(day)}
              className={cn(
                'bg-card text-card-foreground border-border min-h-[150px] border p-2',
                isCurrentDay && 'bg-accent text-accent-foreground',
                isClickable &&
                  'hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors'
              )}
            >
              <div
                className={cn(
                  'mb-2 flex h-8 w-8 items-center justify-center rounded-full text-sm',
                  isCurrentDay &&
                    'bg-primary text-primary-foreground font-semibold'
                )}
              >
                {format(day, 'd')}
              </div>

              {/* Show events */}
              {dayEvents.length > 0 && (
                <div className='space-y-1'>
                  {dayEvents.map((event: any) => (
                    <div
                      key={event.id}
                      className='bg-primary text-primary-foreground cursor-pointer truncate rounded px-2 py-1 text-xs hover:opacity-80'
                      title={`${event.eventName} at ${event.time}`}
                    >
                      <div className='truncate font-medium'>
                        {event.eventName}
                      </div>
                      <div className='text-[10px]'>{event.time}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const days = [];
    let day = startDate;

    while (day <= endDate) {
      days.push(day);
      day = addDays(day, 1);
    }

    return (
      <div className='bg-border grid grid-cols-7 gap-px'>
        {/* Header row */}
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((dayName: any) => (
          <div
            key={dayName}
            className='bg-card text-card-foreground p-2 text-center text-sm font-semibold'
          >
            {dayName}
          </div>
        ))}

        {/* Day cells */}
        {days.map((day: any) => {
          const dayEvents = getEventsForDate(day);
          const isCurrentDay = isToday(day);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const today = startOfDay(new Date());
          const currentDayStart = startOfDay(day);
          const isClickable = !isBefore(currentDayStart, today);

          return (
            <div
              key={day.toString()}
              onClick={() => isClickable && handleDateClick(day)}
              className={cn(
                'bg-card text-card-foreground min-h-[120px] p-2',
                !isCurrentMonth && 'bg-muted text-muted-foreground',
                isCurrentDay && 'bg-accent text-accent-foreground',
                isClickable &&
                  'hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors'
              )}
            >
              <div
                className={cn(
                  'mb-2 flex h-8 w-8 items-center justify-center rounded-full text-sm',
                  isCurrentDay &&
                    'bg-primary text-primary-foreground font-semibold'
                )}
              >
                {format(day, 'd')}
              </div>

              {/* Show events */}
              {dayEvents.length > 0 && (
                <div className='space-y-1'>
                  {dayEvents.slice(0, 3).map((event: any) => (
                    <div
                      key={event.id}
                      className='bg-primary text-primary-foreground cursor-pointer truncate rounded px-2 py-1 text-xs hover:opacity-80'
                      title={`${event.eventName} at ${event.time}`}
                    >
                      <div className='truncate font-medium'>
                        {event.eventName}
                      </div>
                      <div className='text-[10px]'>{event.time}</div>
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className='text-muted-foreground text-center text-xs'>
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className='w-full space-y-4'>
      {/* Page Header with Back Button */}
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
        <div>
          <h1 className='text-3xl font-bold'>My Calendar</h1>
          <p className='text-muted-foreground'>
            View and manage your events in calendar view
          </p>
        </div>
      </div>

      {/* Header Controls */}
      <Card className='w-full p-4'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Button onClick={goToPrevious} variant='outline' size='icon'>
              <ChevronLeft className='h-4 w-4' />
            </Button>
            <Button onClick={goToNext} variant='outline' size='icon'>
              <ChevronRight className='h-4 w-4' />
            </Button>
            <Button onClick={goToToday} variant='outline'>
              Today
            </Button>
          </div>

          <div className='flex items-center gap-4'>
            <h2 className='text-xl font-semibold'>
              {viewMode === 'week'
                ? `Week ${format(currentDate, 'w, yyyy')}`
                : format(currentDate, 'MMMM yyyy')}
            </h2>
          </div>

          <div className='flex items-center gap-2'>
            <Button
              onClick={() => setViewMode('week')}
              variant={viewMode === 'week' ? 'default' : 'outline'}
              size='sm'
            >
              Week
            </Button>
            <Button
              onClick={() => setViewMode('month')}
              variant={viewMode === 'month' ? 'default' : 'outline'}
              size='sm'
            >
              Month
            </Button>
          </div>
        </div>
      </Card>

      {/* Calendar Grid - Full Width */}
      <div className='w-full'>
        {loading ? (
          <Card className='w-full p-8 text-center'>
            <p className='text-muted-foreground'>Loading events...</p>
          </Card>
        ) : (
          <Card className='w-full overflow-hidden'>
            {viewMode === 'week' ? renderWeekView() : renderMonthView()}
          </Card>
        )}
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Create Event</AlertDialogTitle>
            <AlertDialogDescription>
              Do you want to create an event on{' '}
              {selectedDate && format(selectedDate, 'MMMM d, yyyy')}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelCreateEvent}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmCreateEvent}>
              Yes, Create Event
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
