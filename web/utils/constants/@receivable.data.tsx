import {
  FieldViews,
  TextAreaFieldType,
  TextFieldType,
} from '@/@types/components.types'
import { AddNewReceivableInvoiceSchemaType } from '@/@types/general.types'

export const receivableNewInvoiceFormFields = () => {
  return [
    {
      name: 'name',
      view: FieldViews.textarea,
      attributes: {
        placeholder: 'Enter Item Name/Specification',
      },
    } as TextAreaFieldType<AddNewReceivableInvoiceSchemaType>,
    {
      name: 'quantity',
      view: FieldViews.text,
      attributes: {
        type: 'number',
        placeholder: 'Quantity',
        min: 1,
      },
    } as TextFieldType<AddNewReceivableInvoiceSchemaType>,
    {
      name: 'unit_price',
      view: FieldViews.text,
      attributes: {
        type: 'number',
        placeholder: 'Unit Price',
        min: 0,
        step: 'any',
      },
    } as TextFieldType<AddNewReceivableInvoiceSchemaType>,
  ]
}
