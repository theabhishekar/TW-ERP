'use client';

import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { Event } from '@/types/dashboard';
import { format } from 'date-fns';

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
        if (!facilityItems) {
          return <div>-</div>;
        }
        // Display JSON data in a readable format
        try {
          const items =
            typeof facilityItems === 'string'
              ? JSON.parse(facilityItems)
              : facilityItems;
          const itemCount = Array.isArray(items)
            ? items.length
            : Object.keys(items).length;
          return (
            <div className='text-muted-foreground max-w-[120px] truncate text-sm'>
              {itemCount} item(s)
            </div>
          );
        } catch (error) {
          return (
            <div className='text-muted-foreground text-xs'>Complex data</div>
          );
        }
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
    }
  ];

  return columns;
};
