import { FieldValues } from 'react-hook-form'
import { RadioGroup, RadioGroupItem } from '../ui/radio-group'
import { FormLabel } from '../ui/form'
import { RadioGroupFieldProps } from '@/@types/components.types'

export const RadioGroupField = <TSchema extends FieldValues>({
  options,
  field,
}: RadioGroupFieldProps<TSchema>): JSX.Element | null => {
  return (
    <RadioGroup onValueChange={field.onChange} defaultValue={field.value}>
      {options.map(({ id, label, value }) => {
        if (!value) return null
        return (
          <div key={id} className="flex items-center space-x-3 space-y-0">
            <RadioGroupItem value={String(value)} id={id} />
            <FormLabel htmlFor={id}> {label} </FormLabel>
          </div>
        )
      })}
    </RadioGroup>
  )
}
