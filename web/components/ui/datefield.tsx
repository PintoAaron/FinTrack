import { FieldValues } from 'react-hook-form'
import { Button } from './button'
import { FormControl, FormItem, FormLabel } from './form'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { format } from 'date-fns'
import { CalendarDays } from 'lucide-react'
import { Calendar } from './calender'
import { cn } from '@/utils/util'
import { SimpleDateFieldProps } from '@/@types/components.types'

export const SimpleDateField = <TSchema extends FieldValues>({
  field,
  datePlaceholder,
  label,
  showDaysAfterToday = false,
}: SimpleDateFieldProps<TSchema>): JSX.Element => {
  return (
    <FormItem className="flex flex-col justify-end">
      <FormLabel>{label}</FormLabel>
      <Popover>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant="outline"
              className={cn(
                'w-full pl-3 text-left font-normal',
                !field.value && 'text-muted-foreground'
              )}
            >
              {field.value ? (
                format(field.value, 'PPP')
              ) : (
                <span>{datePlaceholder || 'Pick a date'} </span>
              )}
              <CalendarDays className="ml-auto h-4 w-4 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-white" align="start">
          <Calendar
            mode="single"
            selected={field.value}
            captionLayout="dropdown-buttons"
            onSelect={field.onChange}
            disabled={!showDaysAfterToday}
            fromYear={1960}
            toYear={2030}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </FormItem>
  )
}
