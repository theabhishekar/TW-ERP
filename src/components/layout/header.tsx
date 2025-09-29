import React from 'react';
import SearchInput from '../search-input';
import { UserNav } from './user-nav';
import { ModeToggle } from './ThemeToggle/theme-toggle';
import { Button } from '../ui/button';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export default function Header() {
  return (
    <header className='flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4'>
      <div className='flex items-center gap-2'>
        <Link href='/dashboard/user-dashboard'>
          <Button variant='outline'>User Dashboard</Button>
        </Link>
        <Link href='/dashboard/product-development'>
          <Button
            variant='outline'
            className='border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
          >
            <Plus className='mr-2 h-4 w-4' />
            New Product Development
          </Button>
        </Link>
        <Link href='/dashboard/fab-pro'>
          <Button className='bg-green-600 hover:bg-green-700'>
            <Plus className='mr-2 h-4 w-4' />
            New Fab & Pro
          </Button>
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
