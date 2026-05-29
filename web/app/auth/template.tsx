import React from 'react'
import image from '@/public/Limage.svg'
import Image from 'next/image'

export default function LoginTemplate({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="bg-gray-100">
      <div className="flex flex-col md:flex-row max-w-[1700px] mx-auto h-screen py-8 px-5">
        <div className="w-full h-full md:w-1/2 px-4 lg:p-8 flex items-center justify-center">
          <div className="w-full lg:w-[70%]">{children}</div>
        </div>
        <div className="w-full md:w-1/2 rounded-2xl overflow-hidden hidden md:flex items-center justify-center relative">
          <div className="absolute h-full w-full bg-primary/40" />
          <Image
            className="rounded-2xl object-cover h-full w-full"
            src={image}
            width={500}
            height={500}
            alt="Login Image"
          />
        </div>
      </div>
    </div>
  )
}
