import React from 'react'
import SupplierForm from './SupplierForm'
import BreadcrumbTemplate from '@/components/shared/BreadcrumbTemplate'

const AddSupplier = () => {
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
              href: '/supplier',
              label: 'Supplier',
            },
            {
              href: '/supplier/new',
              label: 'Add Supplier',
            },
          ]}
        />
      </div>
      <SupplierForm />
    </div>
  )
}

export default AddSupplier
