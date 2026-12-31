import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Link,
  useLocation,
  useSearchParams,
  useLoaderData,
  type LoaderFunctionArgs,
  useNavigation
} from 'react-router'
import {
  queryOptions,
  useMutation,
  useQueryClient,
  QueryClient
} from '@tanstack/react-query'
import type { UserInfo, UsersResponse, Role, UserStatus } from '@/lib/type'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import DiySelect from "@/components/diy-select"
import { DiyPagination } from './components/diy-pagination'
import EditUserDialog from "@/views/edit-user"
import { roleMap, roleValues, statusMap, statusValues, UNKNOWN_VALUE } from "@/utils/base"
import { cn, isBelongTo } from "@/lib/utils"
import type { EditUserFormValues } from '@/lib/edit-user-schema'
import { ArrowDown, ArrowUp, PencilIcon, TrashIcon } from "lucide-react"

const usersListKey: readonly string[] = ['users']

// 下拉选项值不用 null：base-ui Select 内部用 null 表示「未选中」，
// 所以筛选项「全部」与性别/学历的「未知」统一用 -1
const ALL = UNKNOWN_VALUE
type RoleFilter = Role | typeof ALL
type StatusFilter = UserStatus | typeof ALL

const usersListQueryOptions = (
  searchKey: string,
  role: RoleFilter,
  status: StatusFilter,
  sortOrder: SortOrder,
  page: number,
  size: number,
) => queryOptions<UsersResponse>({
  queryKey: [...usersListKey, searchKey, String(role), String(status), sortOrder, page, size],
  queryFn: async () => {
    const params = new URLSearchParams({
      searchKey,
      sortOrder,
      page: String(page),
      size: String(size),
    })
    if (role !== ALL) {
      params.set('role', role)
    }
    if (status !== ALL) {
      params.set('status', status)
    }
    try {
      const res = await fetch(`/api/users?${params.toString()}`)
      return await res.json()
    } catch {
      return []
    }
  }
})

interface FilterInfos {
  searchKey: string
  role: RoleFilter
  status: StatusFilter
  sortOrder: SortOrder
  page: number
  size: number
}

const loaderHandler = async ({ request }: LoaderFunctionArgs) => {
  const queryClient = new QueryClient()
  const searchParams = new URL(request.url).searchParams
  const searchKey = searchParams.get('searchKey') || ''
  // const role = searchParams.get('role') as Role | null
  const role: RoleFilter = (() => {
    const value = searchParams.get('role')
    return value && isBelongTo<Role>(value, roleValues) ? value : ALL
  })()
  const status: StatusFilter = (() => {
    const value = searchParams.get('status')
    return value && isBelongTo<UserStatus>(value, statusValues) ? value : ALL
  })()
  const sortOrder = (() =>
    searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc'
  )()
  const page = Number(searchParams.get('page') || '1')
  const size = Number(searchParams.get('size') || '10')
  const filterInfos: FilterInfos = {
    searchKey,
    role,
    status,
    sortOrder,
    page,
    size,
  }
  try {
    const res = await queryClient.query(
      usersListQueryOptions(searchKey, role, status, sortOrder, page, size)
    )
    return {
      data: res,
      filter: filterInfos
    }
  } catch {
    return {
      data: [],
      filter: filterInfos
    }
  }
}

export const UsersRouterConfig = {
  path: '/users',
  Component: Users,
  loader: loaderHandler,
  handle: {
    title: 'Users',
    breadcrumb: 'Users',
  }
}

type SortOrder = 'asc' | 'desc'

const roleFilterOptions: { label: string; value: RoleFilter }[] = [
  { label: '全部', value: ALL },
  { label: roleMap.admin, value: 'admin' },
  { label: roleMap.editor, value: 'editor' },
  { label: roleMap.viewer, value: 'viewer' },
]

const statusFilterOptions: { label: string; value: StatusFilter }[] = [
  { label: '全部', value: ALL },
  { label: statusMap.active, value: 'active' },
  { label: statusMap.disabled, value: 'disabled' },
]

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

