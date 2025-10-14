'use client';

import React from 'react';
import SearchInput from '../search-input';
import { UserNav } from './user-nav';
import { MobileUserNav } from './mobile-user-nav';
import { ModeToggle } from './ThemeToggle/theme-toggle';
import { Button } from '../ui/button';
import Link from 'next/link';
import { Plus, Users, Settings, BarChart } from 'lucide-react';
import Image from 'next/image';
import { AdminSidebarButton } from './admin-sidebar-button';
import { useCurrentUser } from '@/hooks/use-current-user';
import { isClient } from '@/lib/auth-utils';

export default function Header() {
  const { user } = useCurrentUser();

  // Determine dashboard text based on user role
  const getDashboardText = () => {
    if (!user) return 'Dashboard'; // Default fallback

    if (isClient(user.role)) {
      return 'Dashboard';
    } else {
      // For ADMIN, MANAGER, INTERNAL_USER
      return 'Personal Dashboard';
    }
  };

  return (
    <header className='bg-background flex h-16 shrink-0 items-center justify-between gap-1 border-b px-2 md:h-20 md:gap-2 md:px-4'>
      <div className='flex min-w-0 items-center gap-2 md:gap-4'>
        <div className='mr-2 flex flex-shrink-0 items-center gap-2 md:mr-4'>
          <Image
            src='/assets/t-works-logo.svg'
            alt='T-Works Logo'
            width={32}
            height={32}
            className='md:h-[64px] md:w-[64px]'
          />
          <Image
            src='/assets/ts-logo.svg'
            alt='TS Logo'
            width={32}
            height={32}
            className='md:h-[64px] md:w-[64px]'
          />
        </div>
        <Link
          href='/dashboard/user-dashboard'
          className='text-foreground hover:text-muted-foreground flex-shrink-0 text-xs md:text-sm'
        >
          <span className='hidden sm:inline'>{getDashboardText()}</span>
          <span className='sm:hidden'>{getDashboardText()}</span>
        </Link>
        <Link
          href='/dashboard/product-development'
          className='text-foreground hover:text-muted-foreground flex-shrink-0 text-xs md:text-sm'
        >
          <span className='hidden md:inline'>New Product Development</span>
          <span className='md:hidden'>Product Dev</span>
        </Link>
        <Link
          href='/dashboard/fab-pro'
          className='text-foreground hover:text-muted-foreground flex-shrink-0 text-xs md:text-sm'
        >
          <span className='hidden sm:inline'>
            New Fabrication & Manufacturing
          </span>
          <span className='sm:hidden'>Fab & Mfg</span>
        </Link>
        <Link
          href='/dashboard/event'
          className='text-foreground hover:text-muted-foreground flex-shrink-0 text-xs md:text-sm'
        >
          <span className='hidden sm:inline'>New Event</span>
          <span className='sm:hidden'>Event</span>
        </Link>
        <Link
          href='/dashboard/calendar'
          className='text-foreground hover:text-muted-foreground flex-shrink-0 text-xs md:text-sm'
        >
          <span className='hidden sm:inline'>My Calendar</span>
          <span className='sm:hidden'>Calendar</span>
        </Link>
      </div>

      <div className='flex flex-shrink-0 items-center gap-1 md:gap-2'>
        <div className='hidden lg:flex'>
          <SearchInput />
        </div>

        {/* Admin Sidebar Button */}
        <AdminSidebarButton />

        <div className='md:hidden'>
          <MobileUserNav />
        </div>
        <div className='hidden items-center gap-2 md:flex'>
          <UserNav />
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
