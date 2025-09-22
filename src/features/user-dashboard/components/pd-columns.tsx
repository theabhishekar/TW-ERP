'use client';

import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import { PDProject } from '@/types/dashboard';
import { formatDate } from '@/lib/format';

export const createPDColumns = (
  onViewForm: (project: PDProject) => void
): ColumnDef<PDProject>[] => [
  {
    accessorKey: 'projectId',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Project ID' />
    ),
    cell: ({ row }) => (
      <div className='font-medium'>{row.getValue('projectId')}</div>
    )
  },
  {
    accessorKey: 'projectName',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Project Name' />
    ),
    cell: ({ row }) => (
      <div className='max-w-[200px] truncate font-medium'>
        {row.getValue('projectName')}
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
  },
  {
    id: 'formView',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Form View' />
    ),
    cell: ({ row }) => {
      const project = row.original;
      return (
        <Button
          variant='outline'
          size='sm'
          onClick={() => onViewForm(project)}
          className='flex items-center gap-2'
        >
          <Eye className='h-4 w-4' />
          View
        </Button>
      );
    },
    enableSorting: false,
    enableHiding: false
  }
];

// Keep the old export for backward compatibility
export const pdColumns = createPDColumns(() => {});
