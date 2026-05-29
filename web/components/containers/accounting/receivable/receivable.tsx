'use client'
import React from 'react'
import ReceivableTable from './receivableTable'

const Receivable = () => {
  const [filter, setFilter] = React.useState('ALL')
  const handleFilterChange = (status: string) => {
    setFilter(status)
  }
  return (
    <div className="bg-white p-1">
      <div className="flex items-center justify-between mb-9">
        <div>
          <button
            onClick={() => handleFilterChange('ALL')}
            className={`mr-2 py-2 px-5 text-sm border rounded-full ${
              filter === 'ALL'
                ? 'bg-primary text-white'
                : 'bg-white text-black border border-primary'
            }`}
          >
            All
          </button>

          <button
            onClick={() => handleFilterChange('Paid')}
            className={`mr-2 py-2 px-5 text-sm border rounded-full ${
              filter === 'Paid'
                ? 'bg-primary text-white'
                : 'bg-white text-black border border-primary'
            }`}
          >
            Paid
          </button>

          <button
            onClick={() => handleFilterChange('Not Paid')}
            className={`mr-2 py-2 px-5 text-sm border rounded-full ${
              filter === 'Not Paid'
                ? 'bg-primary text-white'
                : 'bg-white text-black border border-primary'
            }`}
          >
            Not Paid
          </button>

          <button
            onClick={() => handleFilterChange('Partially Paid')}
            className={`mr-2 py-2 px-5 text-sm border rounded-full ${
              filter === 'Partially Paid'
                ? 'bg-primary text-white'
                : 'bg-white text-black border border-primary'
            }`}
          >
            Partial Payment
          </button>
        </div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <ReceivableTable filter={filter} isMainPage={false} />
      </div>
    </div>
  )
}

export default Receivable
