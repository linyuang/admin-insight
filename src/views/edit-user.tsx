import { useNavigate, useParams } from 'react-router'
import { useUserStore } from '@/store/local'
import UserForm, { type UserFormValues } from '@/views/components/user-form'

export const EditUserRouterConfig = {
  path: '/users/:id/edit',
  Component: EditUser,
  handle: {
    title: 'Edit User',
    breadcrumb: 'Edit User',
  }
}



export default function EditUser() {
  const { id } = useParams()
  const navigate = useNavigate()

  const user = useUserStore((state) => state.users.find((item) => item.id === id))

  if (!user) {
    return <p>用户不存在或数据加载中...</p>
  }

  const submitFn = async (data: UserFormValues) => {
    const res = await fetch(`/api/users/update/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      throw new Error('保存用户失败，请稍后重试')
    }
  }

  return (
    <UserForm
      defaultValues={user}
      submitText="保存修改"
      submitFn={submitFn}
      onSuccess={() => navigate('/users')}
    />
  )
}