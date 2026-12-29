// 编辑弹窗的校验规则：只允许编辑这 10 个字段，
// 其余字段（年龄/性别/学历/工作单位/地址/微信号/头像等）在更新时原样保留。
// 校验规则与 user-schema 保持一致，前端 zodResolver 与 mock 的 PUT 接口共用。
import * as z from 'zod/mini'
import { EMAIL_PATTERN } from '@/utils/base'
import { PHONE_PATTERN } from '@/lib/user-schema'

export const editUserSchema = z.object({
  name: z
    .string('请输入姓名')
    .check(z.trim())
    .check(z.minLength(1, '请输入姓名'))
    .check(z.maxLength(20, '姓名长度不能超过 20 个字符')),
  email: z
    .string('请输入邮箱')
    .check(z.trim())
    .check(z.minLength(1, '请输入邮箱'))
    .check(z.regex(EMAIL_PATTERN, '邮箱格式不正确')),
  phone: z
    .string('请输入手机号')
    .check(z.trim())
    .check(z.minLength(1, '请输入手机号'))
    .check(z.regex(PHONE_PATTERN, '手机号格式不正确')),
  role: z.union(
    [z.literal('admin'), z.literal('editor'), z.literal('viewer')],
    '角色取值不合法'
  ),
  status: z.union(
    [z.literal('active'), z.literal('disabled')],
    '状态取值不合法'
  ),
  dept: z.string('请输入部门').check(z.trim()).check(z.maxLength(50, '部门不能超过 50 个字符')),
  joinedAt: z
    .string('入职时间不合法')
    .check(z.trim())
    .check(z.minLength(1, '入职时间不能为空')),
  city: z.string('请输入城市').check(z.trim()).check(z.maxLength(50, '城市不能超过 50 个字符')),
  bio: z
    .string('请输入简介')
    .check(z.trim())
    .check(z.maxLength(200, '简介不能超过 200 个字符')),
  tags: z
    .array(
      z.string().check(z.trim()).check(z.maxLength(20, '单个标签不能超过 20 个字符')),
      '标签需为字符串数组'
    )
    .check(z.maxLength(10, '标签最多 10 个')),
})

export type EditUserFormValues = z.infer<typeof editUserSchema>