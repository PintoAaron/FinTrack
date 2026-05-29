import { addDepartmentSchema } from '@/validation/department.schema'
import { z } from 'zod'

export type AddDepartmentType = z.infer<typeof addDepartmentSchema>
