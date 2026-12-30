import { queryOptions, useQuery } from '@tanstack/react-query'
import { useParams, replace, type MiddlewareFunction } from 'react-router'
import type { UserInfo, UserLog } from '@/lib/type'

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

type UserDetailResponse = UserInfo & { logs: UserLog[] }

const userDetailQueryOptions = (id: string) =>
  queryOptions<UserDetailResponse>({
    queryKey: ['user-detail', id],
    queryFn: async () => {
      const res = await fetch(`/api/users/${id}`)
      if (!res.ok) {
        throw new Error('查询用户详情失败')
      }
      return res.json()
    },
  })

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export default function UserDetail() {
  const params = useParams()
  const id = params.id!
  const { data, isLoading, isError } = useQuery(userDetailQueryOptions(id))

  if (isLoading) return 'Loading...'
  if (isError || !data) return '用户不存在或加载失败'

  return (
    <>
      <h1>{data.name} · User Detail</h1>
      <p>ID: {data.id}</p>
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">操作日志</h2>
        {data.logs.length === 0 ? (
          <p className="text-muted-foreground">暂无日志</p>
        ) : (
          <ul className="divide-y rounded-md border">
            {data.logs.map((log) => (
              <li key={log.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <span>{log.action}</span>
                <time className="text-sm text-muted-foreground">{formatDate(log.at)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}