import { useState } from 'react'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { CalendarIcon } from 'lucide-react'
import { cn } from 'cn'

interface DatePickerProps {
  // 受控值，形如 YYYY-MM-DD（兼容携带时分秒的完整时间戳）
  value?: string
  placeholder?: string
  onChange: (value: string) => void
}

// 时区安全：直接取年月日拼接，避免 toISOString 的 UTC 偏移导致日期跳变
function formatDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 从 YYYY-MM-DD（或带时间的时间戳前缀）解析为本地日期对象
function parseDate(value?: string) {
  if (!value) return undefined
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return undefined
  const [, year, month, day] = match
  return new Date(Number(year), Number(month) - 1, Number(day))
}

export default function DatePicker({ value, placeholder = '请选择日期', onChange }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const date = parseDate(value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="w-full justify-between pl-2.5 font-normal"
          />
        }
      >
        <span className={cn('line-clamp-1', !date && 'text-muted-foreground')}>
          {date ? formatDate(date) : placeholder}
        </span>
        <CalendarIcon className="pointer-events-none size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent side="bottom" sideOffset={4} align="start" className="w-fit p-1">
        <Calendar
          mode="single"
          selected={date}
          onSelect={(next) => {
            onChange(next ? formatDate(next) : '')
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}