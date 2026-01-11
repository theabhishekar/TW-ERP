// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import ClientFormsPage from '@/features/internal/components/client-forms-page';
import { redirect } from 'next/navigation';

export default async function InternalClientForms() {
  try {
    await requireInternalRole();
  } catch (error) {
    redirect('/auth/sign-in');
  }

  return <ClientFormsPage />;
}
