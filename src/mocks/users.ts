import { http, HttpResponse } from 'msw'
import type { UserInfo, UserLog } from '@/lib/type'
import { userFormSchema } from '@/lib/user-schema'
import { editUserSchema } from '@/lib/edit-user-schema'
import { getRandomId } from '@/utils/method'
import * as z from 'zod/mini'
import { useAppStore, waitForHydration } from '@/store/persist'
import { writeUserLog, diffUserChanges } from './user-log'

// 路径参数 :id 校验
const idSchema = z.object({
  id: z.string().check(z.minLength(1)),
})

// 详情接口返回的用户操作日志条数上限
const logLimit = 10

// 列表查询参数校验：query string 拿到的都是字符串，
// 先对缺失的参数补默认值，再交给 zod 转数字并校验取值范围。
const listQuerySchema = z.object({
  searchKey: z.string(),
  page: z.coerce.number().check(z.int()).check(z.gte(1)),
  size: z.coerce.number().check(z.int()).check(z.gte(1)).check(z.lte(100)),
  role: z.string(),
  status: z.string(),
  sortOrder: z.union([z.literal('asc'), z.literal('desc')], '排序方向不合法'),
})

export const userHandlers = [
  http.get('/api/users', async ({ request }) => {
    const url = new URL(request.url)
    // 先给缺失参数补默认值，再统一交给 zod 校验取值
    const rawParams = {
      searchKey: url.searchParams.get('searchKey') ?? '',
      page: url.searchParams.get('page') ?? '1',
      size: url.searchParams.get('size') ?? '10',
      role: url.searchParams.get('role') ?? '',
      status: url.searchParams.get('status') ?? '',
      sortOrder: url.searchParams.get('sortOrder') ?? 'desc',
    }
    const result = listQuerySchema.safeParse(rawParams)
    if (!result.success) {
      return HttpResponse.json({ message: '查询参数不合法' }, { status: 400 })
    }
    const { searchKey, role, status, sortOrder, page, size } = result.data

    // 读取前先确保持久化数据水合完成, 否则可能拿到空数组
    await waitForHydration()
    const { users } = useAppStore.getState()

    // 先按 searchKey 对姓名做模糊匹配，再按角色/状态过滤
    const keyword = searchKey.trim().toLowerCase()
    let filtered = keyword
      ? users.filter((user) => user.name.toLowerCase().includes(keyword))
      : [...users]
    if (role) {
      filtered = filtered.filter((user) => user.role === role)
    }
    if (status) {
      filtered = filtered.filter((user) => user.status === status)
    }

    // 按创建时间排序，默认新 -> 旧
    filtered.sort((a, b) => {
      const diff = new Date(a.createTime).getTime() - new Date(b.createTime).getTime()
      return sortOrder === 'asc' ? diff : -diff
    })

    // 再按 page/size 分页切片
    const start = (page - 1) * size
    const pageUsers = filtered.slice(start, start + size)

    return HttpResponse.json({
      searchKey,
      users: pageUsers,
      page,
      size,
      total: filtered.length,
    })
  }),
  http.get('/api/users/:id', async ({ params }) => {
    const result = idSchema.safeParse(params)
    if (!result.success) {
      return HttpResponse.json({ message: 'id 参数不合法' }, { status: 400 })
    }
    const { id } = result.data
    await waitForHydration()
    const { users, userLogs } = useAppStore.getState()
    const user = users.find((item) => item.id === id)
    if (!user) {
      return HttpResponse.json({ message: '用户不存在' }, { status: 404 })
    }
    // 按操作时间倒序取该用户最近的 logLimit 条日志
    const logs: UserLog[] = userLogs
      .filter((log) => log.userId === id)
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, logLimit)
    return HttpResponse.json({ ...user, logs })
  }),
  http.post('/api/users/add', async ({ request }) => {
    const rawUser = await request.json()
    // 新增与修改共用同一套校验规则（与前端 zodResolver 一致），覆盖由客户端提供/维护的 UserInfo 字段
    const result = userFormSchema.safeParse(rawUser)
    if (!result.success) {
      return HttpResponse.json(
        { message: '用户信息不合法', errors: z.flattenError(result.error) },
        { status: 400 }
      )
    }
    const user: UserInfo = {
      ...result.data,
      // id/createTime 由系统生成，不参与校验（updateTime 由 updateUser 生成）
      id: getRandomId(),
      createTime: new Date().toISOString(),
    }
    useAppStore.getState().addUser(user)
    writeUserLog(user.id, `创建了用户「${user.name}」`)
    return HttpResponse.json(user)
  }),
  http.delete('/api/users/delete/:id', async ({ params }) => {
    const result = idSchema.safeParse(params)
    if (!result.success) {
      return HttpResponse.json({ message: 'id 参数不合法' }, { status: 400 })
    }
    const { id } = result.data
    await waitForHydration()
    const { users, deleteUser } = useAppStore.getState()
    const user = users.find((item) => item.id === id)
    if (!user) {
      return HttpResponse.json({ message: '用户不存在' }, { status: 404 })
    }
    deleteUser(id)
    writeUserLog(id, `删除了用户「${user.name}」`)
    return HttpResponse.json({ id })
  }),
  http.put('/api/users/:id', async ({ request, params }) => {
    const result = idSchema.safeParse(params)
    if (!result.success) {
      return HttpResponse.json({ message: 'id 参数不合法' }, { status: 400 })
    }
    const { id } = result.data
    const rawUser = await request.json()
    // 编辑接口只需校验弹窗暴露的 10 个字段（与前端 zodResolver 一致）
    const userResult = editUserSchema.safeParse(rawUser)
    if (!userResult.success) {
      return HttpResponse.json(
        { message: '用户信息不合法', errors: z.flattenError(userResult.error) },
        { status: 400 }
      )
    }
    // 以原记录为基底回填，保留 createTime 等系统字段；updateTime 由 store 内的 updateUser 统一生成
    const existingUser = useAppStore.getState().users.find((user) => user.id === id)
    if (!existingUser) {
      return HttpResponse.json({ message: '用户不存在' }, { status: 404 })
    }
    const user: UserInfo = { ...existingUser, ...userResult.data, id }
    useAppStore.getState().updateUser(user)
    // 生成修改内容描述，如「角色：编辑 -> 管理员；城市：北京 -> 上海」
    const changes = diffUserChanges(existingUser, user)
    const action = changes.length
      ? `修改了用户「${user.name}」：${changes.join('；')}`
      : `修改了用户「${user.name}」`
    writeUserLog(user.id, action)
    return HttpResponse.json(user)
  }),
]