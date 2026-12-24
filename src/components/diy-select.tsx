// 下拉选组件
import { type ChangeEvent } from 'react'
import styles from '@/assets/select.module.scss'

interface SelectOption<T> {
  label: string
  value: T
  disabled?: boolean
}

interface SelectProps<T> {
  // 选项数组
  options: SelectOption<T>[]
  // 当前选中值
  value: T | null
  // 设置值方法，选中某个选项时触发
  onChange: (value: T) => void
  // 未选中任何选项时展示的占位文案
  placeholder?: string
  // 是否禁用
  disabled?: boolean
  // 表单 name 属性
  name?: string
  // 附加样式类
  className?: string
}

export default function DiySelect<T>({
  options,
  value,
  onChange,
  placeholder = '请选择',
  disabled = false,
  name,
  className,
}: SelectProps<T>) {
  const current = value === null || value === undefined ? '' : String(value)
  const keys = options.map((option) => String(option.value))

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const key = event.target.value
    const option = options.find((item) => String(item.value) === key)
    if (option) {
      onChange(option.value)
    }
  }

  return (
    <select
      name={name}
      className={className ? `${styles.select} ${className}` : styles.select}
      value={current}
      onChange={handleChange}
      disabled={disabled}
    >
      {!keys.includes(current) && (
        <option value="" disabled hidden>
          {placeholder}
        </option>
      )}
      {options.map((option) => (
        <option
          key={String(option.value)}
          value={String(option.value)}
          disabled={option.disabled}
        >
          {option.label}
        </option>
      ))}
    </select>
  )
}