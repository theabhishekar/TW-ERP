// @ts-nocheck
'use client';

import {
  DropdownMenu,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ClientOnlyDropdownProps {
  children: React.ReactNode;
  userId: string;
}

export function ClientOnlyDropdown({
  children,
  userId
}: ClientOnlyDropdownProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    // Return a placeholder during SSR
    return (
      <Button variant='ghost' className='h-8 w-8 p-0' disabled>
        <span className='sr-only'>Loading menu</span>
        <MoreHorizontal className='h-4 w-4' />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='h-8 w-8 p-0'>
          <span className='sr-only'>Open menu</span>
          <MoreHorizontal className='h-4 w-4' />
        </Button>
      </DropdownMenuTrigger>
      {children}
    </DropdownMenu>
  );
}
