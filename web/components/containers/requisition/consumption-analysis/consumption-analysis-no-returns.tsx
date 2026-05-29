import { ScrollText } from 'lucide-react'
import React from 'react'

const ConsumptionAnalysisNoReturns = () => {
  return (
    <div className="w-full flex flex-col items-center gap-y-7">
      <div className="w-full flex items-center justify-center">
        <ScrollText color="#8898AA" size={70} />
      </div>
      <p className="font-semibold text-3xl text-center">Complete Work</p>
      <p className="text-xl text-center font-light">
        This request has no returns. Are you sure you want to complete this
        request?
      </p>
      <code className="text-destructive">This action cannot be undone.</code>
    </div>
  )
}

export default ConsumptionAnalysisNoReturns
