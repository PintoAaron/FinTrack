'use client'

import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from '@tanstack/react-table'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import React from 'react'
import { Input } from './input'
import Pagination from './pagination'
import { Checkbox } from './checkbox'
import { useSelection } from '@/utils/contexts/selection-context'
import Link from 'next/link'
import { Skeleton } from './skeleton'

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  placeholder?: string
  includePagination?: boolean
  emptyDataMessage?: string
  enableRowSelection?: boolean
  enableMultiRowSelection?: boolean
  enableSearch?: boolean
  limitRows?: number
  viewMoreLink?: string
  isLoading?: boolean
  skeletonRowLength?: number
}

export function DataTable<TData, TValue>({
  columns,
  data,
  placeholder = 'Search By All Fields...',
  includePagination = true,
  emptyDataMessage,
  enableRowSelection = false,
  enableMultiRowSelection = true,
  enableSearch = true,
  limitRows,
  viewMoreLink,
  isLoading = false,
  skeletonRowLength = 10,
}: DataTableProps<TData, TValue>) {
  const { setSelectedRows } = useSelection<TData>()
  const [rowSelection, setRowSelection] = React.useState({})
  const [globalFilter, setGlobalFilter] = React.useState('')
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  )

  const selectionColumn: ColumnDef<TData, any> = {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(checked) => {
          table.toggleAllPageRowsSelected(!!checked)
        }}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(checked) => {
          row.toggleSelected(!!checked)
        }}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  }

  const allColumns = enableRowSelection
    ? columns.some((col) => col.id === 'select')
      ? columns
      : [selectionColumn, ...columns]
    : columns

  const tableData = viewMoreLink ? data.slice(0, limitRows || 5) : data

  const table = useReactTable({
    data: tableData,
    columns: allColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      globalFilter,
      columnFilters,
      rowSelection,
    },
    enableRowSelection,
    enableMultiRowSelection,
    initialState: {
      pagination: {
        pageSize: viewMoreLink ? limitRows || 5 : 10,
      },
    },
  })

  const renderSkeletonRow = (index: number) => {
    return (
      <TableRow key={index}>
        {columns.map((col, index) => (
          <TableCell key={index}>
            <Skeleton className="h-6 w-full bg-slate-200/60" />
          </TableCell>
        ))}
      </TableRow>
    )
  }

  React.useEffect(() => {
    if (enableRowSelection) {
      const selectedRows = table
        .getFilteredSelectedRowModel()
        .rows.map((row) => row.original)
      setSelectedRows(selectedRows)
    }
  }, [rowSelection, enableRowSelection, table, setSelectedRows])

  return (
    <div>
      <div className="flex items-center py-4">
        {enableSearch && (
          <Input
            placeholder={placeholder}
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            className="max-w-sm"
          />
        )}
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: skeletonRowLength }).map((_, indx) =>
                renderSkeletonRow(indx)
              )
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => (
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
                  className="h-24 text-center"
                >
                  {emptyDataMessage ?? 'No results.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        {viewMoreLink ? (
          <Link
            href={viewMoreLink}
            className="text-sm text-primary hover:underline"
          >
            View More →
          </Link>
        ) : (
          includePagination && <Pagination table={table} />
        )}
      </div>
    </div>
  )
}
