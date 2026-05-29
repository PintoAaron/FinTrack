import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from '@/validation/auth.schema'
import { z } from 'zod'

export type LoginformSchema = z.infer<typeof loginSchema>
export type ForgotFormSchema = z.infer<typeof forgotPasswordSchema>
export type ResetFormSchema = z.infer<typeof resetPasswordSchema>
export type ChangeFormSchema = z.infer<typeof changePasswordSchema>

export type SignCredentials = {
  email: string
  password: string
}

export const LoginSchema = z.object({
  email: z.string().email({
    message: 'Email is required',
  }),
  password: z.string().min(1, {
    message: 'Password is required',
  }),
  code: z.optional(z.string()),
})

export type SignInResponse = {
  access_token: string
  refresh_token: string
  user: IUser
  permissions: IPermissions[]
  refresh_expiry_time: string
  access_expiry_time: string
}

export interface RolePlay {
  id: number
  role_name: string
  user_count: number
  system_settings: boolean
  global_settings: boolean
  manage_accounts: boolean
  backup_information: boolean
  approvals: boolean
  release: boolean
  created_at: string
}

export interface Department {
  id: number
  dept_name: string
  user_count: number
  created_at: string
}

export interface IUser {
  id: number
  user_name: string
  email: string
  created_at: string
  is_verified: boolean
  role_play: RolePlay
  tenant: ITenant
  dept: Department
  status: string
}

export interface IPermissions {
  role_id: number
  field: string
  read: boolean
  write: boolean
  update: boolean
  delete: boolean
}

export interface IRefreshTokens {
  access_token: string
  refresh_token: string
  access_expiry_time: string
  refresh_expiry_time: string
  error?: string
}

export interface ITenant {
  id: number
  name: string
  logo_url: string
}
