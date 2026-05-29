import Navbar from '@/components/Navbar'
import NavbarDisplayData from '@/components/shared/navbar-display-data'
import React, { ReactNode } from 'react'
import Template from './layout-client'
import { auth } from '@/auth'
import { RolePlay } from '@/@types/auth.types'
import { SelectionProvider } from '@/utils/contexts/selection-context'

interface DashboardLayoutProps {
  children: ReactNode
}

const DashboardLayout = async ({ children }: DashboardLayoutProps) => {
  const session = await auth()

  return (
    <div className="flex h-screen">
      <SelectionProvider>
        <Template
          session={session}
          navbarComponent={
            <Navbar>
              <NavbarDisplayData />
            </Navbar>
          }
        >
          {children}
        </Template>
      </SelectionProvider>
    </div>
  )
}

export default DashboardLayout
