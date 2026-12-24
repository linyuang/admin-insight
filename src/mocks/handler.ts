import { http, HttpResponse } from 'msw'
import type { PathParams } from 'msw'
import { useUserStore } from '@/store/local'
import type { UserInfo } from '@/store/local'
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

const idValidator = function (params: PathParams) {
  const isSchema = z.object({
    id: z.string().check(z.minLength(1)),
  })
  return isSchema.safeParse(params)
}

export interface UsersResponse {
  searchKey: string
  users: { name: string }[]
  page: number
  size: number
}

export const handlers = [
  http.get('/api/users', async ({ request }) => {
    const url = new URL(request.url)
    const searchKey = url.searchParams.get('searchKey') ?? ''
    const page = Number(url.searchParams.get('page') ?? 1)
    const size = Number(url.searchParams.get('size') ?? 10)
    // 读取前先确保持久化数据水合完成, 否则可能拿到空数组
    await waitForHydration()
    const { users } = useUserStore.getState()
    return HttpResponse.json({
      searchKey,
      users,
      page,
      size
    })
  }),
  http.post<PathParams, UserInfo>('/api/users/add', async ({ request }) => {
    const user = await request.json()
    user.id = getRandomId()
    const now = new Date().toISOString()
    user.createTime = now
    useUserStore.getState().addUser(user)
    return HttpResponse.json(user)
  }),
  http.delete('/api/users/delete/:id', async ({ params }) => {
    const result = idValidator(params)
    if (!result.success) {
      return HttpResponse.json({ id: 'id is required' })
    }
    const { id } = result.data
    useUserStore.getState().deleteUser(id)
    return HttpResponse.json({ id })
  }),
  http.put<PathParams, UserInfo>('/api/users/update/:id', async ({ request, params }) => {
    const result = idValidator(params)
    if (!result.success) {
      return HttpResponse.json({ id: 'id is required' })
    }
    const { id } = result.data
    const user = await request.json()
    useUserStore.getState().updateUser({ ...user, id })
    return HttpResponse.json({ id })
  }),
]