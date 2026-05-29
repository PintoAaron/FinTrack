'use client'
import React from 'react'
import AddStorage from './AddStorage'
import StorageTable from './StorageTable'
import useStorage from '@/hooks/useStorage'

const Storage = () => {
  const { getLocations } = useStorage()
  return (
    <div className="bg-white p-1">
      <div className="flex justify-end items-center mb-9">
        <AddStorage />
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <StorageTable
          isLoading={getLocations.isLoading}
          data={getLocations.data}
        />
      </div>
    </div>
  )
}

export default Storage
