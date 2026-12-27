import * as z from 'zod/mini'
import { EMAIL_PATTERN } from '@/utils/base'

export const loginSchema = z.object({
  email: z
    .string('请输入邮箱')
    .check(z.trim())
    .check(z.minLength(1, '请输入邮箱'))
    .check(z.regex(EMAIL_PATTERN, '邮箱格式不正确')),
  password: z.string().check(z.trim()).check(z.minLength(1, '请输入密码')),
})

export type LoginValues = z.infer<typeof loginSchema>
