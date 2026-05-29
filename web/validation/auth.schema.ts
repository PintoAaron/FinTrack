import { z } from 'zod'

const passwordValidation = z
  .string({
    required_error: 'Password is required',
  })
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[0-9]/, 'Password must include at least one number')
  .regex(/[@$!%*?&]/, 'Password must include at least one special character')

export const loginSchema = z.object({
  email: z
    .string({
      required_error: 'Email is required',
    })
    .email(),
  password: z.string({
    required_error: 'Password is required',
  }),
  remember: z.boolean(),
})

export const forgotPasswordSchema = z.object({
  email: z
    .string({
      required_error: 'Email is required',
    })
    .email(),
})

// export const resetPasswordSchema = z
//   .object({
//     password: z
//       .string({
//         required_error: 'New password is required',
//       })
//       .min(6, 'New password is required'),
//     confirm: z
//       .string({
//         required_error: 'Confirm password is required',
//       })
//       .min(6, 'Confirm password is required'),
//   })
//   .refine((data) => data.password === data.confirm, {
//     message: 'Passwords do not match',
//     path: ['confirm'],
//   })

export const resetPasswordSchema = z
  .object({
    password: passwordValidation,
    confirm: z
      .string({
        required_error: 'Confirm password is required',
      })
      .min(8, 'Password must be at least 8 characters'),
  })
  .refine((data) => data.password === data.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  })

// export const changePasswordSchema = z
//   .object({
//     old_password: z
//       .string({
//         required_error: 'Old password is required',
//       })
//       .min(6, 'Old password is required'),
//     new_password: z
//       .string({
//         required_error: 'New password is required',
//       })
//       .min(6, 'Password must be at least 6 characters'),
//     confirm_password: z
//       .string({
//         required_error: 'Confirm password is required',
//       })
//       .min(6),
//   })
//   .refine((data) => data.new_password === data.confirm_password, {
//     message: 'Passwords do not match',
//     path: ['confirm_password'],
//   })

export const changePasswordSchema = z
  .object({
    old_password: z
      .string({
        required_error: 'Old password is required',
      })
      .min(6, 'Old password is required'),
    new_password: passwordValidation,
    confirm_password: z
      .string({
        required_error: 'Confirm password is required',
      })
      .min(8, 'Password must be at least 8 characters'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })
