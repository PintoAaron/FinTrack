import React from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import AcctGeneral from './general/acct-general'
import ReceivableSettings from './acc-receivable/receivable-settings'
import PayableSettings from './acc-payable/payable-settings'

const AccountSettings = () => {
  return (
    <div className="flex flex-col gap-4">
      <Tabs defaultValue={TABS.GENERAL}>
        <TabsList className="flex w-full justify-start gap-5">
          <TabsTrigger value={TABS.GENERAL}>General Settings</TabsTrigger>
          <TabsTrigger value={TABS.ACCOUNT_PAYABLE}>
            Account Payable
          </TabsTrigger>
          <TabsTrigger value={TABS.ACCOUNT_RECEIVABLE}>
            Account Receivable
          </TabsTrigger>
        </TabsList>

        <TabsContent className="mt-4" value={TABS.GENERAL}>
          <AcctGeneral />
        </TabsContent>

        <TabsContent className="mt-4" value={TABS.ACCOUNT_PAYABLE}>
          <PayableSettings />
        </TabsContent>

        <TabsContent className="mt-4" value={TABS.ACCOUNT_RECEIVABLE}>
          <ReceivableSettings />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AccountSettings

enum TABS {
  ACCOUNT_PAYABLE = 'payable_settings',
  ACCOUNT_RECEIVABLE = 'receivable_settings',
  GENERAL = 'general_settings',
}
