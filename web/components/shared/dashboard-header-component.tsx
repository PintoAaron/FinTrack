'use client'
import React from 'react'
import BreadcrumbTemplate from './BreadcrumbTemplate'

const DashboardHeaderComponent = ({
  buttons,
  links,
}: {
  buttons?: React.ReactNode
  links: { href: string; label: string }[]
}) => {
  return (
    <div className="flex items-center justify-between">
      <BreadcrumbTemplate links={links} />
      <div className="flex items-center gap-4">{buttons}</div>
    </div>
  )
}

export default DashboardHeaderComponent
