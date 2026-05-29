import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ChevronsUpDown } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { DepartmentData } from '@/@types/table.types'
import EditDepartment from './EditDepartment'
import DeleteDepartment from './DeleteDepartment'

const DepartmentColumn = (): ColumnDef<DepartmentData, unknown>[] => {
  return [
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
      accessorKey: 'departmentName',
      header: ({ column }) => {
        return (
          <div
            className="flex items-center gap-2 text-start cursor-pointer"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            DEPARTMENT NAME
            <ChevronsUpDown className="ml-2 h-4 w-4" />
          </div>
        )
      },
      cell: ({ row }) => {
        const { departmentName } = row.original
        return <div className="capitalize">{departmentName}</div>
      },
    },
    {
      accessorKey: 'numberOfUsers',
      header: ({ column }) => {
        return (
          <div
            className="flex items-center gap-2 text-start cursor-pointer"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            NUMBER OF USERS
            <ChevronsUpDown className="ml-2 h-4 w-4" />
          </div>
        )
      },
    },
    {
      accessorKey: 'createdDate',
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
        const { createdDate } = row.original
        return (
          <span className="">
            {format(new Date(createdDate), 'dd/MM/yyyy')}
          </span>
        )
      },
    },
    {
      accessorKey: 'actions',
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const { id, departmentName } = row.original
        return (
          <div>
            <div className="flex items-center gap-2 text-center">
              <EditDepartment departmentName={departmentName} id={id} />
              <DeleteDepartment departmentName={departmentName} id={id} />
            </div>
          </div>
        )
      },
    },
  ]
}

export default DepartmentColumn
