import type { Role, UserInfo, UserLog, UserStatus } from '@/lib/type'
import { isBelongTo } from '@/lib/utils'
import { getRandomId } from '@/utils/method'
import { useAppStore } from '@/store/persist'
import { roleMap, roleValues, statusMap, statusValues } from '@/utils/base'

// 抽离封装的用户操作日志写入逻辑：生成一条 UserLog 并追加到持久化 store
export function writeUserLog(userId: UserLog['userId'], action: string): UserLog {
  const log: UserLog = {
    id: getRandomId(),
    userId,
    action,
    at: new Date().toISOString(),
  }
  useAppStore.getState().addUserLog(log)
  return log
}

// 编辑弹窗允许修改的字段：字段 key -> 展示名 & 值格式化
const editableFields: {
  key: keyof UserInfo
  label: string
  format?: (value: UserInfo[keyof UserInfo]) => string
}[] = [
    { key: 'name', label: '姓名' },
    { key: 'email', label: '邮箱' },
    { key: 'phone', label: '手机' },
    {
      key: 'role', label: '角色', format: (value) => {
        if (!isBelongTo<Role>(value, roleValues)) return ''
        return roleMap[value]
      }
    },
    {
      key: 'status', label: '状态', format: (value) => {
        if (!isBelongTo<UserStatus>(value, statusValues)) return ''
        return statusMap[value]
      }
    },
    { key: 'dept', label: '部门' },
    { key: 'joinedAt', label: '入职日期' },
    { key: 'city', label: '城市' },
    { key: 'bio', label: '简介' },
    {
      key: 'tags', label: '标签', format: (value): string => {
        if (!isBelongTo<string>(value, (item) => typeof item === 'string')) return ''
        return value.join(', ')
      }
    },
  ]

// 对比修改前后的用户，返回变更描述数组，如「角色：编辑 -> 管理员」
export function diffUserChanges(prev: UserInfo, next: UserInfo): string[] {
  return editableFields.flatMap(({ key, label, format }) => {
    const oldValue = prev[key]
    const newValue = next[key]
    // 数组（如 tags）按内容比较，避免因新数组引用不同而误判为变更
    const isSame = Array.isArray(oldValue) && Array.isArray(newValue)
      ? oldValue.join('\u0000') === newValue.join('\u0000')
      : oldValue === newValue
    if (isSame) return []
    const formatValue = (value: UserInfo[keyof UserInfo]) =>
      (format ? format(value) : String(value ?? ''))
    return [`${label}：${formatValue(oldValue)} -> ${formatValue(newValue)}`]
  })
}