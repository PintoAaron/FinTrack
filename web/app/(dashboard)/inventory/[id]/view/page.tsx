import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'
import { InventoryData } from '@/@types/inventory.types'
import { resolveImageSrc } from '@/utils/util'

const page = ({
  searchParams,
}: {
  params: { id: number }
  searchParams: { data: string }
}) => {
  const decodedData: InventoryData = JSON.parse(searchParams.data)

  return (
    <div>
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/inventory',
            label: 'Inventory',
          },
          {
            href: '#',
            label: `${decodedData.displayname}`,
          },
        ]}
      />

      <div className="mt-7">
        <h2 className="font-bold text-4xl">{decodedData.inventory_name}</h2>
        <div className="text-[#8898AA] py-2 mb-6">
          <h1 className="text-xl uppercase">BASIC DETAILS</h1>
          <hr />
        </div>
        <div className="grid grid-cols-2 w-[60%] gap-x-44 gap-y-5">
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Inventory name</p>
            <p className="font-semibold">{decodedData.inventory_name}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Unit</p>
            <p className="font-semibold">{decodedData.unit}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Inventory Category</p>
            <p className="font-semibold">
              {decodedData.inventory_category.inventory_category_name}
            </p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Dimension</p>
            <p className="font-semibold">{decodedData.dimensions}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Weight</p>
            <p className="font-semibold">{decodedData.weight}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Part Number</p>
            <p className="font-semibold">{decodedData.part_number}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Brand</p>
            <p className="font-semibold">{decodedData.brand}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Description</p>
            <p className="font-semibold">{decodedData.description}</p>
          </div>
        </div>

        <div className="text-[#8898AA] py-2 mb-6 mt-10">
          <h1 className="text-xl uppercase">
            LOCATION AND REORDER INFORMATION
          </h1>
          <hr />
        </div>
        <div className="grid grid-cols-2 w-[60%] gap-x-44 gap-y-5">
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Quantity In Stock</p>
            <p className="font-semibold">{decodedData.quantity}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Cost Price</p>
            <p className="font-semibold">{decodedData.cost_price}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Min Level</p>
            <p className="font-semibold">{decodedData.min_level}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Max Level</p>
            <p className="font-semibold">{decodedData.max_level}</p>
          </div>
        </div>
        <div className="text-[#8898AA] py-2 mb-6 mt-10">
          <h1 className="text-xl uppercase">INVENTORY IMAGES</h1>
          <hr />
        </div>
        <div className="grid grid-cols-2 w-1/3 sm:grid-cols-3 md:grid-cols-4 gap-10">
          {Array.isArray(decodedData.images) &&
          decodedData.images.length > 0 ? (
            decodedData.images.map((image) => (
              <Image
                key={image.id}
                src={resolveImageSrc(image.image_url)}
                alt={`Inventory Image ${image.id}`}
                layout="responsive"
                width={0}
                height={0}
              />
            ))
          ) : (
            <div className="flex items-center justify-center col-span-2 sm:col-span-3 md:col-span-4 h-40 border border-dashed border-gray-300 rounded-md">
              <p className="text-gray-500">
                No images available for this Inventory item.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-4 mt-16">
          <Link href="/inventory">
            <Button className="text-black bg-secondary shadow-custom">
              Back
            </Button>
          </Link>

          <Link
            href={{
              pathname: '/inventory/${rowData.id}/update',
              query: { data: JSON.stringify(decodedData) },
            }}
          >
            <Button>Edit Inventory</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default page
