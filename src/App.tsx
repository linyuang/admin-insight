import { Outlet, Link } from 'react-router'

function App() {

  return (
    <>
      hello world!
      <Link to="/">首页</Link>
      <Link to="/login">登录页</Link>
      <Link to="/dashboard">仪表盘</Link>
      <Link to="/users">用户列表</Link>
      <Link to="/users/1">用户1</Link>
      <Outlet />
    </>
  )
}

export default App
