import NextAuth, { Session } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { signInAction } from './actions/auth.actions'
import { IRefreshTokens, SignCredentials } from '@/@types/auth.types'
import { CustomToken } from 'next-auth/jwt'
import { getBaseUrl } from './utils/util'

const API_BASE_URL = getBaseUrl()

export async function refreshAccessToken(refreshToken: string) {
  const response = await fetch(`${API_BASE_URL}/token/refresh`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      refresh_token: refreshToken,
    }),
  })

  const refreshedTokens: IRefreshTokens = await response.json()

  if (!response.ok) {
    console.log('Refresh failed:', refreshedTokens)
    throw refreshedTokens
  }

  return refreshedTokens
}

export const options = {
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
        try {
          if (!credentials?.email || !credentials?.password) return null

          const signInResponse = await signInAction({
            email: credentials.email as string,
            password: credentials.password as string,
          } as SignCredentials)

          if (!signInResponse) return null

          return {
            id: signInResponse.user.id.toString(),
            email: signInResponse.user.email,
            name: signInResponse.user.user_name,
            accessToken: signInResponse.access_token,
            refreshToken: signInResponse.refresh_token,
            user: signInResponse.user,
            permissions: signInResponse.permissions,
            accessExpiry: signInResponse.access_expiry_time,
            refreshExpiry: signInResponse.refresh_expiry_time,
          }
        } catch (error) {
          console.error('Error in authorize:', error)
          return null
        }
      },
    }),
  ],
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...options,
  trustHost: true,
  debug: process.env.NEXTAUTH_DEBUG === 'true',
  secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/login',
    newUser: '/settings/system-settings', // REVIEW Not sure, but I am pretty sure issue #320 stems from here. @Marcel
  },
  callbacks: {
    async signIn({ user }) {
      if (user.user) {
        return true
      }
      return false
    },
    async jwt({
      token,
      user,
      session,
      trigger,
    }: {
      token: CustomToken
      user?: any
      session?: Session
      trigger?: string
    }) {
      if (user) {
        token.user = user.user
        token.accessToken = user.accessToken
        token.permissions = user.permissions
        token.accessExpiry = user.accessExpiry
        token.refreshExpiry = user.refreshExpiry
        token.refreshToken = user.refreshToken
      }

      if (trigger === 'update' && session) {
        if (session.accessToken) token.accessToken = session.accessToken
        if (session.refreshToken) token.refreshToken = session.refreshToken
        if (session.accessExpiry) token.accessExpiry = session.accessExpiry
        if (session.refreshExpiry) token.refreshExpiry = session.refreshExpiry

        return token
      }

      return token
    },
    async session({
      session,
      token,
    }: {
      session: Session
      token: CustomToken
    }) {
      if (token.user && token.permissions) {
        session.accessToken = token.accessToken ?? ''
        session.user = token.user
        session.refreshToken = token.refreshToken ?? ''
        session.permissions = token.permissions
        session.error = token.error
        session.accessExpiry = token.accessExpiry ?? ''
        session.refreshExpiry = token.refreshExpiry ?? ''
        session.expires = new Date(Date.now() + 300000).toISOString()
      }
      return session
    },
  },
})
