'use client'
import React from 'react'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '../ui/breadcrumb'
import { Slash } from 'lucide-react'

const BreadcrumbTemplate = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<'nav'> & {
    separator?: React.ReactNode
    links: { href: string; label: string }[]
  }
>(({ separator = <Slash />, links, ...props }, ref) => {
  return (
    <Breadcrumb separator={separator} ref={ref} {...props}>
      <BreadcrumbList>
        {links.map(({ href, label }, index) => {
          return (
            <BreadcrumbItem key={index}>
              <BreadcrumbLink href={href}>{label}</BreadcrumbLink>
              <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>
            </BreadcrumbItem>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
})

BreadcrumbTemplate.displayName = 'BreadcrumbTemplate'
export default BreadcrumbTemplate
