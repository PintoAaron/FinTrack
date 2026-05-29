import { FieldViews, TextFieldType } from '@/@types/components.types'
import { AddDepartmentType } from '@/@types/department.types'

export const addDepartmentFields = [
  {
    name: 'dept_name',
    view: FieldViews.text,
    attributes: {
      type: 'text',
      placeholder: 'Enter department name',
    },
  } as TextFieldType<AddDepartmentType>,
]
