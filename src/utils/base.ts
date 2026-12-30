import type { Sex, Education, Role, UserStatus, NullableRecord } from '@/lib/type'

export const sexMap: NullableRecord<Sex, string> = {
  0: '男',
  1: '女',
  null: '未知',
}

export const educationMap: NullableRecord<Education, string> = {
  0: '小学',
  1: '初中',
  2: '高中',
  3: '大专',
  4: '本科',
  5: '硕士',
  6: '博士',
  7: '其他',
  null: '未知',
}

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