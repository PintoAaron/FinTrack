'use client'
import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import {
  DialogContentProps,
  DialogDescription,
  DialogTrigger,
} from '@radix-ui/react-dialog'
import { useRouter } from 'next/navigation'
import { cn } from '@/utils/util'

interface AwtsydeModalProps extends DialogContentProps {
  onOpenChange?: () => void
  routeBackOnClose?: boolean
  dialogFooter?: React.ReactNode
  defaultOpen?: boolean
  open?: boolean
  trigger?: React.ReactNode
  description?: string
}

const Modal = ({
  className,
  dialogFooter,
  routeBackOnClose,
  children,
  description,
  title,
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  'aria-describedby': ariaDescribedby,
}: AwtsydeModalProps) => {
  const router = useRouter()

  const handleRouteBack = () => {
    if (routeBackOnClose) {
      router.back()
    }
  }
  return (
    <Dialog
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange ?? handleRouteBack}
    >
      {trigger && <DialogTrigger>{trigger}</DialogTrigger>}
      <DialogContent
        aria-describedby={ariaDescribedby}
        className={cn('bg-white', className)}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        <DialogFooter>{dialogFooter}</DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default Modal
