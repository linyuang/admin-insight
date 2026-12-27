export const LoginRouterConfig = {
  path: '/login',
  Component: Login,
  handle: {
    title: 'Login',
    breadcrumb: 'Login',
  }
}
export default function Login() {
  return (
    <>
      <h1>Login</h1>
    </>
  )
}