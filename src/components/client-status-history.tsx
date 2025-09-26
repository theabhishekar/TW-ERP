'use client';

import { StatusHistoryModal } from '@/components/modal/status-history-modal';

interface Project {
  id: string;
  title: string;
  status: string;
  createdAt: Date;
  type: 'project' | 'order';
}

interface ClientStatusHistoryProps {
  projects: Project[];
  orders?: Project[];
  userId: string;
}

export function ClientStatusHistory({
  projects,
  orders = [],
  userId
}: ClientStatusHistoryProps) {
  if (projects.length === 0 && orders.length === 0) {
    return null;
  }

  return (
    <StatusHistoryModal projects={projects} orders={orders} userId={userId} />
  );
}
