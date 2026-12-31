import { Link, useNavigate } from 'react-router'
import UserForm, { type UserFormValues } from '@/views/components/user-form'

export const RegisterRouterConfig = {
  path: '/register',
  Component: Register,
  handle: {
    title: 'Register',
    breadcrumb: 'Register',
    menuHidden: true,
  }
}

export default function Register() {
  const navigate = useNavigate()

  // 注册即向用户列表写入一条人员信息，登录接口按邮箱匹配用户，注册成功后跳转登录页
  const submitFn = async (data: UserFormValues) => {
    const res = await fetch('/api/users/add', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      throw new Error('注册失败，请稍后重试')
    }
  }

  return (
    <div className="mx-auto max-w-2xl py-6">
      <h1 className="mb-4 text-xl font-medium">注册账号</h1>
      <UserForm
        submitText="注册"
        submitFn={submitFn}
        onSuccess={() => navigate('/login')}
      />
      <p className="mt-4 text-sm text-muted-foreground">
        已有账号？
        <Link to="/login" className="text-primary underline">
          去登录
        </Link>
      </p>
    </div>
  )
}