import {
  mdiBagPersonalTag,
  mdiFileEdit,
  /*mdiInvoiceList,*/
  mdiTextBoxOutline,
} from '@mdi/js'
import Icon from '@mdi/react'
import { GrDocumentText } from 'react-icons/gr'
import {
  MdHomeWork,
  MdInventory2,
  MdOutlineSettings,
  MdPerson,
} from 'react-icons/md'
import { RiListSettingsFill } from 'react-icons/ri'
// import { TiCloudStorage } from 'react-icons/ti'
import {
  Calculator,
  Building2,
  Users2,
  Receipt,
  ArrowDownToLine,
  Cog,
} from 'lucide-react'

export const LOCALSTORAGE = {
  // TOKEN: 'kim_user',
  USER: 'kim_user',
}

export const menuItems = [
  {
    title: 'Assets',
    path: '/assets',
    icon: <Icon path={mdiBagPersonalTag} size={0.7} />,
    permission: 'asset',
  },
  {
    title: 'Inventory',
    path: '/inventory',
    icon: <MdInventory2 />,
    permission: 'inventory',
  },
  {
    title: 'Business Partners',
    path: '#',
    icon: <Building2 size={18} />,
    permission: 'supplier',
    subItems: [
      {
        title: 'Suppliers',
        path: '/supplier',
        icon: <MdHomeWork />,
        permission: 'supplier',
      },
      {
        title: 'Clients',
        path: '/client',
        icon: <Users2 size={18} />,
        permission: 'supplier',
      },
    ],
  },
  {
    title: 'Purchasing',
    path: '/purchasing',
    icon: <Icon path={mdiTextBoxOutline} size={0.7} />,
    permission: 'purchasing',
  },
  {
    title: 'Accounting',
    path: '/accounting',
    icon: <Calculator size={18} />,
    permission: 'purchasing',
    subItems: [
      {
        title: 'Accounts Payable',
        path: '/accounting/payable',
        icon: <ArrowDownToLine size={18} />,
        permission: 'purchasing',
      },
      {
        title: 'Accounts Receivable',
        path: '/accounting/receivable',
        icon: <Receipt size={18} />,
        permission: 'purchasing',
      },
      {
        title: 'Settings',
        path: '/accounting/settings',
        icon: <Cog size={18} />,
        permission: 'purchasing',
      },
    ],
  },
  {
    title: 'Requisition',
    path: '/requisition',
    icon: <Icon path={mdiFileEdit} size={0.7} />,
    permission: 'requisition',
  },
  // {
  //   title: 'Invoicing',
  //   path: '/invoicing',
  //   icon: <Icon path={mdiInvoiceList} size={0.7} />,
  //   permission: 'invoicing',
  // },
]

export const settingsItems = [
  {
    title: 'System Settings',
    path: '/settings/system-settings',
    icon: <MdOutlineSettings />,
    permission: 'system_settings',
  },
  {
    title: 'Global Settings',
    path: '/settings/global-settings',
    icon: <RiListSettingsFill />,
    permission: 'global_settings',
  },
  {
    title: 'Manage Accounts',
    path: '/settings/manage-accounts',
    icon: <MdPerson />,
    permission: 'manage_accounts',
  },
  // {
  //   title: 'Backup Information',
  //   path: '/backup',
  //   icon: <TiCloudStorage />,
  //   permission: 'backup_information',
  // },
]

export const informationItems = [
  {
    title: 'Documentation',
    path: '/documentation',
    icon: <GrDocumentText />,
    permission: 'documentation',
  },
]
