import React from 'react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip'

const TooltipTemplate = ({
  trigger,
  message,
  side = 'top',
}: {
  trigger: React.ReactNode
  message: string
  side?: 'top' | 'right' | 'bottom' | 'left'
}) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>{trigger}</TooltipTrigger>
        <TooltipContent side={side}>
          <div className="text-sm">{message}</div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export default TooltipTemplate
