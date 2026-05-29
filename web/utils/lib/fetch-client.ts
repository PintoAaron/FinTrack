import { RequestMethods } from '@/@types/next-auth'
import { getBaseUrl } from '../util'
import { getAuthToken } from '@/actions/api'

const API_BASE_URL = getBaseUrl()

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
  requireAuth?: boolean
}): Promise<T> => {
  try {
    // Get token from server action
    const token = await getAuthToken()

    const res = await fetch(`${API_BASE_URL}/${url}`, {
      method,
      headers: {
        'Content-Type': contentType,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
      cache: noCache ? 'no-store' : 'default',
    })

    const data = await res.json()

    if (!res.ok) {
      throw {
        message: data.detail || 'An error occurred',
        status: res.status,
        data,
      }
    }

    return data as T
  } catch (error) {
    if (error && typeof error === 'object' && 'message' in error) {
      throw error
    }
    throw { message: 'An unexpected error occurred', status: 500 }
  }
}
export const fetchApiWithFormData = async <T>({
  url,
  body,
  method = 'POST',
  revalidateTag,
  noCache,
}: {
  url: string
  body?: FormData
  method?: RequestMethods
  revalidateTag?: string
  contentType?: string
  noCache?: boolean
  requireAuth?: boolean
}): Promise<T> => {
  try {
    // Get token from server action
    const token = await getAuthToken()

    const res = await fetch(`${API_BASE_URL}/${url}`, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
      cache: noCache ? 'no-store' : 'default',
    })

    const data = await res.json()

    if (!res.ok) {
      throw {
        message: data.detail || 'An error occurred',
        status: res.status,
        data,
      }
    }

    return data as T
  } catch (error) {
    if (error && typeof error === 'object' && 'message' in error) {
      throw error
    }
    throw { message: 'An unexpected error occurred', status: 500 }
  }
}
