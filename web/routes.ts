/**
 * The default redirect path after logging in
 * @type {string}
 */
export const DEFAULT_LOGIN_REDIRECT = '/assets'

/**
 * An array of routes that are used for authentication
 * These routes will redirect logged in users to /assets
 * @type {string[]}
 */
export const authRoutes = [
  '/auth/login',
  '/auth/change-password',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/error',
]

/**
 * An array of routes that are accessible to the public
 * These routes do not require authentication
 * @type {string[]}
 */
export const publicRoutes = ['/', '/auth/forgot-password']
