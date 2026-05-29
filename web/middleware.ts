import { authRoutes, DEFAULT_LOGIN_REDIRECT, publicRoutes } from './routes'
import { auth } from './auth'

export default auth((req) => {
  const { nextUrl } = req
  const { pathname } = nextUrl

  // Avoid running auth middleware for Auth.js endpoints.
  if (pathname.startsWith('/api/auth')) {
    return
  }

  const isLoggedIn = !!req.auth

  const isPublicRoute = publicRoutes.includes(pathname)
  const isAuthRoute = authRoutes.includes(pathname)

  if (isAuthRoute) {
    if (isLoggedIn) {
      return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl))
    }
    return
  }

  if (!isLoggedIn && !isPublicRoute) {
    let callbackUrl = pathname
    if (nextUrl.search) {
      callbackUrl += nextUrl.search
    }

    const encodedCallbackUrl = encodeURIComponent(callbackUrl)

    return Response.redirect(
      new URL(`/auth/login?callbackUrl=${encodedCallbackUrl}`, nextUrl)
    )
  }

  if (pathname === '/') {
    return Response.redirect(new URL('/assets', nextUrl))
  }
})

// Optionally, don't invoke Middleware on some paths
export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
}
