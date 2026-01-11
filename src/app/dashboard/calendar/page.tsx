// @ts-nocheck
import PageContainer from '@/components/layout/page-container';
import CalendarView from '@/features/calendar/components/calendar-view';

export const metadata = {
  title: 'My Calendar'
};

export default function CalendarPage() {
  return (
    <PageContainer scrollable={true}>
      <div className='w-full space-y-4'>
        <div>
          <h1 className='text-3xl font-bold'>My Calendar</h1>
          <p className='text-muted-foreground'>
            View and manage your events in calendar view
          </p>
        </div>
        <CalendarView />
      </div>
    </PageContainer>
  );
}
