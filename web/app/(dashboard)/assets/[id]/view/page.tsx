import DashboardHeaderComponent from '@/components/shared/dashboard-header-component'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'
import { AssetData } from '@/@types/asset.types'
import { resolveImageSrc } from '@/utils/util'

const page = ({
  searchParams,
}: {
  params: { id: number }
  searchParams: { data: string }
}) => {
  const decodedData: AssetData = JSON.parse(searchParams.data)
  console.log('🚀 ~ decodedData:', decodedData)

  return (
    <div>
      <DashboardHeaderComponent
        links={[
          {
            href: '/dashboard',
            label: 'Dashboard',
          },
          {
            href: '/assets',
            label: 'Assets',
          },
          {
            href: '#',
            label: `${decodedData.displayname}`,
          },
        ]}
      />
      <div className="mt-7">
        <h2 className="font-bold text-4xl">{decodedData.asset_name}</h2>
        <div className="text-[#8898AA] py-2 mb-6">
          <h1 className="text-xl uppercase">BASIC DETAILS</h1>
          <hr />
        </div>
        <div className="grid grid-cols-2 w-[60%] gap-x-44 gap-y-5">
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Asset Name</p>
            <p className="font-semibold">{decodedData.asset_name}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Brand</p>
            <p className="font-semibold">{decodedData.brand}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Asset Category</p>
            <p className="font-semibold">
              {decodedData.asset_category.asset_category_name}
            </p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Asset User</p>
            <p className="font-semibold">{decodedData.asset_user}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Manufacturer</p>
            <p className="font-semibold">{decodedData.manufacturer}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Asset ID</p>
            <p className="font-semibold">{decodedData.asset_id}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Asset Description</p>
            <p className="font-semibold">{decodedData.description}</p>
          </div>
        </div>

        <div className="text-[#8898AA] py-2 mb-6 mt-10">
          <h1 className="text-xl uppercase">PURCHASE INFORMATION</h1>
          <hr />
        </div>
        <div className="grid grid-cols-2 w-[60%] gap-x-44 gap-y-5">
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Cost Price</p>
            <p className="font-semibold">{decodedData.cost_price}</p>
          </div>
          <div className="grid grid-cols-2 items-start">
            <p className="font-semibold opacity-70">Purchase Date</p>
            <p className="font-semibold">{decodedData.purchase_date}</p>
          </div>
        </div>
        <div className="text-[#8898AA] py-2 mb-6 mt-10">
          <h1 className="text-xl uppercase">ASSET IMAGES</h1>
          <hr />
        </div>
        <div className="grid grid-cols-2 w-[70%] sm:grid-cols-3 md:grid-cols-4 gap-2">
          {Array.isArray(decodedData.images) &&
          decodedData.images.length > 0 ? (
            decodedData.images.map((image) => (
              <div
                key={image.id}
                className="relative border border-gray-300 p-2 rounded-md"
                style={{ width: '200px', height: '200px' }}
              >
                <Image
                  key={image.id}
                  src={resolveImageSrc(image.image_url)}
                  alt={`Asset Image ${image.id}`}
                  className="object-cover w-full h-full"
                  width={200}
                  height={200}
                />
              </div>
            ))
          ) : (
            <div className="flex items-center justify-center col-span-2 sm:col-span-3 md:col-span-4 h-40 border border-dashed border-gray-300 rounded-md">
              <p className="text-gray-500">
                No images available for this Asset item.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-4 mt-16">
          <Link href="/assets">
            <Button className="text-black bg-secondary shadow-custom">
              Back
            </Button>
          </Link>

          <Link
            href={{
              pathname: '/assets/${rowData.id}/update',
              query: { data: JSON.stringify(decodedData) },
            }}
          >
            <Button>Edit Asset</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default page
