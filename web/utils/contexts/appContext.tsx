'use client'
import React, { createContext, useContext } from 'react'

interface AppContextTypes {
  isSidebarOpen: boolean
  toggleSidebar: () => void
}

const AppContext = createContext<AppContextTypes | undefined>(undefined)

interface AppProviderProps {
  children: React.ReactNode
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(() => {
    if (typeof window !== 'undefined') {
      const savedState = localStorage.getItem('isSidebarOpen')
      return savedState === 'true'
    }
    return false
  })

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => {
      const newState = !prev
      localStorage.setItem('isSidebarOpen', String(newState))
      return newState
    })
  }

  return (
    <AppContext.Provider value={{ isSidebarOpen, toggleSidebar }}>
      {children}
    </AppContext.Provider>
  )
}

export const useAppContext = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider')
  }
  return context
}
