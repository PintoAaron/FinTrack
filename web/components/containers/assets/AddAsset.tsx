'use client'
import React, { useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import useAssets from '@/hooks/useAssets'
import useSupplier from '@/hooks/useSupplier'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormFieldTemplateContext } from '@/components/shared/FormTemplateContext'
import { Form } from '@/components/ui/form'
import Image from 'next/image'
import { Input } from '@/components/ui/input'
import {
  BasicDetailsFormFields,
  PurchaseInfoSectionFields,
} from '@/utils/constants/@assets.data'
import { assetSchema } from '@/validation/assets.schema'
import { AddNewAssetFormType, AssetData } from '@/@types/asset.types'
import { useRouter } from 'next/navigation'
import { resolveImageSrc } from '@/utils/util'

const AddAsset = ({
  formType = 'Add',
  formData,
}: {
  formType?: 'Edit' | 'Add'
  formData?: AssetData
}) => {
  const {
    getAssetCategories,
    handleImageChange,
    removeImage,
    images,
    addOrEditAsset,
    removeImageFromBackendArray,
    imagesFromBackend,
    setImagesFromBackend,
  } = useAssets({
    year: 2024,
    options: { assetCategories: true },
  })
  const { getAllSuppliers } = useSupplier()
  const router = useRouter()

  useEffect(() => {
    if (formData?.images) {
      setImagesFromBackend(formData?.images)
    }
  }, [formData, setImagesFromBackend])

  const form = useForm<z.infer<typeof assetSchema>>({
    resolver: zodResolver(assetSchema),
    mode: 'onChange',
    defaultValues: {
      asset_name: formData?.asset_name ?? undefined,
      asset_cat_id:
        formType === 'Edit' ? String(formData?.asset_category?.id) : undefined,
      description: formData?.description ?? '',
      asset_user: formData?.asset_user ?? '',
      asset_id: formData?.asset_id ?? '',
      manufacturer: formData?.manufacturer ?? '',
      brand: formData?.brand ?? '',
      supplier_id:
        formType === 'Edit' ? String(formData?.supplier.id) : undefined,
      cost_currency: 'GHC',
      cost_price:
        formType === 'Edit' ? String(formData?.cost_price) : undefined,
      purchase_date: formData?.purchase_date ?? undefined,
    },
  })

  const handleSubmit = async (data: AddNewAssetFormType) => {
    addOrEditAsset.mutateAsync({ data, assetId: formData?.id, formType })
    router.push('/assets')
  }

  const basicDetailsSectionFields = BasicDetailsFormFields({
    assetCategories: getAssetCategories.data ?? [],
  })
  const purchaseInfoSectionFields = PurchaseInfoSectionFields({
    suppliers: getAllSuppliers.data ?? [],
  })

  return (
    <div className="p-4">
      <Form {...form}>
        <form name="form" onSubmit={form.handleSubmit(handleSubmit)}>
          <div>
            <FormFieldTemplateContext<typeof assetSchema>
              name="basic-details-form"
              title={
                <div className="text-[#8898AA] py-2 mb-6">
                  <h1 className="text-xl">BASIC DETAILS</h1>
                  <hr />
                </div>
              }
              form={form as any}
              fieldClassName="grid grid-cols-2"
              fields={basicDetailsSectionFields}
            />
            <FormFieldTemplateContext
              name="purchase-info-form"
              title={
                <div className="text-[#8898AA] py-2 mb-6">
                  <h1 className="text-xl">PURCHASE INFO</h1>
                  <hr />
                </div>
              }
              form={form as any}
              fieldClassName="grid grid-cols-2"
              fields={purchaseInfoSectionFields}
            />

            <div className="flex flex-col mt-10 w-full lg:w-4/5">
              <div className="text-textc py-2 mb-6">
                <h1 className="text-xl">ASSETS IMAGES (MAX. 4)</h1>
                <hr />
              </div>
              <div className="border border-dashed border-gray-300 rounded-md p-4">
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full"
                />
                {imagesFromBackend.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {imagesFromBackend.map((image) => (
                      <div
                        key={image.id}
                        className="relative border border-gray-300 p-2 rounded-md"
                        style={{ width: '200px', height: '200px' }}
                      >
                        <Image
                          src={resolveImageSrc(image.image_url)}
                          alt={`Inventory ${image.id}`}
                          width={200}
                          height={200}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => removeImageFromBackendArray(image.id)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 h-5 flex items-center justify-center w-5 z-20"
                          aria-label="Remove image"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {images.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {images.map((image, index) => (
                      <div
                        key={index}
                        className="relative border border-gray-300 rounded-md"
                        style={{ width: '200px', height: '200px' }}
                      >
                        <Image
                          src={URL.createObjectURL(image)}
                          alt={`Asset ${index + 1}`}
                          width={200}
                          height={200}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 h-5 flex items-center justify-center w-5"
                          aria-label="Remove image"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 mt-6">
              <Link href="/assets">
                <Button className="text-black bg-secondary shadow-custom">
                  Back
                </Button>
              </Link>

              <Button type="submit" disabled={addOrEditAsset.isPending}>
                {formType === 'Edit' ? 'Update Asset' : 'Add Asset'}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  )
}

export default AddAsset
