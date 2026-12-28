import { useParams, replace, type MiddlewareFunction } from 'react-router'

const paramsValidator: MiddlewareFunction = ({ params }, next) => {
  const { id } = params
  if (!id) return replace('/404')
  return next()
}

export const UserDetailRouterConfig = {
  path: '/users/:id',
  Component: UserDetail,
  middleware: [paramsValidator],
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