import React, { createContext, useState } from 'react'

interface IRequisitionContext {
  isConsumptionAnalysis: boolean
  toggleConsumptionAnalysis: () => void
}

const RequisitionContext = createContext<IRequisitionContext | undefined>(
  undefined
)

interface RequisitionContextProviderProps {
  children: React.ReactNode
}

export const RequisitionContextProvider: React.FC<
  RequisitionContextProviderProps
> = ({ children }) => {
  const [isConsumptionAnalysis, setConsumptionAnalysisExistence] =
    useState(false)

  const toggleConsumptionAnalysis = () => {
    setConsumptionAnalysisExistence(true)
  }
  return (
    <RequisitionContext.Provider
      value={{ isConsumptionAnalysis, toggleConsumptionAnalysis }}
    >
      {children}
    </RequisitionContext.Provider>
  )
}

const useRequistionContext = () => {
  return <div></div>
}

export default useRequistionContext
