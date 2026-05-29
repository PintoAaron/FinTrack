'use client'
import { IDepartment } from '@/@types/general.types'
import { fetchApi } from '@/actions/api'
import { useQuery } from '@tanstack/react-query'

const DepartmentsPage = () => {
  const { data } = useQuery({
    queryKey: ['departments'],
    queryFn: async () =>
      fetchApi<IDepartment[]>({
        url: 'departments',
        method: 'GET',
      }),
  })

  return (
    <div>
      <h1>Departments</h1>
      <ul>{data?.map((dep) => <li key={dep.id}>{dep.dept_name}</li>)}</ul>
    </div>
  )
}

export default DepartmentsPage
