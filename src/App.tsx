import { Outlet, Link } from 'react-router'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import Container from './views/layout/container'

const queryClient = new QueryClient()

export const AppRouterConfig = {
  path: '/',
  Component: App,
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