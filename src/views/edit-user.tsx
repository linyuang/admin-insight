import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { UserInfo } from '@/lib/type'
import { editUserSchema, type EditUserFormValues } from '@/lib/edit-user-schema'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import FormItem from '@/components/form-item'
import RoleSelect from '@/views/components/role-select'
import StatusSelect from '@/views/components/status-select'
import DatePicker from '@/views/components/date-picker'
import { cn } from "@/lib/utils"

interface EditUserDialogProps {
  // 待编辑的用户；为 null 时弹窗关闭
  user: UserInfo | null
  // 保存回调，抛出异常时弹窗内展示错误，不关闭
  submitFn: (values: EditUserFormValues) => Promise<void>
  // 正在提交中（由父级的 mutation 状态驱动）
  isSubmitting?: boolean
  onOpenChange: (open: boolean) => void
}

// 只提取弹窗可编辑的 10 个字段，其余字段在更新时保持不变
function toEditableValues(user: UserInfo): EditUserFormValues {
  return {
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    dept: user.dept,
    joinedAt: user.joinedAt,
    city: user.city,
    bio: user.bio,
    tags: user.tags,
  }
}

export default function EditUserDialog({
  user,
  submitFn,
  isSubmitting = false,
  onOpenChange,
}: EditUserDialogProps) {
  const open = user !== null
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditUserFormValues>({
    resolver: zodResolver(editUserSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '', email: '', phone: '',
      role: 'viewer',
      status: 'active',
      dept: '', joinedAt: '', city: '', bio: '',
      tags: [],
    },
  })

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string }>()

  // 每次打开或切换编辑目标时（由父级通过 key 重新挂载），把用户数据回填到表单
  useEffect(() => {
    if (user) {
      reset(toEditableValues(user))
    }
  }, [user, reset])

  const onSubmit = handleSubmit(async (values) => {
    setFeedback(undefined)
    try {
      await submitFn(values)
      setFeedback({ type: 'success', text: '保存成功' })
      onOpenChange(false)
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : '保存失败，请稍后重试',
      })
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>编辑用户</DialogTitle>
          <DialogDescription>
            编辑「{user?.name}」的资料，年龄/性别等字段保持不变。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <FormItem label="姓名" field="name" control={control}>
              <Input type="text" aria-invalid={!!errors.name} {...register('name')} />
            </FormItem>
            <FormItem label="邮箱" field="email" control={control}>
              <Input type="text" aria-invalid={!!errors.email} {...register('email')} />
            </FormItem>
            <FormItem label="手机" field="phone" control={control}>
              <Input type="text" aria-invalid={!!errors.phone} {...register('phone')} />
            </FormItem>
            <FormItem label="角色" field="role" control={control}>
              <Controller
                name="role"
                control={control}
                render={({ field }) => <RoleSelect value={field.value} onChange={field.onChange} />}
              />
            </FormItem>
            <FormItem label="状态" field="status" control={control}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => <StatusSelect value={field.value} onChange={field.onChange} />}
              />
            </FormItem>
            <FormItem label="部门" field="dept" control={control}>
              <Input type="text" aria-invalid={!!errors.dept} {...register('dept')} />
            </FormItem>
            <FormItem label="入职日期" field="joinedAt" control={control}>
              <Controller
                name="joinedAt"
                control={control}
                render={({ field }) => <DatePicker value={field.value} onChange={field.onChange} />}
              />
            </FormItem>
            <FormItem label="城市" field="city" control={control}>
              <Input type="text" aria-invalid={!!errors.city} {...register('city')} />
            </FormItem>
            <FormItem label="简介" field="bio" control={control}>
              <Input type="text" aria-invalid={!!errors.bio} {...register('bio')} />
            </FormItem>
            <FormItem label="标签" field="tags" control={control}>
              <Controller
                name="tags"
                control={control}
                render={({ field }) => (
                  <Input
                    type="text"
                    value={field.value?.join(', ') ?? ''}
                    placeholder="多个标签用英文逗号分隔"
                    aria-invalid={!!errors.tags}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value
                          .split(',')
                          .map((item) => item.trim())
                          .filter((item) => item !== '')
                      )
                    }
                  />
                )}
              />
            </FormItem>
          </div>

          {feedback && (
            <p
              role="status"
              className={cn(
                'mt-2 rounded-md px-3 py-2 text-sm',
                feedback.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-600'
                  : 'bg-destructive/10 text-destructive'
              )}
            >
              {feedback.text}
            </p>
          )}
          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? '保存中...' : '保存'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}