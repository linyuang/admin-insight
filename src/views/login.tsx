import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginSchema, type LoginValues } from "@/lib/login-schema"
import { useMutation } from "@tanstack/react-query"
import { useSearchParams, useNavigate, Link } from "react-router"
import FormItem from '@/components/form-item'

export const LoginRouterConfig = {
  path: '/login',
  Component: Login,
  handle: {
    title: 'Login',
    breadcrumb: 'Login',
  }
}
export default function Login() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  const submitMutation = useMutation({
    mutationFn: async (data: LoginValues) => await fetch('/api/login', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    onMutate: (_args, context) => {
      const { client } = context
      client.invalidateQueries({
        queryKey: ['login-status'],
        exact: true, // 完全匹配，别误伤
      })
    },
    onSuccess: async (res) => {
      if (!res.ok) {
        throw await res.json()
      }
      navigate(searchParams.get('redirect') || '/')
    }
  })

  const onSubmit = handleSubmit((data) => {
    submitMutation.mutate(data)
  })

  return (
    <form className="w-full max-w-md" onSubmit={onSubmit}>
      <FormItem label="账号" field="email" control={control}>
        <Input
          type="email"
          placeholder="请输入账号"
          aria-placeholder="请输入账号"
          aria-invalid={!!errors.email}
          {...register('email')} />
      </FormItem>
      <FormItem label="密码" field="password" control={control}>
        <Input
          type="password"
          placeholder="请输入密码"
          aria-placeholder="请输入密码"
          aria-invalid={!!errors.password}
          {...register('password')}
        />
      </FormItem>
      <Field orientation="horizontal">
        <Button type="submit">登录</Button>
        <Button variant="outline" type="button" onClick={() => reset()}>
          重置
        </Button>
      </Field>
      <p className="mt-3 text-sm text-muted-foreground">
        没有账号？
        <Link to="/register" className="text-primary underline">
          去注册
        </Link>
      </p>
    </form>
  )
}