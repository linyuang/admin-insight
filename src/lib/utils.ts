export { cn } from "cn"

// 对象结构断言
export function isBelongTo<T extends object>(
  value: unknown,
  keys: readonly (keyof T)[]
): value is T
// 字符串联合断言
export function isBelongTo<T extends string>(
  value: unknown,
  union: readonly T[]
): value is T
export function isBelongTo<T>(
  value: unknown,
  isItem: (item: unknown) => item is T
): value is T[]
export function isBelongTo(value: unknown, list: readonly PropertyKey[] | ((item: unknown) => boolean)) {
  if (Array.isArray(value) && typeof list === 'function') {
    return value.every(list)
  }
  if (typeof value === 'string' && Array.isArray(list)) {
    return list.some((option) => option === value)
  }
  if (typeof value === 'object' && value !== null && Array.isArray(list)) {
    return list.every((key) => key in value)
  }
  return false
}