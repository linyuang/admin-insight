import { Outlet, replace, redirect, type MiddlewareFunction } from 'react-router'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import Container from './views/layout/container'
import { useGlobalStore } from './store/global'
import type { UserInfo } from '@/lib/type'

const queryClient = new QueryClient()

const checkLoginStatus: MiddlewareFunction = async (ages, next) => {
  const { url } = ages
  if (['/login', '/register', '/404'].includes(url.pathname)) return next()
  try {
    const body = await queryClient.query({
      queryKey: ['login-status'],
      queryFn: async () => await fetch('/api/login/status').then(res => {
        if (!res.ok) throw new Error('未登录')
        return res.json()
      }),
      staleTime: 1000 * 60 * 5,
    })
    await saveLoginInfo(body)
    if (url.pathname !== '/') return next()
    return redirect('/dashboard')
  } catch {
    return replace('/login?redirect=/dashboard')
  }
}

// 保存登录信息
const saveLoginInfo = async (body: { data?: UserInfo }) => {
  const { data: userInfo } = body
  if (!userInfo) throw new Error('用户不存在')
  useGlobalStore.getState().setUserInfo(userInfo)
}


export const AppRouterConfig = {
  path: '/',
  Component: App,
  middleware: [checkLoginStatus],
  handle: {
    title: 'App',
    breadcrumb: 'App',
  }
}


export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Container>
        <Outlet />
      </Container>
    </QueryClientProvider>
  )
}