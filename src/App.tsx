import { Outlet, Link } from 'react-router'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import Container from './views/layout/container'
import styles from './assets/app.module.scss'

const queryClient = new QueryClient()


function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Container>
        hello world!
        <div className={styles.nav}>
          <Link to="/">首页</Link>
          <Link to="/login">登录页</Link>
          <Link to="/dashboard">仪表盘</Link>
          <Link to="/users">用户列表</Link>
          <Link to="/users/1">用户1</Link>
          <Link to="/add-user">添加用户</Link>
        </div>
        <Outlet />
      </Container>
    </QueryClientProvider>
  )
}

export default App
