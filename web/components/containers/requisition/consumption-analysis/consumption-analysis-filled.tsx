import { ScrollText } from 'lucide-react'
import React from 'react'

const ConsumptionAnalysisFilled = () => {
  return (
    <div className="w-full flex flex-col items-center gap-y-7">
      <div className="w-full flex items-center justify-center">
        <ScrollText color="#8898AA" size={70} />
      </div>
      <p className="font-semibold text-3xl text-center">Consumption Analysis</p>
      <p className="text-xl text-center font-light">
        You are submitting a completed work with some unused resources. Please
        confirm if you want to return the unused resources
      </p>
    </div>
  )
}

export default ConsumptionAnalysisFilled
