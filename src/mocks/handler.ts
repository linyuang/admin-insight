import { http, HttpResponse } from 'msw'
import type { PathParams } from 'msw'
import { useUserStore } from '@/store/local'
import type { UserInfo } from '@/lib/type'
import { userFormSchema } from '@/lib/user-schema'
import { getRandomId } from '@/utils/method'
import * as z from "zod/mini";

// 等待 `useUserStore` 持久化数据从 IndexedDB 异步水合回内存。
// store 是持久化 + 异步存储, 页面刚加载时 getState() 拿到的可能是空数组,
// 只有水合完成后的数据才是"上次会话"的完整数据。
function waitForHydration(): Promise<void> {
  // 若水合已完成, 直接返回
  if (useUserStore.persist.hasHydrated()) {
    return Promise.resolve()
  }
  // 否则订阅"水合完成"事件, 完成后 resolve, 并立即取消订阅
  return new Promise((resolve) => {
    const unsub = useUserStore.persist.onFinishHydration(() => {
      unsub()
      resolve()
    })
  })
}

// 路径参数 :id 校验
const idSchema = z.object({
  id: z.string().check(z.minLength(1)),
})

// 列表查询参数校验：query string 拿到的都是字符串，
// 先对缺失的参数补默认值，再交给 zod 转数字并校验取值范围。
const listQuerySchema = z.object({
  searchKey: z.string(),
  page: z.coerce.number().check(z.int()).check(z.gte(1)),
  size: z.coerce.number().check(z.int()).check(z.gte(1)).check(z.lte(100)),
})



export const handlers = [
  http.get('/api/users', async ({ request }) => {
    const url = new URL(request.url)
    // 先给缺失参数补默认值，再统一交给 zod 校验取值
    const rawParams = {
      searchKey: url.searchParams.get('searchKey') ?? '',
      page: url.searchParams.get('page') ?? '1',
      size: url.searchParams.get('size') ?? '10',
    }
    const result = listQuerySchema.safeParse(rawParams)
    if (!result.success) {
      return HttpResponse.json({ message: '查询参数不合法' }, { status: 400 })
    }
    const { searchKey, page, size } = result.data

    // 读取前先确保持久化数据水合完成, 否则可能拿到空数组
    await waitForHydration()
    const { users } = useUserStore.getState()

    // 按 searchKey 对姓名做模糊匹配，再按 page/size 分页切片
    const keyword = searchKey.trim().toLowerCase()
    const filtered = keyword
      ? users.filter((user) => user.name.toLowerCase().includes(keyword))
      : users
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
  http.post<PathParams, UserInfo>('/api/users/add', async ({ request }) => {
    const rawUser = await request.json()
    // 新增与修改共用同一套表单校验规则（与前端 zodResolver 一致）
    const result = userFormSchema.safeParse(rawUser)
    if (!result.success) {
      return HttpResponse.json(
        { message: '用户信息不合法', errors: z.flattenError(result.error) },
        { status: 400 }
      )
    }
    const user: UserInfo = {
      ...result.data,
      id: getRandomId(),
      createTime: new Date().toISOString(),
    }
    useUserStore.getState().addUser(user)
    return HttpResponse.json(user)
  }),
  http.delete('/api/users/delete/:id', async ({ params }) => {
    const result = idSchema.safeParse(params)
    if (!result.success) {
      return HttpResponse.json({ message: 'id 参数不合法' }, { status: 400 })
    }
    const { id } = result.data
    useUserStore.getState().deleteUser(id)
    return HttpResponse.json({ id })
  }),
  http.put<PathParams, UserInfo>('/api/users/update/:id', async ({ request, params }) => {
    const result = idSchema.safeParse(params)
    if (!result.success) {
      return HttpResponse.json({ message: 'id 参数不合法' }, { status: 400 })
    }
    const { id } = result.data
    const rawUser = await request.json()
    // 与新增接口共用同一套校验规则（与前端 zodResolver 一致）
    const userResult = userFormSchema.safeParse(rawUser)
    if (!userResult.success) {
      return HttpResponse.json(
        { message: '用户信息不合法', errors: z.flattenError(userResult.error) },
        { status: 400 }
      )
    }
    // 以原记录为基底回填，保留 createTime 等字段
    const existingUser = useUserStore.getState().users.find((user) => user.id === id)
    const user: UserInfo = existingUser
      ? { ...existingUser, ...userResult.data, id }
      : { ...userResult.data, id, createTime: new Date().toISOString() }
    useUserStore.getState().updateUser(user)
    return HttpResponse.json({ id })
  }),
]