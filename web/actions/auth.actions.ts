'use server'

import {
  LoginSchema,
  SignCredentials,
  SignInResponse,
} from '@/@types/auth.types'
import { AuthError } from 'next-auth'
import { z } from 'zod'
import { DEFAULT_LOGIN_REDIRECT } from '@/routes'
import { signIn, signOut } from '@/auth'
import { getBaseUrl } from '@/utils/util'
import { revalidatePath } from 'next/cache'

const API_BASE_URL = getBaseUrl()

export const signInAction = async ({
  email,
  password,
}: SignCredentials): Promise<SignInResponse | null> => {
  try {
    const res = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data: SignInResponse = await res.json()

    if (!res.ok) {
      throw new Error('Login failed')
    }

    // await fetch(`${API_BASE_URL}/api/set-tokens`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     access_token: data.access_token,
    //     refresh_token: data.refresh_token,
    //     access_expiry_time: new Date(data.access_expiry_time).toISOString(),
    //     refresh_expiry_time: new Date(data.refresh_expiry_time).toISOString(),
    //   }),
    // })

    return data
  } catch (error) {
    console.error('Sign-in error:', error)
    return null
  }
}

export const login = async (
  values: z.infer<typeof LoginSchema>,
  callbackUrl?: string | null
) => {
  const validatedFields = LoginSchema.safeParse(values)

  if (!validatedFields.success) {
    return { error: 'Invalid fields' }
  }

  const { email, password } = validatedFields.data

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: callbackUrl || DEFAULT_LOGIN_REDIRECT,
    })
    revalidatePath('/')
    return { success: 'Logged in successfully!' }
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return { error: 'Please refresh and try again!' }
        case 'AccessDenied':
          return { error: 'Invalid credentials!' }
        default:
          return { error: 'Something went wrong!' }
      }
    }
    throw error
  }
}

export const logout = async () => {
  await signOut({
    redirectTo: '/auth/login',
  })
}
