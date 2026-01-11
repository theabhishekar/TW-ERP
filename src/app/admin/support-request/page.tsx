// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import SupportRequestPage from '@/features/support-request/components/support-request-page';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Support Request - T-Works Admin',
  description: 'Manage and view support requests'
};

export default async function AdminSupportRequestPage() {
  // Ensure only ADMIN and INTERNAL_USER can access this page
  await requireInternalRole();

  return <SupportRequestPage />;
}
