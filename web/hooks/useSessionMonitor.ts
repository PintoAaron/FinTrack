import { useSession as useNextAuthSession, getSession } from 'next-auth/react'
import { useCallback, useEffect, useState, useRef } from 'react'
import { refreshAccessToken } from '@/auth'
import { Session } from 'next-auth'

export function useSessionMonitory({ session }: { session: Session | null }) {
  const { status, update } = useNextAuthSession()
  const [expiryWarning, setExpiryWarning] = useState(false)
  const [sessionExpired, setSessionExpired] = useState(false)
  const [localAccessExpiry, setLocalAccessExpiry] = useState<string | null>(
    null
  )

  const refreshInProgress = useRef(false)
  // Track when the last refresh occurred
  const lastRefreshTime = useRef(0)
  // Track if user activity has been detected since last refresh
  const activityDetectedSinceRefresh = useRef(false)
  // Track if listeners have been set up
  const listenersSetUp = useRef(false)
  // Minimum time between refreshes (minutes in milliseconds)
  const MIN_REFRESH_INTERVAL = 15 * 60 * 1000
  // Time before expiry when we should refresh (in minutes)
  const REFRESH_BEFORE_EXPIRY_MINUTES = 10
  // Time left to prompt user that session is expiring (in minutes)
  const TIME_TO_PROMPT_USER = 5

  const refreshSessionData = useCallback(async () => {
    const freshSession = await getSession()
    return freshSession
  }, [])

  useEffect(() => {
    if (session?.accessExpiry) {
      setLocalAccessExpiry(session.accessExpiry)
    }
  }, [session?.accessExpiry])

  // Function to handle session extension. This should be used when you to manually request for a token from the backend
  const extendSession = async (force = false) => {
    if (!session?.refreshToken) {
      return
    }

    if (refreshInProgress.current) {
      return
    }

    const now = Date.now()

    if (!force && now - lastRefreshTime.current < MIN_REFRESH_INTERVAL) {
      return
    }

    try {
      refreshInProgress.current = true
      const response = await refreshAccessToken(session?.refreshToken ?? '')

      setLocalAccessExpiry(response.access_expiry_time)
      setExpiryWarning(false)
      await update({
        ...session,
        accessToken: response.access_token,
        refreshToken: response.refresh_token,
        accessExpiry: response.access_expiry_time,
        refreshExpiry: response.refresh_expiry_time,
      })

      await refreshSessionData()

      lastRefreshTime.current = Date.now()
      activityDetectedSinceRefresh.current = false

      return response
    } catch (error) {
      throw error
    } finally {
      refreshInProgress.current = false
    }
  }

  const handleUserActivity = useCallback(() => {
    activityDetectedSinceRefresh.current = true
  }, [])

  useEffect(() => {
    if (!session?.accessToken || listenersSetUp.current) return

    const onActivity = () => handleUserActivity()

    document.addEventListener('mousedown', onActivity)
    document.addEventListener('keydown', onActivity)
    document.addEventListener('touchstart', onActivity)

    listenersSetUp.current = true

    return () => {
      document.removeEventListener('mousedown', onActivity)
      document.removeEventListener('keydown', onActivity)
      document.removeEventListener('touchstart', onActivity)
      listenersSetUp.current = false
    }
  }, [session, handleUserActivity])

  useEffect(() => {
    if (!localAccessExpiry) return

    const checkExpiryAndActivity = () => {
      const currentTime = new Date()
      const expiryTime = new Date(localAccessExpiry)

      const timeDiffMinutes =
        (expiryTime.getTime() - currentTime.getTime()) / (1000 * 60)

      if (timeDiffMinutes <= TIME_TO_PROMPT_USER && timeDiffMinutes > 0) {
        setExpiryWarning(true)
        setSessionExpired(false)
      } else {
        setExpiryWarning(false)
        setSessionExpired(false)
      }

      if (timeDiffMinutes <= 0) {
        setSessionExpired(true)
        return
      }

      if (
        activityDetectedSinceRefresh.current &&
        timeDiffMinutes <= REFRESH_BEFORE_EXPIRY_MINUTES &&
        Date.now() - lastRefreshTime.current >= MIN_REFRESH_INTERVAL
      ) {
        extendSession().catch((error) =>
          console.error('Error extending session:', error)
        )
      }
    }

    checkExpiryAndActivity()

    const intervalId = setInterval(checkExpiryAndActivity, 60000)

    return () => clearInterval(intervalId)
  }, [localAccessExpiry])

  return {
    session,
    status,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
    expiryWarning,
    sessionExpired,
    extendSession: () => extendSession(true),
    refreshSessionData,
  }
}
