'use client';

import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Settings, MessageCircle } from 'lucide-react';
import { PDProject, ProjectStatus } from '@/types/dashboard';
import { formatDate } from '@/lib/format';
import { useRouter } from 'next/navigation';

const getStatusColor = (status: ProjectStatus) => {
  switch (status) {
    case 'RFQ Submitted':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Quote Submitted':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'Payment Pending':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'Fabrication':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'Complete':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'Closed':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const createPDColumns = (
  onViewForm: (project: PDProject) => void,
  onStatusUpdate: (project: PDProject) => void,
  onSupportRequest?: (project: PDProject) => void,
  userRole?: string
): ColumnDef<PDProject>[] => {
  const baseColumns: ColumnDef<PDProject>[] = [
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
      accessorKey: 'status',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Status' />
      ),
      cell: ({ row }) => {
        const status = row.getValue('status') as ProjectStatus;
        return (
          <Badge variant='outline' className={getStatusColor(status)}>
            {status}
          </Badge>
        );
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
    },
    {
      id: 'support',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Support' />
      ),
      cell: ({ row }) => {
        const project = row.original;
        return (
          <Button
            variant='outline'
            size='sm'
            onClick={() => onSupportRequest?.(project)}
            className='flex items-center gap-2'
          >
            <MessageCircle className='h-4 w-4' />
            Chat
          </Button>
        );
      },
      enableSorting: false,
      enableHiding: false
    }
  ];

  // Add customer name column for non-client users
  if (userRole !== 'CLIENT') {
    baseColumns.splice(2, 0, {
      accessorKey: 'customerName',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Customer Name' />
      ),
      cell: ({ row }) => (
        <div className='max-w-[150px] truncate'>
          {row.getValue('customerName')}
        </div>
      )
    });
  }

  // Add status update column for non-client users
  if (userRole !== 'CLIENT') {
    baseColumns.splice(-1, 0, {
      id: 'statusUpdate',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Status Update' />
      ),
      cell: ({ row }) => {
        const project = row.original;
        return (
          <Button
            variant='outline'
            size='sm'
            onClick={() => onStatusUpdate(project)}
            className='flex items-center gap-2'
          >
            <Settings className='h-4 w-4' />
            Update
          </Button>
        );
      },
      enableSorting: false,
      enableHiding: false
    });
  }

  return baseColumns;
};

// Keep the old export for backward compatibility
export const pdColumns = createPDColumns(
  () => {},
  () => {}
);
