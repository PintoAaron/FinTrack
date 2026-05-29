'use client'
import { Option, SelectFieldProps } from '@/@types/components.types'
import { FormControl } from '../ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { FieldValues } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { Search, SearchIcon } from 'lucide-react'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { ScrollArea } from '../ui/scroll-area'
import { Spinner } from '../ui/_spinner'
import { cn, handleSearchInputChange } from '@/utils/util'

export const SelectField = <TSchema extends FieldValues>({
  field,
  attributes,
  options,
  onChange,
  searchable = false,
  onSearchInputChange,
}: SelectFieldProps<TSchema>): JSX.Element | null => {
  const [list, setList] = useState(options)
  const [keyword, setKeyword] = useState<string>()

  useEffect(() => {
    if (options) {
      setList([...options])
    }
  }, [options, keyword])

  const [isSearching, setIsSearching] = useState(false)

  const onSearch = (keyword: string) => {
    handleSearchInputChange(
      keyword,
      options,
      (newItems: Option[]) => setList(newItems),
      setIsSearching
    )
  }

  return (
    <Select
      value={field.value || ''}
      onValueChange={(value, ...rest) => {
        field.onChange(value, ...rest)
        if (onChange) onChange(value)
      }}
      defaultValue={field.value}
    >
      <FormControl>
        <SelectTrigger aria-multiselectable>
          <SelectValue
            className="placeholder:text-gray-200"
            placeholder={attributes?.placeholder}
          />
        </SelectTrigger>
      </FormControl>
      <SelectContent>
        {searchable && (
          <div className="mb-1">
            <div className="relative min-w-[270px]">
              <div className="absolute top-[8px] left-0 ml-2">
                {isSearching ? (
                  <Spinner size={'md'} />
                ) : (
                  <Search className=" text-gray-500 h-4" />
                )}
              </div>
              <Input
                value={keyword}
                onChange={(e) => {
                  const value = e.target.value ?? ''
                  setKeyword(value)
                  onSearch(value)
                }}
                className="pl-9 pt-1 pr-3 h-8 placeholder:text-[13px]"
                placeholder={'Search...'}
              />
              <Button
                onClick={() => {
                  onSearchInputChange?.(keyword ?? '', (newItems: Option[]) => {
                    setList([...newItems])
                  })
                }}
                type="button"
                variant={'default'}
                size={'sm'}
                className="px-2 py-2 group gap-1 absolute right-1 top-1 h-6 rounded-full font-light"
              >
                <SearchIcon className="w-4 fill-none" />
                <span className="text-xs hidden group-hover:block animate-in slide-in-from-right-6">
                  Search
                </span>
              </Button>
            </div>
          </div>
        )}

        <ScrollArea className={cn('max-h-[30vh]  overflow-y-auto')}>
          {(list ?? [])?.length <= 0 ||
            (searchable && !isSearching && (
              <div className="p-2 text-gray-700">Search for item</div>
            ))}
          {(list ?? [])?.map(({ value, label }, idx) => (
            <SelectItem disabled={isSearching} key={idx} value={`${value}`}>
              {label}
            </SelectItem>
          ))}
        </ScrollArea>
      </SelectContent>
    </Select>
  )
}
