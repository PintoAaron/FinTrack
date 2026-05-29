import { Table } from '@tanstack/react-table'
import React from 'react'
import { Button } from './button'
import { cn } from '@/utils/util'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

interface PaginationProps<TData> {
  table: Table<TData>
}

function Pagination<TData>({ table }: PaginationProps<TData>) {
  const pageIndex = table.getState().pagination.pageIndex
  const pageCount = table.getPageCount()
  const pageNumbers = Array.from({ length: pageCount }, (_, i) => i + 1)
  const activePageColor = '#00695C'

  return (
    <div className="flex items-center justify-between p-2">
      <div className="flex-1 text-xs text-muted-foreground">
        {table.getFilteredSelectedRowModel().rows.length} of{' '}
        {table.getFilteredRowModel().rows.length} row(s) selected.
      </div>
      <div className="flex items-center space-x-6 lg:space-x-8">
        <p className="text-xs text-muted-foreground">Rows per page</p>
        <div className="flex items-center space-x-2">
          <Select
            value={`${table.getState().pagination.pageSize}`}
            onValueChange={(value) => {
              table.setPageSize(Number(value))
            }}
          >
            <SelectTrigger className="h-8">
              <SelectValue placeholder={table.getState().pagination.pageSize} />
            </SelectTrigger>
            <SelectContent side="top">
              {[10, 20, 30, 40, 50, 100].map((pageSize) => (
                <SelectItem
                  key={pageSize}
                  value={`${pageSize}`}
                  className="text-xs text-muted-foreground"
                >
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            className={cn(
              'hidden h-8 w-8 p-0 lg:flex disabled:cursor-not-allowed'
            )}
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">Go to first page</span>
            {'<<'}
          </Button>
          <Button
            variant="outline"
            className={cn('h-8 w-8 p-0 disabled:cursor-not-allowed')}
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">Go to previous page</span>
            <ChevronLeftIcon className="h-4 w-4" />
          </Button>
          <div className="flex items-center space-x-1">
            {pageNumbers.map((num) => (
              <button
                key={num}
                onClick={() => table.setPageIndex(num - 1)}
                className={cn(
                  'h-8 w-8 flex items-center justify-center',
                  num === pageIndex + 1
                    ? `rounded-full text-white`
                    : 'text-muted-foreground'
                )}
                style={{
                  backgroundColor:
                    num === pageIndex + 1 ? activePageColor : 'transparent',
                }}
              >
                {num}
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            className={cn('h-8 w-8 p-0 disabled:cursor-not-allowed')}
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">Go to next page</span>
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className={cn(
              'hidden h-8 w-8 p-0 lg:flex disabled:cursor-not-allowed'
            )}
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">Go to last page</span>
            {'>>'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default Pagination
