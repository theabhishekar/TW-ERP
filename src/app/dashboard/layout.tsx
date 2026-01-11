// @ts-nocheck
import KBar from '@/components/kbar';
import Header from '@/components/layout/header';
import { ConditionalSidebarLayout } from '@/components/layout/conditional-sidebar-layout';
import { ClientSupportWrapper } from '@/components/client-support-wrapper';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'Next Shadcn Dashboard Starter',
  description: 'Basic dashboard with Next.js and Shadcn'
};

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get('sidebar_state')?.value === 'true';

  return (
    <KBar>
      <ConditionalSidebarLayout defaultOpen={defaultOpen}>
        <Header />
        {/* page main content */}
        <main className='flex-1'>{children}</main>
        {/* page main content ends */}
        <ClientSupportWrapper />
      </ConditionalSidebarLayout>
    </KBar>
  );
}
