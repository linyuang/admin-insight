import type { Sex, Education, Role, UserStatus } from '@/lib/type'

// 性别/学历的「未知」取值，也是各下拉「全部」筛选项的取值。
// 不用 null：base-ui Select 内部用 null 表示「未选中」，与选项值冲突。
export const UNKNOWN_VALUE = -1

export const sexMap: Record<Sex, string> = {
  0: '男',
  1: '女',
  [UNKNOWN_VALUE]: '未知',
}

export const educationMap: Record<Education, string> = {
  0: '小学',
  1: '初中',
  2: '高中',
  3: '大专',
  4: '本科',
  5: '硕士',
  6: '博士',
  7: '其他',
  [UNKNOWN_VALUE]: '未知',
}

export const sexValues: Sex[] = [0, 1, UNKNOWN_VALUE]
export const educationValues: Education[] = [0, 1, 2, 3, 4, 5, 6, 7, UNKNOWN_VALUE]

export const roleValues: Role[] = ['admin', 'editor', 'viewer']
export const roleMap: Record<Role, string> = {
  admin: '管理员',
  editor: '编辑',
  viewer: '查看者',
}

export const statusValues: UserStatus[] = ['active', 'disabled']
export const statusMap: Record<UserStatus, string> = {
  active: '启用',
  disabled: '禁用',
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/