import { z } from 'zod'

export const permissionSchema = z.object({
  field: z.string(),
  read: z.boolean().default(true),
  write: z.boolean().default(false),
  update: z.boolean().default(false),
  delete: z.boolean().default(false),
})

export const basicRoleSchema = z.object({
  role_name: z.string(),
})

export const settingsSchema = z.object({
  system_settings: z.boolean().default(true),
  global_settings: z.boolean().default(false),
  manage_accounts: z.boolean().default(false),
  backup_information: z.boolean().default(false),
  approvals: z.boolean().default(false),
  release: z.boolean().default(false),
  role_permissions: z.array(permissionSchema),
})

export const roleSchema = basicRoleSchema.merge(settingsSchema)
