'use client'
import React from 'react'
import { MdRestore } from 'react-icons/md'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const ChangePassword = () => {
  return (
    <Link href="/auth/change-password">
      <Button className="flex items-center px-4 w-full text-left cursor-pointer">
        <MdRestore className="mr-2 cursor-pointer" /> Change Password
      </Button>
    </Link>
  )
}

export default ChangePassword
