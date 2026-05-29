'use client'
import React from 'react'
import UserTable from './UserTable'
import AddUserAccount from './add-user-account'

const Accounts = () => {
  const [statusFilter, setStatusFilter] = React.useState('ALL')
  const handleFilterChange = (status: string) => {
    setStatusFilter(status)
  }
  return (
    <div className="bg-white p-1">
      <div className="flex items-center justify-between mb-9">
        <div>
          <button
            onClick={() => handleFilterChange('ALL')}
            className={`mr-2 py-2 px-5 text-sm border rounded-full ${
              statusFilter === 'ALL'
                ? 'bg-primary text-white'
                : 'bg-white text-black border border-primary'
            }`}
          >
            All
          </button>
          <button
            onClick={() => handleFilterChange('ACTIVE')}
            className={`mr-2 py-2 px-5 text-sm border rounded-full ${
              statusFilter === 'ACTIVE'
                ? 'bg-primary text-white'
                : 'bg-white text-black border border-primary'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => handleFilterChange('INACTIVE')}
            className={`mr-2 py-2 px-5 text-sm border rounded-full ${
              statusFilter === 'INACTIVE'
                ? 'bg-danger text-white'
                : 'bg-white text-black border border-primary'
            }`}
          >
            Inactive
          </button>
        </div>
        <AddUserAccount />
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <UserTable statusFilter={statusFilter} />
      </div>
    </div>
  )
}

export default Accounts
