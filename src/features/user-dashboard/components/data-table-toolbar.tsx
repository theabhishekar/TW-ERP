// @ts-nocheck
'use client';

import * as React from 'react';
import { Cross2Icon } from '@radix-ui/react-icons';
import { Table } from '@tanstack/react-table';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
  searchKey: string;
  searchKeys?: string[];
  searchPlaceholder: string;
  globalFilter?: string;
  setGlobalFilter?: (value: string) => void;
}

export function DataTableToolbar<TData>({
  table,
  searchKey,
  searchKeys = [],
  searchPlaceholder,
  globalFilter,
  setGlobalFilter
}: DataTableToolbarProps<TData>) {
  const isFiltered =
    table.getState().columnFilters.length > 0 ||
    (globalFilter && globalFilter.length > 0);
  const useGlobalSearch = searchKeys.length > 0;

  return (
    <div className='flex items-center justify-between'>
      <div className='flex flex-1 items-center space-x-2'>
        <Input
          placeholder={searchPlaceholder}
          value={
            useGlobalSearch
              ? (globalFilter ?? '')
              : ((table.getColumn(searchKey)?.getFilterValue() as string) ?? '')
          }
          onChange={(event) => {
            if (useGlobalSearch && setGlobalFilter) {
              setGlobalFilter(event.target.value);
            } else {
              table.getColumn(searchKey)?.setFilterValue(event.target.value);
            }
          }}
          className='h-8 w-[150px] lg:w-[250px]'
        />
        {isFiltered && (
          <Button
            variant='ghost'
            onClick={() => {
              table.resetColumnFilters();
              if (useGlobalSearch && setGlobalFilter) {
                setGlobalFilter('');
              }
            }}
            className='h-8 px-2 lg:px-3'
          >
            Reset
            <Cross2Icon className='ml-2 h-4 w-4' />
          </Button>
        )}
      </div>
    </div>
  );
}
