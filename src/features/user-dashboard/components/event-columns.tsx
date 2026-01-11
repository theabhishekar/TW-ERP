// @ts-nocheck
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { Event } from '@/types/dashboard';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Eye } from 'lucide-react';
import { useState } from 'react';

const FacilityItemsCell = ({ facilityItems }: { facilityItems: any }) => {
  const [open, setOpen] = useState(false);

  if (!facilityItems) {
    return <div>-</div>;
  }

  try {
    const items =
      typeof facilityItems === 'string'
        ? JSON.parse(facilityItems)
        : facilityItems;

    let itemsList: Array<{ name: string; value?: any }> = [];

    if (Array.isArray(items)) {
      itemsList = items.map((item, index) => ({
        name:
          typeof item === 'string' ? item : item.name || `Item ${index + 1}`,
        value: typeof item === 'object' ? JSON.stringify(item, null, 2) : item
      }));
    } else if (typeof items === 'object') {
      itemsList = Object.entries(items).map(([key, value]) => ({
        name: key,
        value:
          typeof value === 'object'
            ? JSON.stringify(value, null, 2)
            : String(value)
      }));
    }

    const itemCount = itemsList.length;

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant='ghost'
            size='sm'
            className='text-muted-foreground hover:text-primary h-auto p-1 text-sm'
          >
            <Eye className='mr-1 h-3 w-3' />
            {itemCount} item(s)
          </Button>
        </DialogTrigger>
        <DialogContent className='max-h-[80vh] overflow-y-auto sm:max-w-[500px]'>
          <DialogHeader>
            <DialogTitle>Facility Items</DialogTitle>
            <DialogDescription>
              List of all facility items for this event
            </DialogDescription>
          </DialogHeader>
          <div className='mt-4 space-y-3'>
            {itemsList.length > 0 ? (
              itemsList.map((item, index) => (
                <div key={index} className='bg-muted/50 rounded-lg border p-3'>
                  <div className='font-medium'>{item.name}</div>
                  {item.value && item.value !== item.name && (
                    <div className='text-muted-foreground mt-1 text-sm'>
                      {item.value}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className='text-muted-foreground text-center text-sm'>
                No items found
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  } catch (error) {
    return <div className='text-muted-foreground text-xs'>Invalid data</div>;
  }
};

export const createEventColumns = (): ColumnDef<Event>[] => {
  const columns: ColumnDef<Event>[] = [
    {
      accessorKey: 'eventName',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Event Name' />
      ),
      cell: ({ row }) => (
        <div className='max-w-[200px] truncate font-medium'>
          {row.getValue('eventName')}
        </div>
      )
    },
    {
      accessorKey: 'date',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Date' />
      ),
      cell: ({ row }) => {
        const date = row.getValue('date') as string;
        try {
          return <div>{format(new Date(date), 'MMM dd, yyyy')}</div>;
        } catch (error) {
          return <div>{date}</div>;
        }
      }
    },
    {
      accessorKey: 'time',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Time' />
      ),
      cell: ({ row }) => <div>{row.getValue('time')}</div>
    },
    {
      accessorKey: 'numberOfAttendees',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Attendees' />
      ),
      cell: ({ row }) => {
        const attendees = row.getValue('numberOfAttendees') as number | null;
        return (
          <div className='text-center'>
            {attendees !== null ? attendees : '-'}
          </div>
        );
      }
    },
    {
      accessorKey: 'facilitySpace',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Facility Space' />
      ),
      cell: ({ row }) => {
        const facilitySpace = row.getValue('facilitySpace') as string | null;
        return (
          <div className='max-w-[150px] truncate'>{facilitySpace || '-'}</div>
        );
      }
    },
    {
      accessorKey: 'facilityItems',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Facility Items' />
      ),
      cell: ({ row }) => {
        const facilityItems = row.getValue('facilityItems') as any;
        return <FacilityItemsCell facilityItems={facilityItems} />;
      }
    },
    {
      accessorKey: 'testing',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title='Additional Requirements'
        />
      ),
      cell: ({ row }) => {
        const testing = row.getValue('testing') as string | null;
        return <div className='max-w-[150px] truncate'>{testing || '-'}</div>;
      }
    }
  ];

  return columns;
};
