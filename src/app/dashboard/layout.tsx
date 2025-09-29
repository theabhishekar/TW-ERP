import KBar from '@/components/kbar';
import Header from '@/components/layout/header';
import { ClientSupportWrapper } from '@/components/client-support-wrapper';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Next Shadcn Dashboard Starter',
  description: 'Basic dashboard with Next.js and Shadcn'
};

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <KBar>
      <div className='bg-background min-h-screen'>
        <Header />
        {/* page main content */}
        <main className='flex-1'>{children}</main>
        {/* page main content ends */}
        <ClientSupportWrapper />
      </div>
    </KBar>
  );
}
