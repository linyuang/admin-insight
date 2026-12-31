// 使用 zod/mini 入口，摇树优化，只打包实际用到的校验逻辑（体积更小）。
// 注意：mini 的字符串/数字实例只保留 .check() 方法，
// 其余能力（trim、高低边界、正则等）都通过顶层 check 工厂函数配合 .check() 使用。
// 校验规则前后端共用：
// - 前端通过 zodResolver 提供给 react-hook-form，做表单校验
// - mock 层的 /api/users/add 与 /api/users/update/:id 复用同一套规则做入参校验
// - userFormSchema 覆盖 UserInfo 中由客户端提供/维护的字段（id/createTime/updateTime 由系统生成，不做校验）
import * as z from 'zod/mini'
import { EMAIL_PATTERN, UNKNOWN_VALUE } from '@/utils/base'

export const PHONE_PATTERN = /^1[3-9]\d{9}$/

export const userFormSchema = z.object({
  name: z
    .string('请输入姓名')
    .check(z.trim())
    .check(z.minLength(1, '请输入姓名'))
    .check(z.maxLength(20, '姓名长度不能超过 20 个字符')),
  age: z
    .number('年龄需为数字')
    .check(z.gte(1, '年龄需在 1-200 之间'))
    .check(z.lte(200, '年龄需在 1-200 之间')),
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
  sex: z.union([z.literal(0), z.literal(1), z.literal(UNKNOWN_VALUE)], '请选择性别'),
  education: z.union(
    [
      z.literal(0),
      z.literal(1),
      z.literal(2),
      z.literal(3),
      z.literal(4),
      z.literal(5),
      z.literal(6),
      z.literal(7),
      z.literal(UNKNOWN_VALUE),
    ],
    '请选择学历'
  ),
  job: z.string().check(z.trim()).check(z.maxLength(50, '工作单位不能超过 50 个字符')),
  bio: z
    .string()
    .check(z.trim())
    .check(z.maxLength(200, '个人简介不能超过 200 个字符')),
  address: z.string().check(z.trim()).check(z.maxLength(100, '地址不能超过 100 个字符')),
  wechat: z.string().check(z.trim()).check(z.maxLength(50, '微信号不能超过 50 个字符')),
  role: z.union(
    [z.literal('admin'), z.literal('editor'), z.literal('viewer')],
    '角色取值不合法'
  ),
  status: z.union(
    [z.literal('active'), z.literal('disabled')],
    '状态取值不合法'
  ),
  dept: z.string().check(z.trim()).check(z.maxLength(50, '部门不能超过 50 个字符')),
  joinedAt: z
    .string('入职时间不合法')
    .check(z.trim())
    .check(z.minLength(1, '入职时间不能为空')),
  city: z.string().check(z.trim()).check(z.maxLength(50, '城市不能超过 50 个字符')),
  tags: z
    .array(
      z.string().check(z.trim()).check(z.maxLength(20, '单个标签不能超过 20 个字符')),
      '标签需为字符串数组'
    )
    .check(z.maxLength(10, '标签最多 10 个')),
  avatar: z.string().check(z.trim()).check(z.maxLength(500, '头像地址不能超过 500 个字符')),
})

export type UserFormValues = z.infer<typeof userFormSchema>