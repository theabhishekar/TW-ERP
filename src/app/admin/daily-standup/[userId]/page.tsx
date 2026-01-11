// @ts-nocheck
import { Suspense } from 'react';
import DailyStandupClient from './daily-standup-client';

export default function EmployeeKanbanPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <DailyStandupClient />
    </Suspense>
  );
}
