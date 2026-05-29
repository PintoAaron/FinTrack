import { ColumnDef } from '@tanstack/react-table'
import { formatDate } from 'date-fns'
import { ChevronsUpDown } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { StorageData } from '@/@types/table.types'
import EditStorage from './EditStorage'
import DeleteStorage from './DeleteStorage'

export const storageColumn: ColumnDef<StorageData, unknown>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          (table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')) as boolean
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
  },
  {
    accessorKey: 'id',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          STORAGE ID
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { id } = row.original
      const formattedId = `S${id.toString().padStart(3, '0')}`
      return <div className="capitalize">{formattedId}</div>
    },
  },
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          STORAGE NAME
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { name } = row.original
      return <span className="capitalize">{name}</span>
    },
  },
  {
    accessorKey: 'location',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          STORAGE LOCATION
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { location } = row.original
      return <span className="capitalize">{location}</span>
    },
  },

  {
    accessorKey: 'inventory_count',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          INVENTORY ADDED
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },

  {
    accessorKey: 'storage_type',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          STORAGE TYPE
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
  },

  {
    accessorKey: 'date_created',
    header: ({ column }) => {
      return (
        <div
          className="flex items-center gap-2 text-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          CREATED DATE
          <ChevronsUpDown className="ml-2 h-4 w-4" />
        </div>
      )
    },
    cell: ({ row }) => {
      const { date_created } = row.original
      return <span className="">{formatDate(date_created, 'dd/MM/yyyy')}</span>
    },
  },
  {
    accessorKey: 'actions',
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const rowData = row.original
      return (
        <div className="flex items-center gap-2 text-center">
          <EditStorage rowData={rowData} />
          <DeleteStorage rowData={rowData} />
        </div>
      )
    },
  },
]
