import { PayableViewData } from '@/@types/table.types'
import { ColumnDef } from '@tanstack/react-table'

export const payableViewTableColumns: ColumnDef<PayableViewData>[] = [
  {
    id: 'item_name',
    accessorKey: 'item_name',
    header: 'ITEM NAME or PART NUMBER',
  },
  {
    accessorKey: 'part_number',
    header: 'PART NUMBER',
  },
  {
    accessorKey: 'quantity',
    header: 'QUANTITY',
  },
  {
    accessorKey: 'unit_price',
    header: 'UNIT PRICE',
  },
  {
    accessorKey: 'total_amount',
    header: 'AMOUNT',
  },
]
