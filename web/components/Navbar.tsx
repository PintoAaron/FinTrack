import React from 'react'

const Navbar = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex justify-end px-5 py-7 bg-white border-b-2 h-20 border-gray-200 sticky top-0 z-50">
      {children}
    </div>
  )
}

export default Navbar
