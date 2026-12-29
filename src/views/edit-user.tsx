import { useNavigate, useParams } from 'react-router'
import type { UserInfo } from '@/lib/type';
import UserForm, { type UserFormValues } from '@/views/components/user-form'
import { queryOptions, useQuery } from '@tanstack/react-query'

export const EditUserRouterConfig = {
  path: '/users/:id/edit',
  Component: EditUser,
  handle: {
    title: 'Edit User',
    breadcrumb: 'Edit User',
  }
}

const userQueryOptions = (id: string) =>
  queryOptions<UserInfo>({
    queryKey: ['user', id],
    queryFn: async () => {
      const res = await fetch(`/api/users/${id}`)
      return res.json()
    },
  })

export default function EditUser() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery(userQueryOptions(id!))
  if (isLoading) {
    return <p>用户数据加载中...</p>
  }
  if (!data) {
    return <p>用户不存在</p>
  }
  const submitFn = async (data: UserFormValues) => {
    const res = await fetch(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      throw new Error('保存用户失败，请稍后重试')
    }
  }

  return (
    <UserForm
      defaultValues={data}
      submitText="保存修改"
      submitFn={submitFn}
      onSuccess={() => navigate('/users')}
    />
  )
}