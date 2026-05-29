'use client'
import { cn } from '@/utils/util'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

const ButtonLink = ({
  href,
  relative,
  children,
  className,
  onClick,
  ...props
}: {
  className?: string
  href: string
  relative?: boolean
  onClick?: () => void
  children?: React.ReactNode
  replace?: boolean
}) => {
  const currentPath = usePathname()
  const url = relative ? `${currentPath}/${href}` : href
  return (
    <Link
      {...props}
      onClick={onClick}
      href={url}
      className={cn(
        'bg-primary text-secondary hover:bg-primary/90 px-3 py-2 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        className
      )}
    >
      {children}
    </Link>
  )
}

export default ButtonLink
