import { useState, type ReactNode } from 'react'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { useParams, useLocation, replace, Link, type MiddlewareFunction } from 'react-router'
import type { UserInfo, UserLog } from '@/lib/type'
import { educationMap, roleMap, statusMap } from '@/utils/base'
import { cn } from '@/lib/utils'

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

function DetailAvatar({ user }: { user: UserInfo }) {
  const [imgError, setImgError] = useState(false)
  if (!user.avatar || imgError) {
    return (
      <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-muted text-2xl font-medium text-muted-foreground">
        {user.name.slice(0, 1).toUpperCase()}
      </span>
    )
  }
  return (
    <img
      src={user.avatar}
      alt={user.name}
      onError={() => setImgError(true)}
      className="size-20 shrink-0 rounded-full object-cover"
    />
  )
}

function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-all">{children}</dd>
    </div>
  )
}

export default function UserDetail() {
  const params = useParams()
  const location = useLocation()
  const id = params.id!
  const { data, isLoading, isError } = useQuery(userDetailQueryOptions(id))

  if (isLoading) return 'Loading...'
  if (isError || !data) return '用户不存在或加载失败'

  return (
    <>
      <div className="flex items-center justify-between">
        <h1>{data.name} · User Detail</h1>
        <Link
          to={`/users${location.search}`}
          className="text-sm text-muted-foreground hover:text-foreground hover:underline"
        >
          返回列表
        </Link>
      </div>
      <p>ID: {data.id}</p>
      <section className="mt-6 rounded-md border p-4">
        <h2 className="mb-4 text-lg font-semibold">基本信息</h2>
        <div className="flex items-center gap-4">
          <DetailAvatar user={data} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xl font-semibold">{data.name}</span>
              <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {roleMap[data.role]}
              </span>
              <span
                className={cn(
                  'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                  data.status === 'active'
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : 'bg-destructive/10 text-destructive'
                )}
              >
                {statusMap[data.status]}
              </span>
            </div>
          </div>
        </div>
        <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem label="邮箱">{data.email || '—'}</InfoItem>
          <InfoItem label="学历">
            {data.education == null ? educationMap.null : educationMap[data.education]}
          </InfoItem>
          <InfoItem label="工作">{data.job || '—'}</InfoItem>
          <InfoItem label="手机">{data.phone || '—'}</InfoItem>
          <InfoItem label="微信">{data.wechat || '—'}</InfoItem>
          <InfoItem label="城市">{data.city || '—'}</InfoItem>
          <InfoItem label="地址">{data.address || '—'}</InfoItem>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
            <dt className="shrink-0 text-muted-foreground">标签</dt>
            <dd className="flex min-w-0 flex-wrap gap-1.5">
              {data.tags.length === 0 ? (
                <span>—</span>
              ) : (
                data.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))
              )}
            </dd>
          </div>
        </dl>
      </section>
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