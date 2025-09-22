'use client';

import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { FabProOrder } from '@/types/dashboard';
import { formatDate } from '@/lib/format';

export const fabProColumns: ColumnDef<FabProOrder>[] = [
  {
    accessorKey: 'orderId',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Order ID' />
    ),
    cell: ({ row }) => (
      <div className='font-medium'>{row.getValue('orderId')}</div>
    )
  },
  {
    accessorKey: 'orderName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Order Name' />
    ),
    cell: ({ row }) => (
      <div className='max-w-[200px] truncate font-medium'>
        {row.getValue('orderName')}
      </div>
    )
  },
  {
    accessorKey: 'customerName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Customer Name' />
    ),
    cell: ({ row }) => (
      <div className='max-w-[150px] truncate'>
        {row.getValue('customerName')}
      </div>
    )
  },
  {
    accessorKey: 'startDate',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Start Date' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('startDate') as string;
      return <div>{formatDate(date)}</div>;
    }
  },
  {
    accessorKey: 'dueDate',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Due Date' />
    ),
    cell: ({ row }) => {
      const date = row.getValue('dueDate') as string;
      return <div>{formatDate(date)}</div>;
    }
  }
];
