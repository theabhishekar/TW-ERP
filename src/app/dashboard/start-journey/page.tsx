// @ts-nocheck
import StartJourneyPage from '@/features/start-journey/components/start-journey-page';
import { requireActiveUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Dashboard : Start Journey'
};

export default async function page() {
  try {
    // Check if user is authenticated and not disabled
    await requireActiveUser();
  } catch (error) {
    // If user is disabled or not authenticated, redirect to dashboard
    redirect('/dashboard');
  }

  return <StartJourneyPage />;
}
