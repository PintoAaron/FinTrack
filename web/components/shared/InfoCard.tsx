import { cn } from '@/utils/util'
import Link from 'next/link'
import React from 'react'

const InfoCard = ({
  name,
  icon,
  count,
  className,
  href,
}: {
  name: string
  icon: React.ReactNode
  count: string
  className?: string
  href?: string
}) => {
  return (
    <div
      className={cn(
        'flex bg-white shadow-lg p-4 justify-between min-w-[400px] rounded-lg',
        className
      )}
    >
      <div className="flex flex-col gap-4">
        <div>
          <h4 className="text-textc uppercase text-xs whitespace-nowrap">
            {name}
          </h4>
          <p className="text-black font-bold">{count}</p>
        </div>
        <Link href={href ?? '#'}>
          <div className="flex">
            <p className="text-blue-950 text-lg underline">View</p>
          </div>
        </Link>
      </div>
      <div
        className={
          'bg-gradient-to-r from-[#F5365C] to-[#F56636] w-[48px] h-[48px] rounded-full flex items-center justify-center'
        }
      >
        {icon}
      </div>
    </div>
  )
}

export default InfoCard
