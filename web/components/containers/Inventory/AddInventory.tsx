'use client'
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import useInventory from '@/hooks/useInventory'
import useSupplier from '@/hooks/useSupplier'
import useStorage from '@/hooks/useStorage'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormFieldTemplateContext } from '@/components/shared/FormTemplateContext'
import { Form } from '@/components/ui/form'
import Image from 'next/image'
import { Input } from '@/components/ui/input'
import {
  BasicInfoSectionFields,
  LocationSectionFields,
} from '@/utils/constants/@inventory.data'
import { refinedInventorySchema } from '@/validation/inventory.schema'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { fetchApiWithFormData } from '@/utils/lib/fetch-client'
import { InventoryData, NewInventoryType } from '@/@types/inventory.types'
import { resolveImageSrc } from '@/utils/util'

const AddInventory = ({
  formType = 'Add',
  formData,
}: {
  formType?: 'Edit' | 'Add'
  formData?: InventoryData
}) => {
  console.log('🚀 ~ formData:', formData)
  const [imagesFromBackend, setImagesFromBackend] = useState<
    { id: number; image_url: string }[]
  >([])
  const [images, setImages] = useState<File[]>([])
  const { getInventoryCategories } = useInventory({
    year: 2024,
    options: { inventoryCategories: true },
  })
  const { getAllSuppliers } = useSupplier()
  const { getLocations } = useStorage()
  const queryClient = getQueryClient()
  const router = useRouter()

  useEffect(() => {
    if (formData?.images) {
      setImagesFromBackend(formData?.images)
    }
  }, [formData])

  const mutation = useMutation({
    mutationKey: [
      `${formType === 'Edit' ? 'update-inventory' : 'addInventory'}`,
    ],
    mutationFn: async (data: NewInventoryType) => {
      const dataWithIntValues = {
        ...data,
        inventory_cat_id: parseInt(data.inventory_cat_id),
        supplier_id: parseInt(data.supplier_id),
        cost_price: parseFloat(data.cost_price),
        location_id: parseInt(data.location_id),
      }
      try {
        const formDataToSend = new FormData()

        for (const key in dataWithIntValues) {
          if (Array.isArray((dataWithIntValues as any)[key])) {
            continue
          }
          formDataToSend.append(key, (dataWithIntValues as any)[key])
        }

        formType === 'Edit' &&
          formDataToSend.append(
            'image_urls',
            JSON.stringify(
              imagesFromBackend.map((images) => {
                return images.id
              })
            )
          )

        images.forEach((image) => {
          formDataToSend.append('images', image)
        })

        const url =
          formType === 'Edit' ? `inventories/${formData?.id}` : 'inventories'
        const method = formType === 'Edit' ? 'PUT' : 'POST'

        const promiseFunc = fetchApiWithFormData({
          url: url,
          method: method,
          body: formDataToSend,
        })
        toast.promise(promiseFunc, {
          success: `${formType === 'Edit' ? 'Inventory updated' : 'Inventory added'} successfully`,
          loading: `${formType}ing inventory...`,
          error: `Failed to ${formType} Inventory`,
        })
        const res = await promiseFunc
        return res
      } catch (error: any) {
        toast.error(error.message || 'Failed to add inventory')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['inventories'] })
    },
    onSuccess: () => {
      router.refresh()
      router.push('/inventory')
    },
  })

  const handleSubmit = async (data: NewInventoryType) => {
    mutation.mutate(data)
  }

  const form = useForm<z.infer<typeof refinedInventorySchema>>({
    mode: 'onChange',
    resolver: zodResolver(refinedInventorySchema),
    defaultValues: {
      dimensions: formData?.dimensions ?? undefined,
      inventory_name: formData?.inventory_name ?? '',
      part_number: formData?.part_number ?? '',
      cost_price:
        formType === 'Edit' ? String(formData?.cost_price) : undefined,
      description: formData?.description ?? '',
      unit: formData?.unit ?? 'Joints',
      min_level: formData?.min_level ?? 0,
      max_level: formData?.max_level ?? 0,
      dimension_unit: formData?.dimensions_unit ?? 'cm',
      weight: String(
        formData?.weight !== undefined ? Number(formData.weight) : 0.0
      ),
      weight_unit: formData?.weight_unit ?? 'kg',
      cost_currency: 'GHC',
      brand: formData?.brand ?? '',
      location_id:
        formType === 'Edit' ? String(formData?.location?.id) : undefined,
      quantity: formData?.quantity ?? 0,
      inventory_cat_id:
        formType === 'Edit'
          ? String(formData?.inventory_category.id)
          : undefined,
      supplier_id:
        formType === 'Edit' ? String(formData?.supplier.id) : undefined,
      // images: formData?.images ?? []  // @ts-expect-error type compatibility issue
    },
  })

  const basicInfo = BasicInfoSectionFields({
    inventoryCategories: getInventoryCategories.data ?? [],
    suppliers: getAllSuppliers.data ?? [],
  })

  const purchaseInfo = LocationSectionFields({
    storage: getLocations.data ?? [],
  })

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
  }
  const removeImageFromBackendArray = (imgId: number) => {
    setImagesFromBackend(
      imagesFromBackend.filter((value) => value.id !== imgId)
    )
  }

  return (
    <div className="p-4">
      <Form {...form}>
        <form name="form" onSubmit={form.handleSubmit(handleSubmit)}>
          <div>
            <FormFieldTemplateContext
              name="basic-details"
              title={
                <div className="text-textc py-2 mb-6">
                  <h1 className="text-xl">BASIC DETAILS</h1>
                  <hr />
                </div>
              }
              form={form as any}
              fieldClassName="grid grid-cols-2"
              fields={basicInfo}
            />

            <FormFieldTemplateContext
              name="location-and-reorder"
              title={
                <div className="text-textc py-2 mb-6 mt-10">
                  <h1 className="text-xl">LOCATION AND REORDER</h1>
                  <hr />
                </div>
              }
              form={form as any}
              fieldClassName="grid grid-cols-2"
              fields={purchaseInfo}
            />

            <div className="flex flex-col mt-10 w-full lg:w-4/5">
              <div className="text-textc py-2 mb-6">
                <h1 className="text-xl">INVENTORY IMAGES (MAX. 4)</h1>
                <hr />
              </div>
              <div className="border border-dashed border-gray-300 rounded-md p-4">
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    if (files.length + images.length <= 4) {
                      setImages((prevImages) => [...prevImages, ...files])
                    } else {
                      alert('You can only upload a maximum of 4 images.')
                    }
                  }}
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
                        className="relative border border-gray-300 p-2 rounded-md"
                        style={{ width: '200px', height: '200px' }}
                      >
                        <Image
                          src={URL.createObjectURL(image)}
                          alt={`Inventory ${index + 1}`}
                          width={200}
                          height={200}
                          className="w-full h-full object-cover"
                        />
                        <button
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
              <Link href="/inventory">
                <Button className="text-black bg-secondary shadow-custom">
                  Back
                </Button>
              </Link>

              <Button type="submit" disabled={mutation.isPending}>
                {formType === 'Edit' ? 'Update Inventories' : 'Add Inventory'}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  )
}

export default AddInventory
