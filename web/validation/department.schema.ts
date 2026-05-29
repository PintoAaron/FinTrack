import { z } from 'zod'

export const addDepartmentSchema = z.object({
  dept_name: z.string({
    required_error: 'Department name is required',
  }),
})