function UserAvatar({ user }: { user: UserInfo }) {
  const [imgError, setImgError] = useState(false)
  if (!user.avatar || imgError) {
    return (
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground">
        {user.name.slice(0, 1).toUpperCase()}
      </span>
    )
  }
  return (
    <img
      src={user.avatar}
      alt={user.name}
      onError={() => setImgError(true)}
      className="size-9 shrink-0 rounded-full object-cover"
    />
  )
}
export default function Users() {
  const queryClient = useQueryClient()
  const { data, filter } = useLoaderData<{
    data: UsersResponse
    filter: FilterInfos
  }>()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  // 筛选条件初始值从路由 query 恢复
  const [searchKey, setSearchKey] = useState(filter.searchKey)
  // 要多定义debouncedSearchKey的原因：searchKey用来显示用户的输入，否则按下按钮后，页面会无反应。
  // debouncedSearchKey才是用来最终触发查询的。
  const [debouncedSearchKey, setDebouncedSearchKey] = useState(filter.searchKey)
  const [role, setRole] = useState<RoleFilter>(filter.role)
  const [status, setStatus] = useState<StatusFilter>(filter.status)
  const [sortOrder, setSortOrder] = useState<SortOrder>(filter.sortOrder)
  const [page, setPage] = useState(filter.page)
  const [size, setSize] = useState(filter.size)
  const [deleteTarget, setDeleteTarget] = useState<UserInfo | null>(null)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserInfo | null>(null)

  // 已提交的筛选条件同步写入路由 query；与当前 URL 一致时跳过，避免产生循环导航
  useEffect(() => {
    const params = new URLSearchParams()
    if (debouncedSearchKey) params.set('searchKey', debouncedSearchKey)
    if (role !== ALL) params.set('role', role)
    if (status !== ALL) params.set('status', status)
    if (sortOrder !== 'desc') params.set('sortOrder', sortOrder)
    if (page !== 1) params.set('page', String(page))
    if (size !== 10) params.set('size', String(size))
    if (params.toString() === searchParams.toString()) return
    setSearchParams(params, { replace: true })
  }, [debouncedSearchKey, role, status, sortOrder, page, size, searchParams, setSearchParams])

  const scrollPositionKey = `scroll:${location.pathname}`

  // 仅在组件卸载（离开页面）时记录一次滚动位置，避免滚动期间频繁读写 sessionStorage。
  // 用 useLayoutEffect 而非 useEffect：后者的清理函数在 DOM 移除之后才执行，
  // 那时列表已被卸载、页面高度塌缩，读到的 scrollY 可能已变成 0。
  useLayoutEffect(() => {
    return () => {
      sessionStorage.setItem(scrollPositionKey, String(window.scrollY))
    }
  }, [scrollPositionKey])

  // 搜索防抖 300ms，输入停止后再触发查询；初始值来自路由，无需重置翻页
  useEffect(() => {
    if (searchKey === debouncedSearchKey) return
    const searchTimer = setTimeout(() => {
      setDebouncedSearchKey(searchKey)
      setPage(1)
    }, 300)
    return () => clearTimeout(searchTimer)
  }, [searchKey, debouncedSearchKey])

  const handleRoleChange = (value: RoleFilter) => {
    setRole(value)
    setPage(1)
  }

  const handleStatusChange = (value: StatusFilter) => {
    setStatus(value)
    setPage(1)
  }

  const handleSortChange = () => {
    setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
    setPage(1)
  }

  const pageSizes = [10, 20, 50]
  const handlePageSizeChange = (value: number | null) => {
    setSize(value ?? pageSizes[0])
    setPage(1)
  }

  const isLoading = useNavigation().state === 'loading'

  // 列表数据就绪后恢复此前记录的滚动位置
  const scrollRestoredRef = useRef(false)
  useEffect(() => {
    if (isLoading || scrollRestoredRef.current) return
    const saved = Number(sessionStorage.getItem(scrollPositionKey))
    if (Number.isInteger(saved) && saved > 0) {
      window.scrollTo({ top: saved })
    }
    scrollRestoredRef.current = true
  }, [isLoading, scrollPositionKey])

  const { users = [], total = 0 } = data || {}

  const deleteMutation = useMutation({
    mutationFn: async (user: UserInfo) => {
      const res = await fetch(`/api/users/delete/${user.id}`, { method: 'DELETE' })
      if (!res.ok) {
        throw new Error('删除用户失败')
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersListKey })
    },
    onError: (error) => {
      console.error(error)
    },
  })

  // 编辑用户：提交前先把结果乐观写入所有列表缓存，请求失败时回滚
  const editMutation = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: EditUserFormValues }) => {
      const res = await fetch(`/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.message ?? '保存用户失败')
      }
      return res.json()
    },
    onMutate: async ({ id, values }) => {
      await queryClient.cancelQueries({ queryKey: usersListKey })
      const prevPages = queryClient.getQueriesData<UsersResponse>({ queryKey: usersListKey })
      queryClient.setQueriesData<UsersResponse>(
        { queryKey: usersListKey },
        (old) => {
          if (!old) return old
          return {
            ...old,
            users: old.users.map((u) =>
              u.id === id
                ? { ...u, ...values, updateTime: new Date().toISOString() }
                : u
            ),
          }
        }
      )
      return { prevPages }
    },
    onError: (error, _vars, context) => {
      context?.prevPages.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
      console.error(error)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersListKey })
    },
  })

  return (
    <>
      <div className="flex flex-wrap items-end gap-4 pb-4">
        <Field className="w-64">
          <FieldLabel htmlFor="search-name">搜索姓名：</FieldLabel>
          <Input
            id="search-name"
            type="text"
            placeholder="请输入姓名"
            value={searchKey}
            onChange={(e) => setSearchKey(e.target.value.trim())}
          />
        </Field>
        <Field orientation="horizontal" className="w-fit items-center gap-2">
          <FieldLabel>角色：</FieldLabel>
          <div className="w-32">
            <DiySelect
              name="filter-role"
              options={roleFilterOptions}
              value={role}
              onChange={handleRoleChange}
              placeholder="全部"
            />
          </div>
        </Field>
        <Field orientation="horizontal" className="w-fit items-center gap-2">
          <FieldLabel>状态：</FieldLabel>
          <div className="w-32">
            <DiySelect
              name="filter-status"
              options={statusFilterOptions}
              value={status}
              onChange={handleStatusChange}
              placeholder="全部"
            />
          </div>
        </Field>
      </div>
      {isLoading ? 'Loading...' : users.length === 0 ? 'No users' : null}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>头像</TableHead>
            <TableHead>姓名</TableHead>
            <TableHead>邮箱</TableHead>
            <TableHead>角色</TableHead>
            <TableHead>状态</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                className="-ml-1.5 h-7 gap-1 px-1.5 text-xs font-medium"
                onClick={handleSortChange}
              >
                创建时间
                {sortOrder === 'desc' ? <ArrowDown /> : <ArrowUp />}
              </Button>
            </TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                <UserAvatar user={row} />
              </TableCell>
              <TableCell className="font-medium">
                <Link
                  to={`/users/${row.id}${location.search}`}
                  className="hover:text-primary hover:underline"
                >
                  {row.name}
                </Link>
              </TableCell>
              <TableCell>{row.email}</TableCell>
              <TableCell>{roleMap[row.role]}</TableCell>
              <TableCell>
                <span
                  className={cn(
                    'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                    row.status === 'active'
                      ? 'bg-emerald-500/10 text-emerald-600'
                      : 'bg-destructive/10 text-destructive'
                  )}
                >
                  {statusMap[row.status]}
                </span>
              </TableCell>
              <TableCell>{formatDate(row.createTime)}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="编辑"
                    onClick={() => setEditingUser(row)}
                  >
                    <PencilIcon />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="删除"
                    onClick={() => {
                      setDeleteTarget(row)
                      setIsDeleteOpen(true)
                    }}>
                    <TrashIcon />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <DiyPagination
        pageSizes={pageSizes}
        total={total || 0}
        currentPage={page}
        setCurrentPage={setPage}
        pageSize={size}
        setPageSize={handlePageSizeChange}
      />
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除用户「{deleteTarget?.name}」吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (deleteTarget) {
                  deleteMutation.mutate(deleteTarget)
                }
                setIsDeleteOpen(false)
              }}
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <EditUserDialog
        key={editingUser?.id ?? 'closed'}
        user={editingUser}
        isSubmitting={editMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setEditingUser(null)
        }}
        submitFn={async (values) => {
          if (!editingUser) return
          await editMutation.mutateAsync({ id: editingUser.id, values })
        }}
      />
    </>
  )
}