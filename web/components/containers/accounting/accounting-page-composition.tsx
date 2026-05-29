'use client'
import React from 'react'
import PayableCards from './payable/payableCards'
import PayableTable from './payable/payableTable'
import ReceivableCards from './receivable/receivableCards'
import ReceivableTable from './receivable/receivableTable'

const AccountPage = () => {
  return (
    <div className="flex gap-4 flex-col">
      <h1 className="px-4 text-textc">Account Payable</h1>
      <div className="bg-gray-100 py-6 flex flex-col gap-4">
        <PayableCards />
        <div>
          <PayableTable filter="ALL" isMainPage={true} />
        </div>
      </div>

      <h1 className="px-4 text-textc">Account Receivable</h1>
      <div className="bg-gray-100 py-6 flex flex-col gap-4">
        <ReceivableCards />
        <div>
          <ReceivableTable filter="ALL" isMainPage={true} />
        </div>
      </div>
    </div>
  )
}

export default AccountPage
