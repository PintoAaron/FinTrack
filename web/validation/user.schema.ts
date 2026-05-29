import { z } from 'zod'

// Schema for creating a new user (password is required)
export const createUserSchema = z.object({
  user_name: z
    .string({
      required_error: 'Username is required',
    })
    .min(3, 'Username is required'),
  email: z
    .string({
      required_error: 'Email is required',
    })
    .email('Email field is required'),
  password: z.string({
    required_error: 'Password is required',
  }),
  role_id: z.string().min(1, 'Role is required'),
  department_id: z.string().min(1, 'Department is required'),
  status: z
    .string({
      required_error: 'Status is required',
    })
    .default('Active'),
})

// Schema for updating a user (password is optional)
export const updateUserSchema = createUserSchema
  .omit({ password: true })
  .extend({
    password: z.string().optional(),
  })
