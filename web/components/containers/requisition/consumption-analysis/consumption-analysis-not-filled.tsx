import { Button } from '@/components/ui/button'
import { ScrollText } from 'lucide-react'
import React from 'react'

const ConsumptionAnalysisNotFilled = () => {
  return (
    <div className="w-full flex flex-col items-center gap-y-7">
      <div className="w-full flex items-center justify-center">
        <ScrollText color="#8898AA" size={70} />
      </div>
      <p className="font-semibold text-3xl text-center">Consumption Analysis</p>
      <p className="text-xl text-center font-light">
        Sorry, all completed work should be submitted with a consumption sheet
      </p>
      <Button className="w-[60%]">Add Consumption Sheet</Button>
    </div>
  )
}

export default ConsumptionAnalysisNotFilled
