import { IReport } from '@/@types/general.types'
import {
  IInventoryReport,
  InventoriesTypes,
  InventoryCategoryType,
} from '@/@types/inventory.types'
import { fetchApi } from '@/actions/api'
import { useQuery } from '@tanstack/react-query'

const useInventory = ({
  year,
  options,
}: {
  year?: number
  options: {
    allInventories?: boolean
    inventoryCategories?: boolean
    inventoryReport?: boolean
    perMonth?: boolean
  }
}) => {
  const getInventoryCategories = useQuery({
    queryKey: ['inventoryCategories'],
    enabled: options.inventoryCategories ?? false,
    queryFn: async () => {
      const response = await fetchApi<InventoryCategoryType[]>({
        url: 'inventory_category',
        method: 'GET',
      })
      return response
    },
  })

  const inventoryReport = useQuery({
    queryKey: ['inventoryReport'],
    enabled: options.inventoryReport ?? false,
    queryFn: async () => {
      const response = await fetchApi<IInventoryReport>({
        url: 'reports/inventory',
        method: 'GET',
      })
      return response
    },
  })

  const getRequestPerMonth = useQuery({
    queryKey: ['requestPerMonth'],
    enabled: options.perMonth ?? false,
    queryFn: async () => {
      const response = await fetchApi<IReport[]>({
        url: `reports/inventory/requests_per_month/${year}`,
        method: 'GET',
      })
      return response
    },
  })

  const getAllInventories = useQuery({
    queryKey: ['inventories'],
    enabled: options.allInventories ?? false,
    queryFn: async () => {
      const response = await fetchApi<InventoriesTypes[]>({
        url: 'inventories',
        method: 'GET',
      })
      return response
    },
  })

  return {
    inventoryReport,
    getRequestPerMonth,
    getAllInventories,
    getInventoryCategories,
  }
}

export default useInventory
