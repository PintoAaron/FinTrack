'use client'
import React from 'react'
import PurchaseOrderTable from './purchase-order-table'

const PoCompositionPage = () => {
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
            onClick={() => handleFilterChange('OPEN')}
            className={`mr-2 py-2 px-5 text-sm border rounded-full ${
              statusFilter === 'OPEN'
                ? 'bg-primary text-white'
                : 'bg-white text-black border border-primary'
            }`}
          >
            Open
          </button>
          <button
            onClick={() => handleFilterChange('CLOSED')}
            className={`mr-2 py-2 px-5 text-sm border rounded-full ${
              statusFilter === 'CLOSED'
                ? 'bg-danger text-white'
                : 'bg-white text-black border border-primary'
            }`}
          >
            Closed
          </button>
        </div>
        {/* <AddUserAccount /> */}
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <PurchaseOrderTable statusFilter={statusFilter} />
      </div>
    </div>
  )
}

export default PoCompositionPage
