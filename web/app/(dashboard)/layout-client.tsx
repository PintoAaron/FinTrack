'use client'
import Sidebar from '@/components/Sidebar'
import { useAppContext } from '@/utils/contexts/appContext'
import { cn } from '@/utils/util'
import { ReactNode } from 'react'
import SessionTimeout from '@/components/shared/SessionTimeout'
import { Session } from 'next-auth'

export default function Template({
  children,
  navbarComponent,
  session,
}: {
  children: ReactNode
  navbarComponent: ReactNode
  session: Session | null
}) {
  const { isSidebarOpen } = useAppContext()
  const userPermissions = session?.permissions
  const rolePermissions = session?.user?.role_play

  return (
    <>
      <Sidebar
        userPermissions={userPermissions ?? []}
        rolePermissions={rolePermissions!}
      />
      <div
        className={cn(
          `${isSidebarOpen ? 'ml-72' : 'ml-20'}`,
          'flex flex-col flex-grow min-w-[70%]'
        )}
      >
        {navbarComponent}
        <div className="p-10 flex-grow max-w-full">{children}</div>
      </div>
      <SessionTimeout session={session} />
    </>
  )
}
