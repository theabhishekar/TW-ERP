import PageContainer from '@/components/layout/page-container';
import EventForm from '@/features/events/components/event-form';

export const metadata = {
  title: 'Create Event'
};

export default function EventPage() {
  return (
    <PageContainer scrollable={true}>
      <div className='space-y-4'>
        <EventForm />
      </div>
    </PageContainer>
  );
}
