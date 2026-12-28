import { Outlet, replace, redirect, type MiddlewareFunction } from 'react-router'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import Container from './views/layout/container'
import { useGlobalStore } from './store/global'

const queryClient = new QueryClient()

const checkLoginStatus: MiddlewareFunction = async (ages, next) => {
  const { url } = ages
  if (['/login', '/404'].includes(url.pathname)) return next()
  try {
    const res = await queryClient.query({
      queryKey: ['loginStatus'],
      queryFn: () => fetch('/api/login/status'),
      // staleTime: 'static', // 一旦获取到数据，永远不过期
      staleTime: 1000 * 60 * 5,
    })
    if (!res.ok) throw new Error('未登录')
    await saveLoginInfo(res)
    if (url.pathname !== '/') return next()
    return redirect('/dashboard')
  } catch {
    return replace('/login?redirect=/dashboard')
  }
}

// 保存登录信息
const saveLoginInfo = async (res: Response) => {
  const { data: userInfo } = await res.json()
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