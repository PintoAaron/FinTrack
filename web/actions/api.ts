'use server'

import { RequestMethods } from '@/@types/next-auth'
import { auth } from '@/auth'
import { getBaseUrl } from '@/utils/util'

const API_BASE_URL = getBaseUrl()

/**
 *
 * @param param0  url: string;
 * @param param1  body?: BodyInit;
 * @param param2  method?: RequestMethods;
 * @param param3  revalidateTag?: string;
 * @param param4  contentType?: string;
 * @returns  Promise<T>
 *
 * @description  This function is used to make API calls to the ERP backend. It takes in the URL, body, method, revalidateTag, and contentType as parameters and returns a promise of type T.
 */

export const fetchApi = async <T>({
  url,
  body,
  method = 'POST',
  revalidateTag,
  contentType = 'application/json',
  noCache,
}: {
  url: string
  body?: BodyInit
  method?: RequestMethods
  revalidateTag?: string
  contentType?: string
  noCache?: boolean
}): Promise<T> => {
  const session = await auth()

  try {
    const res = await fetch(`${API_BASE_URL}/${url}`, {
      method,
      headers: {
        Authorization: `Bearer ${session?.accessToken}`,
        'Content-Type': contentType,
      },
      body:
        method === 'POST' || method === 'PUT' || method === 'PATCH'
          ? (body ?? undefined)
          : undefined,
      next: revalidateTag
        ? {
            tags: [revalidateTag],
          }
        : undefined,
      cache: noCache ? 'no-cache' : 'default',
    })

    if (!res.ok) {
      let errorMessage = 'An error occurred'
      let errorData

      try {
        errorData = await res.json()
        console.log('🚀 ~ errorData~try:', errorData.detail)
        errorMessage = errorData.detail || errorMessage
      } catch {
        errorData = await res.text()
        console.log('🚀 ~ errorData~catch:', errorData)
        errorMessage = errorData || errorMessage
      }
      console.log('🚀 ~ url:', url)
      throw new Error(errorMessage)
    }

    return await res.json()
  } catch (error) {
    console.log('🚀 ~ catch-- url:', url)
    if (error instanceof Error) {
      console.log('🚀 ~ error:', error.message)
      throw error
    }
    throw new Error('An unexpected error occurred')
  }
}

// Server-side function to get auth token
export async function getAuthToken() {
  const session = await auth()
  return session?.accessToken
}

export const fetchApiWithFormData = async <T>({
  url,
  body,
  method = 'POST',
  revalidateTag,
}: {
  url: string
  body?: FormData
  method?: RequestMethods
  revalidateTag?: string
}): Promise<T> => {
  const session = await auth()

  try {
    const res = await fetch(`${API_BASE_URL}/${url}`, {
      method,
      headers: {
        Authorization: `Bearer ${session?.accessToken}`,
      },
      body: body ?? undefined,
      next: revalidateTag
        ? {
            tags: [revalidateTag],
          }
        : undefined,
    })

    if (!res.ok) {
      let errorMessage = 'An error occurred'
      let errorData

      try {
        const responseText = await res.text()
        errorData = JSON.parse(responseText)
        console.log('🚀 ~ errorData~try:', errorData.detail)
        errorMessage = errorData.detail || errorMessage
      } catch (err) {
        console.log('🚀 ~ errorData~catch:', err)
        errorMessage = 'An error occurred while processing the request'
      }

      console.log('🚀 ~ url:', url)
      throw new Error(errorMessage)
    }

    try {
      return (await res.json()) as T
    } catch {
      return (await res.text()) as unknown as T
    }
  } catch (error) {
    console.log('🚀 ~ catch-- url:', url)
    if (error instanceof Error) {
      console.log('🚀 ~ error:', error.message)
      throw error
    }
    throw new Error('An unexpected error occurred')
  }
}
