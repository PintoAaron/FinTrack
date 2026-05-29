declare module 'next-auth' {
  interface User {
    accessToken: string
    refreshToken: string
    user: IUser
    permissions: IPermissions[]
    accessExpiry: string
    refreshExpiry: string
  }

  interface Account {}

  interface Session {
    accessToken: string
    refreshToken: string
    user: IUser
    permissions: IPermissions[]
    accessExpiry: string
    refreshExpiry: string
    error?: string
  }

  interface JWT {
    accessToken: string
    refreshToken: string
    accessExpiry: string
    refreshExpiry: string
    user: IUser
    permissions: IPermissions[]
    error?: string
  }
}

import { JWT } from 'next-auth/jwt'
import { IUser, IPermissions, ITenant } from '@/@types/auth.types'

declare module 'next-auth/jwt' {
  interface CustomToken extends JWT {
    user?: IUser
    accessToken?: string
    refreshToken?: string
    permissions?: IPermissions[]
    accessExpiry?: string
    refreshExpiry?: string
    error?: string
  }
}

export type RequestMethods = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
export type RequestParams = Record<string, unknown>
export type RequestHeaders = Record<string, unknown>
export type RequestBody = Record<string, unknown>
