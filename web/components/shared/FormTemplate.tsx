'use client'
import {
  FieldViews,
  FormWithDataProps,
  InnerFieldProps,
} from '@/@types/components.types'
import { useForm } from 'react-hook-form'
import { ZodSchema } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Form,
  FormDescription,
  FormField,
  FormLabel,
  FormMessage,
} from '../ui/form'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import React from 'react'
import { SimpleDateField } from '../ui/datefield'
import { Switch } from '../ui/switch'
import { CheckboxField, CheckboxGroupField } from './CheckboxField'
import GenericButton from './ButtonTemplate'
import { RadioGroupField } from './RadioBtnTemplate'
import { SelectField } from './SelectFieldTemplate'
import { PasswordInput } from './PasswordInput'
import { cn } from '@/utils/util'

// export const FormFieldTemplate = <TSchema extends ZodSchema>({
//   className,
//   name,
//   schema,
//   fields,
//   defaultValues,
//   onSubmit,
//   submitBtnText = 'Submit',
//   title,
//   isLoading,
//   fieldClassName,
//   customBtn,
// }: FormWithDataProps<TSchema>): JSX.Element => {
//   const form = useForm<TSchema>({
//     resolver: zodResolver(schema),
//     defaultValues,
//   })

//   return (
//     <Form {...form}>
//       <form
//         name={name}
//         className={className}
//         onSubmit={(e) => void form.handleSubmit(onSubmit)(e)}
//       >
//         {title}
//         <div className={cn('flex flex-col gap-5', fieldClassName)}>
//           {fields.map((formField) => {
//             return (
//               <FormField<TSchema>
//                 key={formField.name.toString()}
//                 control={form.control}
//                 name={formField.name}
//                 render={({ field }) => (
//                   <div>
//                     {formField.label && (
//                       <FormLabel className="block mb-3">
//                         {formField.label}
//                       </FormLabel>
//                     )}
//                     <InnerField props={formField} field={field} form={form} />
//                     <FormMessage className="mt-1" />
//                     {formField.description && (
//                       <FormDescription className="mt-2">
//                         {formField.description}
//                       </FormDescription>
//                     )}
//                   </div>
//                 )}
//               />
//             )
//           })}
//         </div>

//         {customBtn ? (
//           customBtn
//         ) : (
//           <GenericButton
//             isLoading={isLoading}
//             className="mt-5 w-full"
//             type="submit"
//             disabled={isLoading}
//           >
//             {submitBtnText}
//           </GenericButton>
//         )}
//       </form>
//     </Form>
//   )
// }

export const FormFieldTemplate = <TSchema extends ZodSchema>({
  className,
  name,
  schema,
  fields,
  defaultValues,
  onSubmit,
  submitBtnText = 'Submit',
  title,
  isLoading,
  mode = 'onSubmit',
  fieldClassName,
  customBtn,
  resetFormAfterSubmit = false,
  onReset,
}: FormWithDataProps<TSchema>): JSX.Element => {
  const form = useForm<TSchema>({
    mode,
    resolver: zodResolver(schema),
    defaultValues,
  })

  const handleReset = () => {
    form.reset(defaultValues)
    if (onReset) {
      onReset()
    }
  }

  return (
    <Form {...form}>
      <form
        name={name}
        className={className}
        onSubmit={(e) => {
          form.handleSubmit((data) => {
            onSubmit(data)
            if (resetFormAfterSubmit) {
              form.reset(defaultValues)
            }
          })(e)
        }}
        onReset={handleReset}
      >
        {title}
        <div className={cn('flex flex-col gap-5', fieldClassName)}>
          {fields.map((formField) => (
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
          ))}
        </div>

        {customBtn ? (
          React.cloneElement(customBtn as React.ReactElement, {
            onReset: () => form.reset(defaultValues),
          })
        ) : (
          <GenericButton
            isLoading={isLoading}
            className="mt-5 w-full"
            type="submit"
            disabled={isLoading}
          >
            {submitBtnText}
          </GenericButton>
        )}
      </form>
    </Form>
  )
}

export const InnerField = <TSchema extends ZodSchema>({
  field,
  form,
  props,
}: InnerFieldProps<TSchema>): JSX.Element | null => {
  if (props.view === FieldViews.text) {
    return <Input {...props.attributes} {...field} />
  }

  if (props.view === FieldViews.textNumber) {
    return (
      <Input
        onKeyPress={(e) => {
          if (!/[0-9]/.test(e.key)) {
            e.preventDefault()
          }
        }}
        {...props.attributes}
        pattern="[0-9]*"
        inputMode="numeric"
        {...field}
      />
    )
  }

  if (props.view === FieldViews.textarea) {
    return <Textarea {...props.attributes} {...field} />
  }

  if (props.view === FieldViews.radioGroup) {
    const { options } = props
    return <RadioGroupField {...{ field, options }} />
  }

  if (props.view === FieldViews.switcher) {
    return (
      <Switch
        className="mt-0"
        checked={field.value}
        onCheckedChange={field.onChange}
        {...field}
      />
    )
  }

  if (props.view === FieldViews.select) {
    const {
      options,
      attributes,
      searchable,
      isSearching,
      onSearchInputChange,
    } = props
    return (
      <SelectField
        {...{
          field,
          options,
          attributes,
          searchable,
          isSearching,
          onSearchInputChange,
        }}
      />
    )
  }

  if (props.view === FieldViews.checkboxGroup) {
    const { options, name } = props
    return <CheckboxGroupField {...{ form, name, options }} />
  }

  if (props.view === FieldViews.checkbox) {
    const { checkboxLabel } = props
    return <CheckboxField {...{ field, checkboxLabel }} />
  }

  if (props.view === FieldViews.simpleDate) {
    const { datePlaceholder } = props
    return <SimpleDateField {...{ field, datePlaceholder }} />
  }

  if (props.view === FieldViews.password) {
    return <PasswordInput {...props.attributes} {...field} />
  }

  return null
}
