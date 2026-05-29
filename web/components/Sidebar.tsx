'use client'
import Link from 'next/link'
import { MdOutlineMenuOpen } from 'react-icons/md'
import Icon from '@mdi/react'
import { mdiAlphaI, mdiAlphaS } from '@mdi/js'
import { cn } from '@/utils/util'
import Image from 'next/image'
import { AlignRight, ChevronDown } from 'lucide-react'
import TooltipTemplate from './shared/TooltipTemplate'
import { IPermissions, RolePlay } from '@/@types/auth.types'
import {
  informationItems,
  menuItems,
  settingsItems,
} from '@/utils/constants/constants'
import { useAppContext } from '@/utils/contexts/appContext'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'

const Sidebar = ({
  userPermissions,
  rolePermissions,
}: {
  userPermissions: IPermissions[]
  rolePermissions: RolePlay
}) => {
  const { isSidebarOpen, toggleSidebar } = useAppContext()
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const pathname = usePathname()
  const { data: session } = useSession()

  const isActive = (path: string) => pathname.startsWith(path)
  const MenuIcon = isSidebarOpen ? (
    <AlignRight className="iconOnly" />
  ) : (
    <MdOutlineMenuOpen size={24} />
  )

  const canAccess = (pageName: string) => {
    const permission = userPermissions.find(
      (permission) => permission.field === pageName
    )
    return permission?.read === true
  }

  const canAccessSettings = (pageName: keyof RolePlay) => {
    return rolePermissions[pageName]
  }

  const toggleExpand = (title: string) => {
    setExpandedItems((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title]
    )
  }

  const isExpanded = (title: string) => expandedItems.includes(title)

  return (
    <div className={cn('sidebar fixed', !isSidebarOpen ? 'collapsed' : '')}>
      <div className="flex align-center justify-around text-textc font-bold">
        {isSidebarOpen && (
          <Image
            src={'/AppLogo.png'}
            height={80}
            width={200}
            alt="ScaledUP ERP Logo"
          />
        )}
        <button onClick={toggleSidebar}>{MenuIcon}</button>
      </div>

      <ul className="menuList">
        {menuItems
          .filter((item) => canAccess(item.permission))
          .map((item) => (
            <div key={item.title}>
              {item.subItems ? (
                <>
                  <li
                    className={cn(
                      'menuItem cursor-pointer',
                      !isSidebarOpen ? 'collapsedItem' : '',
                      (item.path && isActive(item.path)) ||
                        item.subItems?.some((sub) => isActive(sub.path))
                        ? 'activeItem'
                        : ''
                    )}
                  >
                    <div className="menuLink justify-between">
                      {!isSidebarOpen ? (
                        <TooltipTemplate
                          trigger={<div className="iconOnly">{item.icon}</div>}
                          message={item.title}
                          side="right"
                        />
                      ) : (
                        <>
                          <div className="flex items-center">
                            <div className="pr-3">{item.icon}</div>
                            <Link href={item.path}>{item.title}</Link>
                          </div>
                          <ChevronDown
                            onClick={() =>
                              isSidebarOpen && toggleExpand(item.title)
                            }
                            className={cn(
                              'h-4 w-4 transition-transform',
                              isExpanded(item.title) && 'rotate-180'
                            )}
                          />
                        </>
                      )}
                    </div>
                  </li>
                  {isSidebarOpen && isExpanded(item.title) && (
                    <ul className="pl-8 space-y-1">
                      {item.subItems
                        .filter((subItem) => canAccess(subItem.permission))
                        .map((subItem) => (
                          <Link href={subItem.path} key={subItem.title}>
                            <li
                              className={cn(
                                'menuItem',
                                isActive(subItem.path) && 'activeItem'
                              )}
                            >
                              <div className="menuLink">
                                <div className="pr-3">{subItem.icon}</div>
                                {subItem.title}
                              </div>
                            </li>
                          </Link>
                        ))}
                    </ul>
                  )}
                </>
              ) : (
                <Link href={item.path} key={item.title}>
                  <li
                    className={cn(
                      'menuItem',
                      !isSidebarOpen ? 'collapsedItem' : '',
                      isActive(item.path) ? 'activeItem' : ''
                    )}
                  >
                    <div className="menuLink">
                      {!isSidebarOpen ? (
                        <TooltipTemplate
                          trigger={<div className="iconOnly">{item.icon}</div>}
                          message={item.title}
                          side="right"
                        />
                      ) : (
                        <>
                          <div className="pr-3">{item.icon}</div>
                          {item.title}
                        </>
                      )}
                    </div>
                  </li>
                </Link>
              )}
            </div>
          ))}
      </ul>

      <>
        <hr />
        <br />
        <div className="flex align-center justify-around text-lg text-textc">
          {!isSidebarOpen ? (
            <Icon path={mdiAlphaS} size={0.8} />
          ) : (
            <span className="text-textc text-left"> Settings</span>
          )}
        </div>
        <ul className="menuList">
          {settingsItems
            .filter((item) =>
              canAccessSettings(item.permission as keyof RolePlay)
            )
            .map((item) => (
              <Link href={item.path} key={item.title}>
                <li
                  className={cn(
                    'menuItem',
                    !isSidebarOpen ? 'collapsedItem' : '',
                    isActive(item.path) ? 'activeItem' : ''
                  )}
                >
                  <div className="menuLink">
                    {!isSidebarOpen ? (
                      <TooltipTemplate
                        trigger={<div className="iconOnly">{item.icon}</div>}
                        message={item.title}
                        side="right"
                      />
                    ) : (
                      <>
                        <div className="pr-3">{item.icon}</div>
                        {item.title}
                      </>
                    )}
                  </div>
                </li>
              </Link>
            ))}
        </ul>
      </>

      <>
        <hr />
        <br />
        <div className="flex align-center justify-around text-lg text-textc">
          {!isSidebarOpen ? (
            <Icon path={mdiAlphaI} size={0.8} />
          ) : (
            <span className="text-textc text-left"> Information</span>
          )}
        </div>
        <ul className="menuList">
          {informationItems.map((item) => (
            <Link href={item.path} key={item.title}>
              <li
                className={cn(
                  'menuItem',
                  !isSidebarOpen ? 'collapsedItem' : '',
                  isActive(item.path) ? 'activeItem' : ''
                )}
              >
                <div className="menuLink">
                  {!isSidebarOpen ? (
                    <TooltipTemplate
                      trigger={<div className="iconOnly">{item.icon}</div>}
                      message={item.title}
                      side="right"
                    />
                  ) : (
                    <>
                      <div className="pr-3">{item.icon}</div>
                      {item.title}
                    </>
                  )}
                </div>
              </li>
            </Link>
          ))}
        </ul>
      </>
    </div>
  )
}

export default Sidebar
