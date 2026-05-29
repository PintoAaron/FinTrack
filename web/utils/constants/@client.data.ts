import {
  FieldViews,
  RadioGroupFieldType,
  TextFieldType,
  TextNumberFieldType,
} from '@/@types/components.types'
import {
  ClientBasicDetailType,
  ClientPurchaseInfoType,
} from '@/@types/general.types'

export const basicDetailsSectionFields = [
  {
    name: 'company_name',
    label: 'Company name',
    view: FieldViews.text,
    attributes: {
      type: 'text',
      placeholder: 'Enter supplier name',
    },
  } as TextFieldType<ClientBasicDetailType>,
  {
    name: 'company_email',
    label: 'Company email',
    view: FieldViews.text,
    attributes: {
      type: 'email',
      placeholder: 'Enter supplier email',
    },
  } as TextFieldType<ClientBasicDetailType>,
  {
    name: 'company_number',
    label: 'Company number (Optional)',
    view: FieldViews.textNumber,
    attributes: {
      type: 'text',
      placeholder: "Enter supplier's number",
    },
  } as TextNumberFieldType<ClientBasicDetailType>,
  {
    name: 'company_website',
    label: 'Company website (Optional)',
    view: FieldViews.text,
    attributes: {
      type: 'text',
      placeholder: "Enter supplier's website",
    },
  } as TextFieldType<ClientBasicDetailType>,
  {
    name: 'contact_person_name',
    label: 'Contact person name',
    view: FieldViews.text,
    attributes: {
      type: 'text',
      placeholder: "Enter contact person's name",
    },
  } as TextFieldType<ClientBasicDetailType>,
  {
    name: 'contact_person_number',
    label: 'Contact person number',
    view: FieldViews.textNumber,
    attributes: {
      type: 'text',
      placeholder: "Enter contact person's number",
    },
  } as TextNumberFieldType<ClientBasicDetailType>,
  {
    name: 'geographic_scope',
    label: 'Geographic scope',
    view: FieldViews.radioGroup,
    options: [
      {
        id: '1',
        value: 'Local',
        label: 'Local',
      },
      {
        id: '2',
        value: 'International',
        label: 'International',
      },
    ],
  } as RadioGroupFieldType<ClientBasicDetailType>,
]

export const paymentInfoSectionFields = [
  {
    name: 'bank_name',
    label: 'Bank name',
    view: FieldViews.text,
    attributes: {
      type: 'text',
      placeholder: 'Enter bank name',
    },
  } as TextFieldType<ClientPurchaseInfoType>,
  {
    name: 'bank_account_name',
    label: 'Bank account name',
    view: FieldViews.text,
    attributes: {
      type: 'text',
      placeholder: 'Enter account name',
    },
  } as TextFieldType<ClientPurchaseInfoType>,
  {
    name: 'bank_account_number',
    label: 'Bank account number',
    view: FieldViews.text,
    attributes: {
      type: 'text',
      placeholder: 'Enter acount number',
    },
  } as TextFieldType<ClientPurchaseInfoType>,
  {
    name: 'payment_type',
    label: 'Payment type',
    view: FieldViews.radioGroup,
    options: [
      {
        id: '1',
        value: 'Pay_As_You_Go',
        label: 'Pay As You Go',
      },
      {
        id: '2',
        value: 'Payment_on_Credit',
        label: 'Credit',
      },
    ],
  } as RadioGroupFieldType<ClientPurchaseInfoType>,
]
