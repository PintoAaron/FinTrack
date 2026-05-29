import { Input } from '@/components/ui/input'
import React from 'react'
// import PhoneInput, { type Value } from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
// import PasswordInput from './PasswordInput'

// export const useDeeprockFormField = () => {

export default function GenericInput() {
  //   const { type, field, className, placeholder } = useDeeprockFormField()

  //   switch (type) {
  //     case 'password':
  //       return <PasswordInput />
  //     case 'tel':
  //       return (
  //         <PhoneInput
  //           {...field}
  //           placeholder={placeholder}
  //           name={field.name}
  //           className={className}
  //           value={field.value as Value}
  //           onChange={field.onChange as unknown as (value: Value) => void}
  //         />
  //       )

  //  case 'textarea':
  //    return (
  //      <Textarea {...field} className={className} placeholder={placeholder} />
  // )
  //  case 'img':
  //    return
  //  default:
  return <Input />
}
