import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { LOCALSTORAGE } from './constants/constants'
import { IPermissions } from '@/@types/auth.types'
import { Action, Field } from '@/@types/general.types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const saveToLocalStorage = <T>({
  state,
  key,
}: {
  key: string
  state: T
}) => {
  try {
    const serializedState = JSON.stringify(state)
    localStorage.setItem(key, serializedState)
  } catch (e) {
    console.log(e)
  }
}

export const loadFromLocalStorage = (key: string) => {
  try {
    const serializedState = localStorage.getItem(key)
    if (serializedState === null) return false
    return JSON.parse(serializedState)
  } catch (e) {
    console.log(e)
    return undefined
  }
}

export const getEnv = (key: string) => {
  return process.env[key]
}

export const getToken = () => {
  const token = loadFromLocalStorage(LOCALSTORAGE.USER)?.token
  return token
}

export const isTokenExpired = (timeToCompare: number) => {
  const currentDate = new Date().getTime()
  const currentTimeStamp = Math.floor(currentDate / 1000)
  return currentTimeStamp > timeToCompare
}

export const capitalizeString = (str: string | undefined) => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export const checkPermission = (
  permissions: IPermissions[],
  field: Field,
  action: Action
): boolean => {
  const permission = permissions.find((p) => p.field === field)

  if (!permission) {
    return false
  }

  return permission[action]
}

export const returnPermissionObj = (
  permissions: IPermissions[],
  field: Field
): IPermissions => {
  return permissions.find((p) => p.field === field) ?? ({} as IPermissions)
}

export function getBaseUrl() {
  if (typeof window === 'undefined' && process.env.API_INTERNAL_URL) {
    return process.env.API_INTERNAL_URL
  }

  const env = process.env.NODE_ENV

  if (env === 'development') {
    return process.env.NEXT_PUBLIC_TEST_API_URL
  } else if (env === 'production') {
    return (
      process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_API_URL_UAT
    )
  }
  return ''
}

export function resolveImageSrc(src: string | null | undefined) {
  if (!src) return ''

  if (
    /^(https?:)?\/\//.test(src) ||
    src.startsWith('data:') ||
    src.startsWith('blob:')
  ) {
    return src
  }

  const baseUrl = getBaseUrl()

  if (!baseUrl) {
    return src.startsWith('/') ? src : `/${src}`
  }

  return new URL(src.startsWith('/') ? src : `/${src}`, baseUrl).toString()
}

export const debounce = (func: Function, delay: number) => {
  let timer: NodeJS.Timeout
  return (...args: any[]) => {
    clearTimeout(timer)
    timer = setTimeout(() => func(...args), delay)
  }
}

export const handleSearchInputChange = debounce(
  async <T extends { label: string }>(
    keyword: string,
    items: T[],
    updateItems: (filteredItems: T[]) => void,
    setIsSearching: (isSearching: boolean) => void
  ) => {
    try {
      setIsSearching(true)

      // Filter logic
      const filteredItems = items.filter((item) =>
        item.label.toLowerCase().includes(keyword.toLowerCase())
      )

      updateItems(filteredItems)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setIsSearching(false)
    }
  },
  300
)
