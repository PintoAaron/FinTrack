import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Button } from '../ui/button'
import { useSessionMonitory } from '@/hooks/useSessionMonitor'
import { Session } from 'next-auth'
import { logout } from '@/actions/auth.actions'

const SessionTimeout = ({ session }: { session: Session | null }) => {
  const { expiryWarning, extendSession, sessionExpired } = useSessionMonitory({
    session,
  })
  const [isExtending, setIsExtending] = useState(false)

  const handleExtendSession = async () => {
    setIsExtending(true)

    try {
      await extendSession()
    } catch (err) {
      console.error(err)
    } finally {
      setIsExtending(false)
    }
  }

  const handleLogout = () => {
    logout()
  }

  return (
    <Dialog open={expiryWarning || sessionExpired} onOpenChange={() => {}}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {sessionExpired ? 'Session Expired' : 'Session Expiring Soon'}
          </DialogTitle>
          <DialogDescription>
            {sessionExpired
              ? 'Your session has expired. You would have to log in again to continue your work.'
              : 'Your session is about to expire in less than 5 minutes. Would you like to continue?'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant={sessionExpired ? 'destructive' : 'default'}
            onClick={sessionExpired ? handleLogout : handleExtendSession}
            disabled={isExtending}
          >
            {sessionExpired ? 'Login again' : 'Stay Logged In'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default SessionTimeout
