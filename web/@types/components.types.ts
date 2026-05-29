import {
  ControllerRenderProps,
  FieldValues,
  Path,
  SubmitHandler,
  UseFormReturn,
} from 'react-hook-form'
import { z, ZodSchema } from 'zod'

export enum FieldViews {
  text = 'text',
  textNumber = 'textNumber',
  textarea = 'textarea',
  switcher = 'switcher',
  radioGroup = 'radioGroup',
  select = 'select',
  combobox = 'combobox',
  checkboxGroup = 'checkboxGroup',
  checkbox = 'checkbox',
  simpleDate = 'simpleDate',
  password = 'password',
  currencyInput = 'currencyInput',
}

export interface Option {
  id: string
  label: string
  value: string
}

export interface FieldProps<TSchema> {
  name: Path<TSchema>
  view: FieldViews
  label?: string
  description?: string
}

export interface TextAreaFieldType<TSchema> extends FieldProps<TSchema> {
  attributes?: React.InputHTMLAttributes<HTMLTextAreaElement>
  view: FieldViews.textarea
}

export interface TextFieldType<TSchema> extends FieldProps<TSchema> {
  attributes?: React.InputHTMLAttributes<HTMLInputElement>
  view: FieldViews.text
}

export interface TextNumberFieldType<TSchema> extends FieldProps<TSchema> {
  attributes?: React.InputHTMLAttributes<HTMLInputElement>
  view: FieldViews.textNumber
}

export interface PasswordFieldType<TSchema> extends FieldProps<TSchema> {
  attributes?: React.InputHTMLAttributes<HTMLInputElement>
  view: FieldViews.password
}

export interface SwitcherFieldType<TSchema> extends FieldProps<TSchema> {
  view: FieldViews.switcher
}

export interface CurrencyInputFieldType<TSchema> extends FieldProps<TSchema> {
  view: FieldViews.currencyInput
}

export interface CheckboxFieldType<TSchema> extends FieldProps<TSchema> {
  checkboxLabel?: string
  view: FieldViews.checkbox
}

export interface CheckboxGroupFieldType<TSchema> extends FieldProps<TSchema> {
  options: Option[]
  view: FieldViews.checkboxGroup
}

export interface RadioGroupFieldType<TSchema> extends FieldProps<TSchema> {
  options: Option[]
  view: FieldViews.radioGroup
}

export interface SelectFieldType<TSchema> extends FieldProps<TSchema> {
  attributes?: React.InputHTMLAttributes<HTMLSelectElement>
  options: Option[]
  view: FieldViews.select
  searchable?: boolean
  isSearching?: boolean
  onChange?: (value: any) => void
  onSearchInputChange?: (value: any, update: (items: Option[]) => void) => void
  inputScale?: InputScale
}

export interface ComboboxFieldType<TSchema> extends FieldProps<TSchema> {
  selectPlaceholder?: string
  emptyPlaceholder?: string
  searchPlaceholder?: string
  options: Option[]
  view: FieldViews.combobox
}

export interface SimpleDateFieldType<TSchema> extends FieldProps<TSchema> {
  datePlaceholder?: string
  view: FieldViews.simpleDate
}

export interface CurrencyInputFieldType<TSchema> extends FieldProps<TSchema> {
  view: FieldViews.currencyInput
}

export type AnyFieldType<TSchema> =
  | TextAreaFieldType<TSchema>
  | TextNumberFieldType<TSchema>
  | TextFieldType<TSchema>
  | SwitcherFieldType<TSchema>
  | CheckboxFieldType<TSchema>
  | CheckboxGroupFieldType<TSchema>
  | RadioGroupFieldType<TSchema>
  | SelectFieldType<TSchema>
  | ComboboxFieldType<TSchema>
  | SimpleDateFieldType<TSchema>
  | PasswordFieldType<TSchema>

export interface SimpleDateFieldProps<TSchema extends FieldValues>
  extends Pick<SimpleDateFieldType<TSchema>, 'datePlaceholder'> {
  field: ControllerRenderProps<TSchema>
  label?: string
  showDaysAfterToday?: boolean
}

type InputScale = 'xs' | 'sm' | 'lg' | 'xl'
export interface SelectFieldProps<TSchema extends FieldValues>
  extends Pick<SelectFieldType<TSchema>, 'attributes' | 'options'> {
  field: ControllerRenderProps<TSchema>
  searchable?: boolean
  isSearching?: boolean
  onChange?: (value: any) => void
  onSearchInputChange?: (value: any, update: (items: Option[]) => void) => void
  inputScale?: InputScale
}

export interface RadioGroupFieldProps<TSchema extends FieldValues>
  extends Pick<RadioGroupFieldType<TSchema>, 'options'> {
  field: ControllerRenderProps<TSchema>
}

export interface ComboboxFieldProps<TSchema extends FieldValues>
  extends Pick<
    ComboboxFieldType<TSchema>,
    | 'emptyPlaceholder'
    | 'searchPlaceholder'
    | 'selectPlaceholder'
    | 'name'
    | 'options'
  > {
  form: UseFormReturn<TSchema>
  field: ControllerRenderProps<TSchema>
}

export interface CheckboxGroupFieldProps<TSchema extends FieldValues>
  extends Pick<CheckboxGroupFieldType<TSchema>, 'name' | 'options'> {
  form: UseFormReturn<TSchema>
}

export interface CurrencyInputFieldProps<TSchema extends FieldValues>
  extends Pick<CurrencyInputFieldType<TSchema>, 'name'> {
  field: ControllerRenderProps<TSchema>
}

export interface CheckboxFieldProps<TSchema extends FieldValues>
  extends Pick<CheckboxFieldType<TSchema>, 'checkboxLabel'> {
  field: ControllerRenderProps<TSchema>
}

export interface FormWithDataProps<TSchema extends ZodSchema> {
  className?: string
  name: string
  title: React.ReactNode
  fields: AnyFieldType<z.infer<TSchema>>[]
  schema: TSchema
  defaultValues: z.infer<TSchema>
  onSubmit: SubmitHandler<z.infer<TSchema>>
  submitBtnText?: string
  isLoading?: boolean
  fieldClassName?: string
  customBtn?: React.ReactNode
  resetFormAfterSubmit?: boolean
  onReset?: () => void
  mode?: 'onBlur' | 'onChange' | 'onSubmit' | 'onTouched' | 'all' | undefined
}

export interface InnerFieldProps<TSchema extends ZodSchema> {
  field: ControllerRenderProps<TSchema>
  form: UseFormReturn<TSchema>
  props: AnyFieldType<TSchema>
}
