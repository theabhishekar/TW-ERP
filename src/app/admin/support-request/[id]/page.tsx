// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import SupportRequestDetailPage from '@/features/support-request/components/support-request-detail-page';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Support Request Details - T-Works Admin',
  description: 'View detailed support request information'
};

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminSupportRequestDetailPage({ params }: Props) {
  await requireInternalRole();
  const { id } = await params;

  return <SupportRequestDetailPage requestId={id} />;
}
