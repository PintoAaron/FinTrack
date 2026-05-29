import { IDepartment } from '@/@types/general.types'
import { AddDepartmentType } from '@/@types/department.types'
import { fetchApi } from '@/actions/api'
import { useMutation, useQuery } from '@tanstack/react-query'
import { formatDate } from 'date-fns'
import { toast } from 'sonner'

const useDepartment = () => {
  const getDepartments = useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const response = await fetchApi<IDepartment[]>({
        url: 'departments',
        method: 'GET',
      })
      return response
    },
    select(data) {
      return data.map(({ id, dept_name, user_count, created_at }) => ({
        id,
        departmentCode: `S${(id + 1).toString().padStart(3, '0')}`,
        departmentName: dept_name,
        numberOfUsers: user_count,
        createdDate: formatDate(created_at, 'yyyy-MM-dd'),
      }))
    },
  })

  const getAllDepartments = useQuery({
    queryKey: ['allDepartments'],
    queryFn: async () => {
      const response = await fetchApi<IDepartment[]>({
        url: 'departments',
        method: 'GET',
      })
      return response
    },
  })

  const addDepartment = useMutation({
    mutationKey: ['addDepartment'],
    mutationFn: async (department: AddDepartmentType) => {
      const response = fetchApi<AddDepartmentType>({
        url: 'departments',
        method: 'POST',
        body: JSON.stringify(department),
      })

      toast.promise(response, {
        success: 'Department added successfully',
        loading: 'Adding department...',
        error: 'Failed to add department. Please try again.',
      })
      return response
    },
    onError: (error) => {
      let errorMessage = 'Oops!! This is on us; Hang tight☹️'

      if (error instanceof Error) {
        errorMessage = error.message
      }
      toast.error(errorMessage)
    },
  })

  return { getDepartments, addDepartment, getAllDepartments }
}

export default useDepartment
