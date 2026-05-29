import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ChevronsUpDown } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { RData } from '@/@types/table.types'
import EditRole from './EditRole'
import DeleteRole from './DeleteRole'

export const rolesColumn: ColumnDef<RData, unknown>[] = [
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
    accessorKey: 'role_name',
    header: ({ column }) => (
      <div
        className="flex items-center gap-2 text-start cursor-pointer"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Role Name
        <ChevronsUpDown className="ml-2 h-4 w-4" />
      </div>
    ),
    cell: ({ row }) => {
      const { role_name } = row.original
      return <div className="capitalize">{role_name}</div>
    },
  },
  {
    accessorKey: 'user_count',
    header: ({ column }) => (
      <div
        className="flex items-center gap-2 text-start cursor-pointer"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        NUMBER OF USERS
        <ChevronsUpDown className="ml-2 h-4 w-4" />
      </div>
    ),
  },
  {
    accessorKey: 'created_at', // Use the name from IRoleType
    header: ({ column }) => (
      <div
        className="flex items-center gap-2 text-start cursor-pointer"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        CREATED DATE
        <ChevronsUpDown className="ml-2 h-4 w-4" />
      </div>
    ),
    cell: ({ row }) => {
      const { created_at } = row.original
      return (
        <span className="">{format(new Date(created_at), 'dd/MM/yyyy')}</span>
      )
    },
  },
  {
    accessorKey: 'actions',
    id: 'actions',
    header: 'ACTIONS',
    cell: ({ row }) => {
      const rowData = row.original
      return (
        <div className="flex items-center gap-2 text-center">
          <EditRole rowData={rowData} />
          <button>
            <DeleteRole rowData={rowData} />
          </button>
        </div>
      )
    },
  },
]
