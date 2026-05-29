import { UseFormReturn } from 'react-hook-form'
import { FormDescription, FormField, FormLabel, FormMessage } from '../ui/form'
import { FormWithDataProps } from '@/@types/components.types'
import { InnerField } from './FormTemplate'
import { ZodSchema } from 'zod'
import { cn } from '@/utils/util'

export const FormFieldTemplateContext = <TSchema extends ZodSchema>({
  className,
  fields,
  title,
  fieldClassName,
  form,
}: Omit<FormWithDataProps<TSchema>, 'schema' | 'defaultValues' | 'onSubmit'> & {
  form: UseFormReturn<TSchema, undefined>
}): JSX.Element => {
  return (
    <div className={className}>
      {title}
      <div className={cn('flex flex-col gap-5', fieldClassName)}>
        {fields.map((formField) => {
          return (
            <FormField<TSchema>
              key={formField.name.toString()}
              control={form.control}
              name={formField.name}
              render={({ field }) => (
                <div>
                  {formField.label && (
                    <FormLabel className="block mb-3">
                      {formField.label}
                    </FormLabel>
                  )}
                  <InnerField props={formField} field={field} form={form} />
                  <FormMessage className="mt-1" />
                  {formField.description && (
                    <FormDescription className="mt-2">
                      {formField.description}
                    </FormDescription>
                  )}
                </div>
              )}
            />
          )
        })}
      </div>
    </div>
  )
}
