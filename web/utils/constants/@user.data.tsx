import {
  FieldViews,
  Option,
  SelectFieldType,
  TextFieldType,
} from '@/@types/components.types'
import { AddNewUserType, IRoleType, IDepartment } from '@/@types/general.types'

export const UserFormFields = ({
  role,
  department,
}: {
  role: IRoleType[]
  department: IDepartment[]
}) => {
  const rol: Option[] = role.map((item) => ({
    id: String(item.id),
    value: String(item.id),
    label: item.role_name.toUpperCase(),
  }))

  const dep: Option[] = department.map((item) => ({
    id: String(item.id),
    value: item.id as unknown as string,
    label: item.dept_name.toUpperCase(),
  }))

  return [
    {
      name: 'role_id',
      label: 'Role',
      view: FieldViews.select,
      attributes: {
        type: 'text',
        placeholder: 'Select role',
      },
      options: rol,
    } as SelectFieldType<AddNewUserType>,
    {
      name: 'user_name',
      label: 'Full Name',
      view: FieldViews.text,
      attributes: {
        type: 'text',
        placeholder: 'Enter username',
      },
    } as TextFieldType<AddNewUserType>,
    {
      name: 'department_id',
      label: 'Department',
      view: FieldViews.select,
      attributes: {
        type: 'text',
        placeholder: 'Select department',
      },
      options: dep,
    } as SelectFieldType<AddNewUserType>,
    {
      name: 'email',
      label: 'Email',
      view: FieldViews.text,
      attributes: {
        type: 'email',
        placeholder: 'Enter enter email',
      },
    } as TextFieldType<AddNewUserType>,
    {
      name: 'status',
      label: 'Status',
      view: FieldViews.select,
      options: [
        {
          id: '1',
          value: 'Active',
          label: 'Active',
        },
        {
          id: '2',
          value: 'Inactive',
          label: 'Inactive',
        },
      ],
      attributes: {
        type: 'text',
        placeholder: 'Select Status',
      },
    } as SelectFieldType<AddNewUserType>,
  ]
}
