// 使用 zod/mini 入口，摇树优化，只打包实际用到的校验逻辑（体积更小）。
// 注意：mini 的字符串/数字实例只保留 .check() 方法，
// 其余能力（trim、高低边界、正则等）都通过顶层 check 工厂函数配合 .check() 使用。
// 校验规则前后端共用：
// - 前端通过 zodResolver 提供给 react-hook-form，做表单校验
// - mock 层的 /api/users/add 与 /api/users/update/:id 复用同一套规则做入参校验
import * as z from 'zod/mini'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^1[3-9]\d{9}$/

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
  sex: z.union([z.literal(0), z.literal(1), z.null()], '请选择性别'),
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
      z.null(),
    ],
    '请选择学历'
  ),
  job: z.string().check(z.trim()).check(z.maxLength(50, '工作单位不能超过 50 个字符')),
  introduction: z
    .string()
    .check(z.trim())
    .check(z.maxLength(200, '介绍不能超过 200 个字符')),
  address: z.string().check(z.trim()).check(z.maxLength(100, '地址不能超过 100 个字符')),
  wechat: z.string().check(z.trim()).check(z.maxLength(50, '微信号不能超过 50 个字符')),
})

export type UserFormValues = z.infer<typeof userFormSchema>