import { http, HttpResponse } from 'msw'
import { loginSchema } from '@/lib/login-schema'
import * as z from "zod/mini";
import { useAppStore, waitForHydration } from '@/store/persist'
import { writeUserLog } from './user-log'

// 两个小时
const LOGIN_EXPIRE_TIME = 2 * 60 * 60 * 1000

export const loginHandlers = [
  http.post('/api/login', async ({ request }) => {
    const rawLogin = await request.json()
    // 新增与修改共用同一套表单校验规则（与前端 zodResolver 一致）
    const result = loginSchema.safeParse(rawLogin)
    if (!result.success) {
      return HttpResponse.json(
        { message: '登录信息不合法', errors: z.flattenError(result.error) },
        { status: 400 }
      )
    }
    const { email } = result.data
    await waitForHydration()
    const { users } = useAppStore.getState()
    const user = users.find((user) => user.email === email)
    if (!user) {
      return HttpResponse.json(
        { message: '用户不存在' },
        { status: 401 }
      )
    }
    // 注册登录信息
    useAppStore.getState().setLogin(user)
    writeUserLog(user.id, `登录了系统`)
    return HttpResponse.json(
      { message: '登录成功' },
      {
        status: 200,
        headers: {
          'Set-Cookie': `token=${user.id}; Path=/; SameSite=Strict;`
        }
      }
    )
  }),
  http.get('/api/login/status', async ({ cookies }) => {
    const { token } = cookies
    if (!token) {
      return HttpResponse.json(
        { message: '未登录' },
        { status: 401 }
      )
    }
    const loginInfos = useAppStore.getState().loginInfos
    if (!loginInfos[token]) {
      return HttpResponse.json(
        { message: '未登录' },
        {
          status: 401,
          headers: { 'Set-Cookie': 'token=; Path=/; SameSite=Strict; Max-Age=0' }
        }
      )
    }
    const { loginDate } = loginInfos[token]
    if (Date.now() - new Date(loginDate).getTime() > LOGIN_EXPIRE_TIME) {
      return HttpResponse.json(
        { message: '登录过期' },
        {
          status: 401,
          headers: { 'Set-Cookie': 'token=; Path=/; SameSite=Strict; Max-Age=0' }
        }
      )
    }
    const userInfo = useAppStore.getState().users.find((user) => user.id === token)
    return HttpResponse.json(
      { data: userInfo, message: '已登录' },
      { status: 200 }
    )
  }),
  http.get('/api/logout', async ({ cookies }) => {
    const { token } = cookies
    if (!token) {
      return HttpResponse.json(
        { message: '未登录' },
        { status: 401 }
      )
    }
    useAppStore.getState().setLogout(token)
    return HttpResponse.json(
      { message: '退出登录成功' },
      { status: 200 }
    )
  })
]