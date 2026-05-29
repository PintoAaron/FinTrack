'use client'
import { capitalizeString } from '@/utils/util'
import { useSession } from 'next-auth/react'
import { MdNotifications } from 'react-icons/md'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { useState } from 'react'
import { LogOut, Settings, User } from 'lucide-react'
import { logout } from '@/actions/auth.actions'
import SimplifiedAlertModal from './simplified-alert-modal'

const NavbarDisplayData = () => {
  const { data: session } = useSession()
  const userName = capitalizeString(session?.user?.user_name)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const handleLogout = () => {
    logout()
  }

  return (
    <div className="flex justify-center items-center mr-3">
      <MdNotifications
        size={38}
        className="text-2xl mr-4 cursor-pointer bg-info/10 rounded-xl p-2"
      />
      <div className="flex items-center gap-2">
        <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
          <DropdownMenuTrigger asChild>
            <Avatar className="cursor-pointer">
              <AvatarImage />
              <AvatarFallback>
                {userName?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56 bg-white"
            onCloseAutoFocus={(e) => {
              e.preventDefault()
            }}
          >
            <DropdownMenuLabel className="text-center">
              {userName}
            </DropdownMenuLabel>
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <User />
                <span>Profile</span>
                <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
              </DropdownMenuItem>

              <DropdownMenuItem>
                <Settings />
                <span>Settings</span>
                <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />

            <DropdownMenuSeparator />
            <DropdownMenuSeparator />

            <SimplifiedAlertModal
              variant={'destructive'}
              triggerClassName="p-0"
              actionClassName="bg-danger hover:bg-danger/90"
              trigger={
                <DropdownMenuItem
                  className="w-full hover:bg-inherit"
                  onSelect={(e) => {
                    e.preventDefault()
                  }}
                >
                  <LogOut />
                  <span>Log out</span>
                  <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
                </DropdownMenuItem>
              }
              title={'Confirm Logout'}
              action={() => handleLogout()}
              description={
                'Are you sure you want to logout? You will need to login again to access your account.'
              }
            />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

export default NavbarDisplayData
