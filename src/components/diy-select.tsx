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

// base-ui Select 用 null 表示「未选中」，而性别/学历需要把 null 当作一个可选项（未知）。
// 因此用哨兵字符串作为 null 值选项在组件内的内部 key，选中（或回显）时再转回真实值。
const NULL_VALUE = "__diy_select_null__"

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

  const handleChange = (next: unknown) => {
    const key = String(next)
    if (key === NULL_VALUE) {
      onChange(null as T)
      return
    }
    const option = options.find((item) => String(item.value) === key)
    if (option) {
      onChange(option.value)
    }
  }

  return (
    <Select name={name} value={current} onValueChange={handleChange} disabled={disabled}>
      <SelectTrigger className={className ? `w-full ${className}` : "w-full"}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem
            key={String(option.value)}
            value={option.value === null || option.value === undefined ? NULL_VALUE : String(option.value)}
            disabled={option.disabled}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}