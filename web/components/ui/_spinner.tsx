import { cn } from '@/utils/util'
import { VariantProps, cva } from 'class-variance-authority'
import React from 'react'

const spinnerVariants = cva('spinner block border-solid border-[3px]', {
  variants: {
    size: {
      default: 'h-5 w-5',
      sm: 'h-2 w-2 ',
      md: 'h-4 w-4',
      lg: 'h-10 w-10',
      xl: 'h-16 w-16',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

export interface SpinnerProps
  extends React.HtmlHTMLAttributes<HTMLDivElement>,
    VariantProps<typeof spinnerVariants> {
  length?: number
}

const Spinner = React.forwardRef<HTMLDivElement, SpinnerProps>(
  ({ className, size }, ref) => {
    return (
      <span
        className={cn('', spinnerVariants({ size, className }))}
        ref={ref}
      ></span>
    )
  }
)

Spinner.displayName = 'Spinner'

export { Spinner, spinnerVariants }
