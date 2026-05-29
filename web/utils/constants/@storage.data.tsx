import {
  FieldViews,
  RadioGroupFieldType,
  TextFieldType,
  SelectFieldType,
} from '@/@types/components.types'
import { AddNewStorageType } from '@/@types/general.types'
import useCountry from '@/hooks/useCountries'

export const StorageFields = () => {
  const { getAllCountries } = useCountry()

  return [
    {
      name: 'storage_type',
      label: 'Storage Type',
      view: FieldViews.radioGroup,
      options: [
        {
          id: '1',
          value: 'Warehouse',
          label: 'Warehouse',
        },
        {
          id: '2',
          value: 'Site',
          label: 'Site',
        },
      ],
    } as RadioGroupFieldType<AddNewStorageType>,

    {
      name: 'name',
      label: 'Storage Name',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Enter Storage Name',
      },
    } as TextFieldType<AddNewStorageType>,

    {
      name: 'location',
      label: 'Location',
      view: FieldViews.select,
      options:
        getAllCountries.data?.map((country) => ({
          id: country,
          value: country,
          label: country,
        })) || [],
    } as SelectFieldType<AddNewStorageType>,

    {
      name: 'town',
      label: 'Town/City',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Enter Storage Town/City',
      },
    } as TextFieldType<AddNewStorageType>,
  ]
}
