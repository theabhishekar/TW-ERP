// @ts-nocheck
'use client';

import * as React from 'react';
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';

import { DataTablePagination } from '@/components/ui/table/data-table-pagination';
import { DataTableToolbar } from './data-table-toolbar';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchKey?: string;
  searchKeys?: string[]; // Multiple search keys
  searchPlaceholder?: string;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchKey = 'projectName',
  searchKeys = [],
  searchPlaceholder = 'Search...'
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [globalFilter, setGlobalFilter] = React.useState('');

  // Custom global filter function for multi-field search
  const globalFilterFn = React.useCallback(
    (row: any, columnId: string, value: string) => {
      if (!value || value.trim() === '') return true;

      const searchValue = value.toLowerCase().trim();
      const rowData = row.original; // Get the original row data

      // If searchKeys is provided, search across multiple fields
      if (searchKeys.length > 0) {
        return searchKeys.some((key) => {
          try {
            // Access data directly from row.original instead of row.getValue
            const cellValue = rowData[key];

            if (cellValue == null || cellValue === undefined) return false;

            // Handle nested object properties and arrays
            if (typeof cellValue === 'object') {
              // For parts array in FAB&PRO orders
              if (Array.isArray(cellValue)) {
                return cellValue.some((item: any) => {
                  if (item == null) return false;

                  if (typeof item === 'object') {
                    // Search through all properties of the object
                    return Object.values(item).some((val) => {
                      if (val == null) return false;
                      return String(val).toLowerCase().includes(searchValue);
                    });
                  }
                  return String(item).toLowerCase().includes(searchValue);
                });
              }

              // For other object properties
              return Object.values(cellValue).some((val) => {
                if (val == null) return false;
                return String(val).toLowerCase().includes(searchValue);
              });
            }

            // For primitive values
            return String(cellValue).toLowerCase().includes(searchValue);
          } catch (error) {
            console.warn(`Error searching field ${key}:`, error);
            return false;
          }
        });
      }

      // Fallback to single key search using row.getValue for actual columns
      try {
        const cellValue = row.getValue(searchKey);
        if (cellValue == null) return false;
        return String(cellValue).toLowerCase().includes(searchValue);
      } catch (error) {
        // If column doesn't exist, search in original data
        try {
          const cellValue = rowData[searchKey];
          if (cellValue == null) return false;
          return String(cellValue).toLowerCase().includes(searchValue);
        } catch (fallbackError) {
          console.warn(
            `Error searching fallback field ${searchKey}:`,
            fallbackError
          );
          return false;
        }
      }
    },
    [searchKey, searchKeys]
  );

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: searchKeys.length > 0 ? globalFilterFn : undefined,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 10
      }
    }
  });

  return (
    <div className='w-full space-y-4'>
      <DataTableToolbar
        table={table}
        searchKey={searchKey}
        searchKeys={searchKeys}
        searchPlaceholder={searchPlaceholder}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
      />
      <div className='w-full rounded-md border'>
        <Table className='w-full'>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup: any) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header: any) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row: any) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell: any) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center'
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
    </div>
  );
}
