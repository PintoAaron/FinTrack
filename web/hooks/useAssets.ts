import {
  AddNewAssetFormType,
  AssetCategoryType,
  AssetType,
  IAssetReport,
} from '@/@types/asset.types'
import { IReport } from '@/@types/general.types'
import { fetchApi, fetchApiWithFormData } from '@/utils/lib/fetch-client'
import { getQueryClient } from '@/utils/providers/QueryProvider'
import { validateMultipleImages } from '@/validation/assets.schema'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

const imageValidationOptions = {
  maxSizeInMB: 5,
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
}

const useAssets = ({
  year,
  options,
}: {
  year?: number
  options: {
    allAssets?: boolean
    assetReport?: boolean
    assetCategories?: boolean
    newAssets?: boolean
    assetId?: number
  }
}) => {
  const [imagesFromBackend, setImagesFromBackend] = useState<
    { id: number; image_url: string }[]
  >([])
  const [images, setImages] = useState<File[]>([])
  const queryClient = getQueryClient()
  const router = useRouter()

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])

    // check the number of images
    if (files.length + images.length > 4) {
      toast.error('You can only upload a maximum of 4 images.')
      return
    }

    // Validate all new images
    const validationErrors = await validateMultipleImages(
      files,
      imageValidationOptions
    )

    if (validationErrors.length > 0) {
      // Show errors for invalid images
      validationErrors.forEach((error) => {
        toast.error(`${error.file.name}: ${error.message}`)
      })

      // Filter out invalid images
      const validFiles = files.filter(
        (file) => !validationErrors.some((error) => error.file === file)
      )

      if (validFiles.length > 0) {
        setImages((prevImages) => [...prevImages, ...validFiles])
      }
    } else {
      // All images are valid
      setImages((prevImages) => [...prevImages, ...files])
    }

    // Clear the input
    e.target.value = ''
  }

  const removeImage = (index: number) => {
    setImages((prevImages) => prevImages.filter((_, i) => i !== index))
  }

  const removeImageFromBackendArray = (imgId: number) => {
    setImagesFromBackend(
      imagesFromBackend.filter((value) => value.id !== imgId)
    )
  }

  const getAssets = useQuery({
    queryKey: ['assets'],
    enabled: options.allAssets ?? false,
    queryFn: async () => {
      const response = await fetchApi<AssetType[]>({
        url: `assets`,
        method: 'GET',
      })
      return response
    },
  })

  const getAssetById = useQuery({
    queryKey: ['assets-by-id'],
    enabled: !!options.assetId,
    queryFn: async () => {
      const response = await fetchApi<AssetType>({
        url: `assets/${options.assetId}`,
        method: 'GET',
      })
      return response
    },
  })

  const assetReport = useQuery({
    queryKey: ['assetReport'],
    enabled: options.assetReport ?? false,
    queryFn: async () => {
      const response = await fetchApi<IAssetReport>({
        url: 'reports/asset',
        method: 'GET',
      })
      return response
    },
  })

  const getAssetCategories = useQuery({
    queryKey: ['assetCategories'],
    enabled: options.assetCategories,
    queryFn: async () => {
      const response = await fetchApi<AssetCategoryType[]>({
        url: 'asset_category',
        method: 'GET',
      })
      return response
    },
  })

  const getNewAssets = useQuery({
    queryKey: ['newAssets', year],
    enabled: options.newAssets ?? false,
    queryFn: async () => {
      const response = await fetchApi<IReport[]>({
        url: `reports/asset/total_assets_per_month/${Number(year)}`,
        method: 'GET',
      })
      return response
    },
  })

  const addOrEditAsset = useMutation({
    mutationFn: async ({
      data,
      formType,
      assetId,
    }: {
      data: AddNewAssetFormType
      formType: 'Edit' | 'Add'
      assetId: number | undefined
    }) => {
      const dataWithIntValues = {
        ...data,
        asset_cat_id: parseInt(data.asset_cat_id),
        supplier_id: parseInt(data.supplier_id),
        cost_price: parseFloat(data.cost_price),
      }
      try {
        const formDataToSend = new FormData()

        Object.entries(dataWithIntValues).forEach(([key, value]) => {
          if (value !== undefined && value !== null && !Array.isArray(value)) {
            formDataToSend.append(key, value.toString())
          }
        })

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
          formDataToSend.append(`images`, image)
        })

        for (const pair of formDataToSend.entries()) {
          console.log(`${pair[0]}: ${pair[1]}`)
        }
        // console.log("🚀 ~ formDataToSend:", formDataToSend)

        const url = formType === 'Edit' ? `assets/${assetId}` : 'assets'
        const method = formType === 'Edit' ? 'PUT' : 'POST'

        const promiseFunc = fetchApiWithFormData({
          url: url,
          method: method,
          body: formDataToSend,
        })

        toast.promise(promiseFunc, {
          success: `${formType === 'Edit' ? 'Asset updated' : 'Asset added'} successfully`,
          error: `Failed to ${formType} asset`,
          loading: `${formType.charAt(0).toUpperCase() + formType.slice(1)}ing asset...`,
        })

        const res = await promiseFunc
        return res
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        console.error('Upload error:', error)
        toast.error(error.message || 'Failed to add asset')
        throw error
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] })
    },
    onSuccess: () => {
      router.refresh()
      router.push('/assets')
    },
  })

  return {
    assetReport,
    getAssetCategories,
    getNewAssets,
    getAssets,
    removeImage,
    handleImageChange,
    images,
    addOrEditAsset,
    getAssetById,
    setImagesFromBackend,
    imagesFromBackend,
    removeImageFromBackendArray,
  }
}

export default useAssets
