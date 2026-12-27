export const DashboardRouterConfig = {
  path: '/dashboard',
  Component: Dashboard,
  handle: {
    title: 'Dashboard',
    breadcrumb: 'Dashboard',
  }
}
export default function Dashboard() {
  return (
    <>
      <h1>Dashboard</h1>
    </>
  )
}