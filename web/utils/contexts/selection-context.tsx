'use client'
import React, { createContext, useContext, useState } from 'react'

interface SelectionContextType<T> {
  selectedRows: T[]
  setSelectedRows: (rows: T[]) => void
  hasSelectedRows: boolean
  clearSelection: () => void
}

const SelectionContext = createContext<SelectionContextType<any> | undefined>(
  undefined
)

export function SelectionProvider<T>({
  children,
}: {
  children: React.ReactNode
}) {
  const [selectedRows, setSelectedRows] = useState<T[]>([])

  const clearSelection = () => setSelectedRows([])

  return (
    <SelectionContext.Provider
      value={{
        selectedRows,
        setSelectedRows,
        hasSelectedRows: selectedRows.length > 0,
        clearSelection,
      }}
    >
      {children}
    </SelectionContext.Provider>
  )
}

export function useSelection<T>() {
  const context = useContext(SelectionContext)
  if (!context) {
    throw new Error('useSelection must be used within a SelectionProvider')
  }
  return context as SelectionContextType<T>
}
