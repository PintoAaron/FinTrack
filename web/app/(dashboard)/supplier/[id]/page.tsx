import { SupplierData } from '@/@types/table.types'
import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const page = ({
  params,
  searchParams,
}: {
  params: { id: number }
  searchParams: { data: string }
}) => {
  const decodedData: SupplierData = JSON.parse(searchParams.data)

  return (
    <div>
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/supplier',
            label: 'Supplier',
          },
          {
            href: '#',
            label: `${params.id}`,
          },
        ]}
      />

      <div className="mt-7">
        <h2 className="font-bold text-4xl">Kowordatech Company</h2>
        <div className="text-[#8898AA] py-2 mb-6">
          <h1 className="text-xl uppercase">BASIC DETAILS</h1>
          <hr />
        </div>
        <div className="grid grid-cols-2 w-[60%] gap-x-44 gap-y-5">
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Company name</p>
            <p className="font-semibold">{decodedData.company_name}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Company number</p>
            <p className="font-semibold">{decodedData.company_number}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Company email</p>
            <p className="font-semibold">{decodedData.company_email}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Company website</p>
            <p className="font-semibold">
              {decodedData.company_website.length
                ? decodedData.company_website
                : 'N/A'}
            </p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Contact Person name</p>
            <p className="font-semibold">
              {decodedData.contact_person_name.length
                ? decodedData.contact_person_name
                : 'N/A'}
            </p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Contact Person number</p>
            <p className="font-semibold">
              {decodedData.contact_person_number.length
                ? decodedData.contact_person_number
                : 'N/A'}
            </p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Geographic scope</p>
            <p className="font-semibold">
              {decodedData.geographic_scope.length
                ? decodedData.geographic_scope
                : 'N/A'}
            </p>
          </div>
        </div>

        <div className="text-[#8898AA] py-2 mb-6 mt-10">
          <h1 className="text-xl uppercase">PAYMENT DETAILS</h1>
          <hr />
        </div>
        <div className="grid grid-cols-2 w-[60%] gap-x-44 gap-y-5">
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Bank Name</p>
            <p className="font-semibold">
              {decodedData.bank_name.length ? decodedData.bank_name : 'N/A'}
            </p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Bank Account Number</p>
            <p className="font-semibold">
              {decodedData.bank_account_number.length
                ? decodedData.bank_account_number
                : 'N/A'}
            </p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Bank Account Name</p>
            <p className="font-semibold">
              {decodedData.bank_account_name.length
                ? decodedData.bank_account_name
                : 'N/A'}
            </p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Payment Type</p>
            <p className="font-semibold">
              {decodedData.payment_type.length
                ? decodedData.payment_type
                : 'N/A'}
            </p>
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-4 mt-16">
          <Link href="/supplier">
            <Button className="text-black bg-secondary shadow-custom">
              Back
            </Button>
          </Link>

          <Link
            href={{
              pathname: '/supplier/update',
              query: { data: JSON.stringify(decodedData) },
            }}
          >
            <Button>Edit Supplier</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default page
