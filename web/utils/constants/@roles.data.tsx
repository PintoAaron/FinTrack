import { RoleBasicDetailType, RoleSettingsType } from '@/@types/general.types'
import {
  FieldViews,
  TextFieldType,
  SwitcherFieldType as SwitchFieldType,
  CheckboxGroupFieldType,
} from '@/@types/components.types'

export const basicRoleDetailsSectionFields = [
  {
    name: 'role_name',
    label: 'Role Name',
    view: FieldViews.text,
    attributes: {
      type: 'text',
      placeholder: 'Enter role name',
    },
  } as TextFieldType<RoleBasicDetailType>,
]

export const settingsSectionFields = [
  {
    name: 'system_settings',
    label: 'System Settings',
    view: FieldViews.switcher,
  } as SwitchFieldType<RoleSettingsType>,
  {
    name: 'global_settings',
    label: 'Global Settings',
    view: FieldViews.switcher,
  } as SwitchFieldType<RoleSettingsType>,
  {
    name: 'manage_accounts',
    label: 'Manage Accounts',
    view: FieldViews.switcher,
  } as SwitchFieldType<RoleSettingsType>,
  {
    name: 'backup_information',
    label: 'Backup Information',
    view: FieldViews.switcher,
  } as SwitchFieldType<RoleSettingsType>,
]

export const permissionsSectionFields = (modules: string[]) =>
  modules.map(
    (module) =>
      ({
        name: module,
        label: module.charAt(0).toUpperCase() + module.slice(1),
        view: FieldViews.checkboxGroup,
        options: [
          { id: `${module}-create`, label: 'Create', value: 'write' },
          { id: `${module}-read`, label: 'Read', value: 'read' },
          { id: `${module}-update`, label: 'Update', value: 'update' },
          { id: `${module}-delete`, label: 'Delete', value: 'delete' },
        ],
      }) as CheckboxGroupFieldType<RoleSettingsType>
  )
