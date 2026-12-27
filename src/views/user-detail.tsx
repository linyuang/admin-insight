import { useParams } from 'react-router'

export const UserDetailRouterConfig = {
  path: '/users/:id',
  Component: UserDetail,
  handle: {
    title: 'User Detail',
    breadcrumb: 'User Detail',
  }
}
export default function UserDetail() {
  const params = useParams()
  return (
    <>
      <h1>User Detail</h1>
      <p>ID: {params.id}</p>
    </>
  )
}
