import { useNavigate } from 'react-router'
import UserForm, { type UserFormValues } from '@/views/components/user-form'

export const AddUserRouterConfig = {
  path: '/add-user',
  Component: AddUser,
  handle: {
    title: 'Add User',
    breadcrumb: 'Add User',
  }
}

export default function AddUser() {
  const navigate = useNavigate()

  const submitFn = async (data: UserFormValues) => {
    const res = await fetch('/api/users/add', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      throw new Error('添加用户失败，请稍后重试')
    }
  }

  return (
    <UserForm
      submitText="添加用户"
      submitFn={submitFn}
      onSuccess={() => navigate('/users')}
    />
  )
}