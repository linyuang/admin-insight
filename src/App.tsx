import { Outlet, replace, type RouteObject, type MiddlewareFunction } from 'react-router'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import Container from './views/layout/container'

const queryClient = new QueryClient()

const checkLoginStatus: MiddlewareFunction = async ({ url }, next) => {
  if (url.pathname === '/login') return next()
  try {
    const res = await fetch('/api/login/status')
    if (!res.ok) throw new Error('未登录')
    return next()
  } catch {
    return replace(`/login?redirect=${url.pathname}`)
  }
}


export const AppRouterConfig: RouteObject = {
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