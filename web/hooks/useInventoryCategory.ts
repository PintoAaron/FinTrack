import { InventoryCategoryType } from '@/@types/inventory.types'
import { fetchApi } from '@/actions/api'
import { useQuery } from '@tanstack/react-query'
import { formatDate } from 'date-fns'

const useInventoryCategory = () => {
  const getInventoryCategories = useQuery({
    queryKey: ['inventoryCategories'],
    queryFn: async () => {
      const response = await fetchApi<InventoryCategoryType[]>({
        url: 'inventory_category',
        method: 'GET',
      })
      return response
    },
    select(data) {
      return data.map(
        ({ id, inventory_category_name, inventory_count, created_at }) => ({
          id,
          categoryCode: `S${(id + 1).toString().padStart(3, '0')}`,
          categoryName: inventory_category_name,
          numberOfCat: inventory_count,
          createdDate: formatDate(created_at, 'yyyy-MM-dd'),
        })
      )
    },
  })

  return { getInventoryCategories }
}

export default useInventoryCategory
