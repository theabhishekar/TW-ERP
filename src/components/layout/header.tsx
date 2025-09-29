import React from 'react';
import SearchInput from '../search-input';
import { UserNav } from './user-nav';
import { ModeToggle } from './ThemeToggle/theme-toggle';
import { Button } from '../ui/button';
import Link from 'next/link';

export default function Header() {
  return (
    <header className='flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4'>
      <div className='flex items-center gap-2'>
        <Link href='/dashboard/user-dashboard'>
          <Button variant='outline'>User Dashboard</Button>
        </Link>
      </div>

      <div className='flex items-center gap-2'>
        <div className='hidden md:flex'>
          <SearchInput />
        </div>
        <UserNav />
        <ModeToggle />
      </div>
    </header>
  );
}
