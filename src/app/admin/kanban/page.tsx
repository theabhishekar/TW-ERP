// @ts-nocheck
import { requireInternalRole } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AdminKanbanViewPage from '@/features/kanban/components/admin-kanban-view-page';

export const metadata = {
  title: 'Admin : Kanban view'
};

export default async function AdminKanbanPage() {
  try {
    await requireInternalRole();
  } catch (error) {
    redirect('/auth/sign-in');
  }

  return <AdminKanbanViewPage />;
}
