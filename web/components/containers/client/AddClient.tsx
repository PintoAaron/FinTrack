import React from 'react'
import BreadcrumbTemplate from '@/components/shared/BreadcrumbTemplate'
import ClientForm from './ClientForm'

const AddClient = () => {
  return (
    <div>
      <div className="flex items-start text-primary">
        <BreadcrumbTemplate
          links={[
            {
              href: '',
              label: 'Dashboard',
            },
            {
              href: '/client',
              label: 'Client',
            },
            {
              href: '/client/new',
              label: 'Add Client',
            },
          ]}
        />
      </div>
      <ClientForm />
    </div>
  )
}

export default AddClient
