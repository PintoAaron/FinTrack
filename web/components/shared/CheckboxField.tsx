import {
  CheckboxFieldProps,
  CheckboxGroupFieldProps,
} from '@/@types/components.types'
import { FieldValues } from 'react-hook-form'
import { FormControl, FormField, FormItem, FormLabel } from '../ui/form'
import { Checkbox } from '../ui/checkbox'

export const CheckboxField = <TSchema extends FieldValues>({
  field,
  checkboxLabel,
}: CheckboxFieldProps<TSchema>): JSX.Element => {
  return (
    <FormItem className="flex flex-row items-center space-x-3 space-y-0">
      <FormControl>
        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
      </FormControl>
      <FormLabel className="font-normal">{checkboxLabel}</FormLabel>
    </FormItem>
  )
}

export const CheckboxGroupField = <TSchema extends FieldValues>({
  options,
  form,
  name,
}: CheckboxGroupFieldProps<TSchema>): JSX.Element | null => {
  return (
    <>
      {options.map((item) => {
        return (
          <FormField
            key={item.id}
            control={form.control}
            name={name}
            render={({ field }) => {
              const fieldValuesArray = Array.isArray(field.value)
                ? (field.value as string[])
                : []

              return (
                <div
                  key={item.id}
                  className="flex flex-row items-center space-x-3"
                >
                  <FormControl>
                    <Checkbox
                      id={item.id}
                      checked={fieldValuesArray.includes(item.value)}
                      onCheckedChange={(checked) => {
                        const newValues = checked
                          ? [...fieldValuesArray, item.value]
                          : fieldValuesArray.filter(
                              (value) => value !== item.value
                            )

                        field.onChange(newValues)
                      }}
                    />
                  </FormControl>
                  <FormLabel className="text-sm font-normal py-1">
                    {item.label}
                  </FormLabel>
                </div>
              )
            }}
          />
        )
      })}
    </>
  )
}
