'use client';

import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Settings, MessageCircle } from 'lucide-react';
import { FabProOrder, ProjectStatus } from '@/types/dashboard';
import { formatDate } from '@/lib/format';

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

export const createFabProColumns = (
  onViewForm: (order: FabProOrder) => void,
  onStatusUpdate: (order: FabProOrder) => void,
  onSupportRequest?: (order: FabProOrder) => void,
  userRole?: string,
  onViewParts?: (order: FabProOrder) => void
): ColumnDef<FabProOrder>[] => {
  const baseColumns: ColumnDef<FabProOrder>[] = [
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
      accessorKey: 'parts',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Number of Parts' />
      ),
      cell: ({ row }) => {
        const order = row.original;
        const partsCount = order.parts?.length || 1;
        const isAssemblyOrder = order.isAssemblyOrder;
        const label = isAssemblyOrder
          ? partsCount === 1
            ? '1 Component'
            : `${partsCount} Components`
          : partsCount === 1
            ? '1 Part'
            : `${partsCount} Parts`;

        return (
          <div className='flex items-center gap-2'>
            <span className='font-medium'>{partsCount}</span>
            {partsCount >= 1 && onViewParts && (
              <Button
                variant='outline'
                size='sm'
                onClick={() => onViewParts(order)}
                className='h-6 px-2 text-xs'
                title={`View ${isAssemblyOrder ? 'Component' : 'Part'} Details`}
              >
                View Details
              </Button>
            )}
          </div>
        );
      },
      enableSorting: true
    },
    {
      accessorKey: 'materialType',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Material Type' />
      ),
      cell: ({ row }) => {
        const materialType = row.getValue('materialType') as string;

        // Format material type for better display
        const formatMaterialType = (type: string) => {
          if (!type) return 'N/A';

          const materialMap: { [key: string]: string } = {
            steel: 'Steel',
            aluminum: 'Aluminum',
            plastic: 'Plastic',
            copper: 'Copper',
            brass: 'Brass',
            titanium: 'Titanium',
            'carbon-fiber': 'Carbon Fiber',
            wood: 'Wood',
            ceramic: 'Ceramic',
            composite: 'Composite',
            other: 'Other'
          };

          return materialMap[type] || type;
        };

        return (
          <div className='max-w-[120px] truncate font-medium'>
            {formatMaterialType(materialType)}
          </div>
        );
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
        const order = row.original;
        return (
          <Button
            variant='outline'
            size='sm'
            onClick={() => onViewForm(order)}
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
        const order = row.original;
        return (
          <Button
            variant='outline'
            size='sm'
            onClick={() => onSupportRequest?.(order)}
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
        const order = row.original;
        return (
          <Button
            variant='outline'
            size='sm'
            onClick={() => onStatusUpdate(order)}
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
export const fabProColumns = createFabProColumns(
  () => {},
  () => {}
);
