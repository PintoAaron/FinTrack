import { useState, useEffect } from 'react'

const Notification = ({
  message,
  type,
  onClose,
}: {
  message: string
  type: string
  onClose: () => void
}) => {
  const [show, setShow] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false)
      onClose()
    }, 5000)

    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div
      className={`fixed top-0 mt-0 left-1/2 transform -translate-x-1/2  text-center p-2 rounded-md ${
        type === 'success' ? 'bg-green-500' : 'bg-red-500'
      } text-white ${show ? 'block' : 'hidden'}`}
    >
      {message}
    </div>
  )
}

export default Notification
