// 基于 shadcn Select（@base-ui/react）封装的下拉组件
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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

// base-ui Select 用 null 表示「未选中」，因此业务上所有选项值都不使用 null
// （「未知」「全部」这类选项统一用 -1，见 UNKNOWN_VALUE）。

export default function DiySelect<T>({
  options,
  value,
  onChange,
  placeholder = "请选择",
  disabled = false,
  name,
  className,
}: SelectProps<T>) {
  // value 为 null 时表示未选中，SelectValue 会渲染 placeholder
  const current = value === null || value === undefined ? null : String(value)

  // base-ui 只有在拿到 items 时，SelectValue 才会渲染选中项的 label 而非原始 value，
  // 因此这里把 options 转成 items（value 与 SelectItem 的 value 保持一致，均为字符串）
  const items = options.map((option) => ({
    label: option.label,
    value: String(option.value),
  }))

  const handleChange = (next: unknown) => {
    const key = String(next)
    const option = options.find((item) => String(item.value) === key)
    if (option) {
      onChange(option.value)
    }
  }

  return (
    <Select name={name} value={current} items={items} onValueChange={handleChange} disabled={disabled}>
      <SelectTrigger className={className ? `w-full ${className}` : "w-full"}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem
            key={String(option.value)}
            value={String(option.value)}
            disabled={option.disabled}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}