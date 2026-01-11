// @ts-nocheck
'use client';

import React, { useState, useEffect } from 'react';
import AppSidebar from '@/components/layout/app-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

interface User {
  id: string;
  role: 'ADMIN' | 'MANAGER' | 'INTERNAL_USER' | 'CLIENT';
  firstName?: string;
  lastName?: string;
  email: string;
}

interface ConditionalSidebarLayoutProps {
  children: React.ReactNode;
  defaultOpen: boolean;
}

export function ConditionalSidebarLayout({
  children,
  defaultOpen
}: ConditionalSidebarLayoutProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const userData = await response.json();
          setUser(userData.user);
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  // Show loading state while fetching user
  if (loading) {
    return <div className='bg-background min-h-screen'>{children}</div>;
  }

  // For CLIENT users, render without sidebar
  if (user?.role === 'CLIENT') {
    return <div className='bg-background min-h-screen'>{children}</div>;
  }

  // For ADMIN, MANAGER, INTERNAL_USER, render with sidebar
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <SidebarInset>
        <div className='bg-background min-h-screen'>{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
