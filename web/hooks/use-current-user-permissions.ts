import { useSession } from 'next-auth/react'

export const UseCurrentUserPermissions = () => {
  const session = useSession()

  return session.data?.permissions ?? []
}
