import { http, HttpResponse } from 'msw'
import { loginSchema } from '@/lib/login-schema'
import * as z from "zod/mini";
import { useAppStore, waitForHydration } from '@/store/persist'


export const handlers = [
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
    if (users.find((user) => user.email === email)) {
      return HttpResponse.json(
        { message: '登录成功' },
        { status: 200 }
      )
    }
    return HttpResponse.json(
      { message: '用户不存在' },
      { status: 401 }
    )
  })
]