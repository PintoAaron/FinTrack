import { LoaderCircleIcon } from 'lucide-react'
import { Button, ButtonProps } from '../ui/button'
import React from 'react'

const GenericButton = React.forwardRef<
  HTMLButtonElement,
  Readonly<ButtonProps & { isLoading?: boolean }>
>(({ children, isLoading, ...props }, ref) => {
  return (
    <Button ref={ref} {...props}>
      {isLoading ? (
        <LoaderCircleIcon className="mr-2 h-5 w-5 animate-spin" />
      ) : (
        children
      )}
    </Button>
  )
})

GenericButton.displayName = 'GenericButton'
export default GenericButton
