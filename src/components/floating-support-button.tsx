// @ts-nocheck
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { MessageCircle, Plus, FileText, X } from 'lucide-react';

export function FloatingSupportButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className='fixed right-6 bottom-6 z-50'>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            size='lg'
            className='bg-primary hover:bg-primary/90 h-14 w-14 rounded-full shadow-lg transition-all duration-200 hover:shadow-xl'
          >
            {isOpen ? (
              <X className='h-6 w-6' />
            ) : (
              <MessageCircle className='h-6 w-6' />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent side='top' align='end' className='mb-2 w-80 p-4'>
          <div className='space-y-4'>
            <div>
              <h3 className='text-lg font-semibold'>Need Help?</h3>
              <p className='text-muted-foreground text-sm'>
                Get support for your projects and orders
              </p>
            </div>

            <div className='space-y-2'>
              <Link href='/dashboard/support' onClick={() => setIsOpen(false)}>
                <Button variant='outline' className='w-full justify-start'>
                  <FileText className='mr-2 h-4 w-4' />
                  View My Tickets
                </Button>
              </Link>

              <Link
                href='/dashboard/support/new'
                onClick={() => setIsOpen(false)}
              >
                <Button className='w-full justify-start'>
                  <Plus className='mr-2 h-4 w-4' />
                  Create New Request
                </Button>
              </Link>
            </div>

            <div className='text-muted-foreground border-t pt-2 text-xs'>
              Our support team typically responds within 24 hours
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
