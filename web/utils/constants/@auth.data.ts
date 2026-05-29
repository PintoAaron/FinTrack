import {
  LoginformSchema,
  ForgotFormSchema,
  ResetFormSchema,
  ChangeFormSchema,
} from '@/@types/auth.types'
import {
  CheckboxFieldType,
  FieldViews,
  PasswordFieldType,
  TextFieldType,
} from '@/@types/components.types'

export const loginFormFields = [
  {
    name: 'email',
    label: 'Email',
    view: FieldViews.text,
    attributes: {
      type: 'email',
      placeholder: 'Enter your email',
    },
  } as TextFieldType<LoginformSchema>,
  {
    name: 'password',
    label: 'Password',
    view: FieldViews.password,
    attributes: {
      placeholder: 'Enter your password',
      autoComplete: 'off',
    },
  } as PasswordFieldType<LoginformSchema>,
  {
    name: 'remember',
    label: '',
    view: FieldViews.checkbox,
    checkboxLabel: 'Remember me',
  } as CheckboxFieldType<LoginformSchema>,
]

export const forgotPasswordFields = [
  {
    name: 'email',
    label: 'We will send a recovery link to',
    view: FieldViews.text,
    attributes: {
      type: 'email',
      placeholder: 'Enter your email',
    },
  } as TextFieldType<ForgotFormSchema>,
]

export const resetPasswordFields = [
  {
    name: 'password',
    label: 'New Password',
    view: FieldViews.password,
    attributes: {
      placeholder: 'Enter your new password',
      autoComplete: 'off',
    },
  } as PasswordFieldType<ResetFormSchema>,
  {
    name: 'confirm',
    label: 'Confirm Password',
    view: FieldViews.password,
    attributes: {
      placeholder: 'Confirm your new password',
      autoComplete: 'off',
    },
  } as PasswordFieldType<ResetFormSchema>,
]

export const changePasswordFields = [
  {
    name: 'old_password',
    label: 'Old Password',
    view: FieldViews.password,
    attributes: {
      placeholder: 'Enter your previous password',
      autoComplete: 'off',
    },
  } as PasswordFieldType<ChangeFormSchema>,
  {
    name: 'new_password',
    label: 'New Password',
    view: FieldViews.password,
    attributes: {
      placeholder: 'Enter your new password',
      autoComplete: 'off',
    },
  } as PasswordFieldType<ChangeFormSchema>,
  {
    name: 'confirm_password',
    label: 'Confirm Password',
    view: FieldViews.password,
    attributes: {
      placeholder: 'Confirm your new password',
      autoComplete: 'off',
    },
  } as PasswordFieldType<ChangeFormSchema>,
]
