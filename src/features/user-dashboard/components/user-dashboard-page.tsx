'use client';

import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import DashboardTables from './dashboard-tables';

export default function UserDashboardPage() {
  return (
    <PageContainer scrollable>
      <div className='w-full space-y-6'>
        <div className='flex items-center justify-between'>
          <Heading
            title='User Dashboard'
            description='Track your PD projects and Fab & Pro orders in one place'
          />
        </div>

        <DashboardTables />
      </div>
    </PageContainer>
  );
}