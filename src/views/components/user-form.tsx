import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { userFormSchema, type UserFormValues } from '@/lib/user-schema'
import { UNKNOWN_VALUE } from '@/utils/base'
import FormItem from '@/components/form-item'
import SexSelect from '@/views/components/sex-select'
import EducationSelect from '@/views/components/education-select'
import RoleSelect from '@/views/components/role-select'
import StatusSelect from '@/views/components/status-select'
import DatePicker from '@/views/components/date-picker'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import styles from '@/assets/add-user.module.scss'
import type { UserInfo } from '@/lib/type'

export type { UserFormValues }

interface UserFormProps {
  defaultValues?: Partial<UserFormValues>
  submitText?: string
  submitFn: (data: UserFormValues) => Promise<void>
  onSuccess?: () => void
}

// 新建场景下的初始值：必填但较通用的字段（角色/状态/入职时间/标签）给默认值，
// 避免用户漏选时 schema 校验不通过；编辑时会用传入的 defaultValues 覆盖。
function buildBaseDefaultValues(): Pick<UserInfo, 'sex' | 'education' | 'role' | 'status' | 'joinedAt' | 'tags'> {
  return {
    sex: UNKNOWN_VALUE,
    education: UNKNOWN_VALUE,
    role: 'viewer',
    status: 'active',
    joinedAt: new Date().toISOString().slice(0, 10),
    tags: []
  }
}

export default function UserForm({ defaultValues, submitText = '提交', submitFn, onSuccess }: UserFormProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    mode: 'onTouched',
    defaultValues: { ...buildBaseDefaultValues(), ...defaultValues },
  })

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string }>()

  // 编辑场景下默认值是异步水合后传入的，需要手动重置表单
  useEffect(() => {
    if (defaultValues) {
      reset({ ...buildBaseDefaultValues(), ...defaultValues })
    }
  }, [defaultValues, reset])

  const onSubmit = handleSubmit(async (data) => {
    setFeedback(undefined)
    try {
      await submitFn(data)
      setFeedback({ type: 'success', text: '保存成功' })
      onSuccess?.()
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : '保存失败，请稍后重试',
      })
    }
  })

  return (
    <form className={styles['add-user']} onSubmit={onSubmit} noValidate>
      <FormItem label="姓名" field="name" control={control}>
        <Input type="text" aria-invalid={!!errors.name} {...register('name')} />
      </FormItem>
      <FormItem label="年龄" field="age" control={control}>
        <Input
          type="text"
          aria-invalid={!!errors.age}
          {...register('age', {
            setValueAs: (value) => {
              const trimmed = String(value).trim()
              return trimmed === '' ? undefined : Number(trimmed)
            },
          })}
        />
      </FormItem>
      <FormItem label="邮箱" field="email" control={control}>
        <Input type="text" aria-invalid={!!errors.email} {...register('email')} />
      </FormItem>
      <FormItem label="手机号" field="phone" control={control}>
        <Input type="text" aria-invalid={!!errors.phone} {...register('phone')} />
      </FormItem>
      <FormItem label="性别" field="sex" control={control}>
        <Controller
          name="sex"
          control={control}
          render={({ field }) => <SexSelect value={field.value} onChange={field.onChange} />}
        />
      </FormItem>
      <FormItem label="学历" field="education" control={control}>
        <Controller
          name="education"
          control={control}
          render={({ field }) => <EducationSelect value={field.value} onChange={field.onChange} />}
        />
      </FormItem>
      <FormItem label="工作单位" field="job" control={control}>
        <Input type="text" aria-invalid={!!errors.job} {...register('job')} />
      </FormItem>
      <FormItem label="介绍" field="bio" control={control}>
        <Input type="text" aria-invalid={!!errors.bio} {...register('bio')} />
      </FormItem>
      <FormItem label="地址" field="address" control={control}>
        <Input type="text" aria-invalid={!!errors.address} {...register('address')} />
      </FormItem>
      <FormItem label="微信号" field="wechat" control={control}>
        <Input type="text" aria-invalid={!!errors.wechat} {...register('wechat')} />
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
      <FormItem label="入职时间" field="joinedAt" control={control}>
        <Controller
          name="joinedAt"
          control={control}
          render={({ field }) => <DatePicker value={field.value} onChange={field.onChange} />}
        />
      </FormItem>
      <FormItem label="城市" field="city" control={control}>
        <Input type="text" aria-invalid={!!errors.city} {...register('city')} />
      </FormItem>
      <FormItem label="标签" field="tags" control={control}>
        <Input
          type="text"
          placeholder="多个标签用英文逗号分隔"
          aria-invalid={!!errors.tags}
          {...register('tags', {
            setValueAs: (value) =>
              String(value)
                .split(',')
                .map((item) => item.trim())
                .filter((item) => item !== ''),
          })}
        />
      </FormItem>
      <FormItem label="头像地址" field="avatar" control={control}>
        <Input type="text" aria-invalid={!!errors.avatar} {...register('avatar')} />
      </FormItem>

      {feedback && (
        <p className={feedback.type === 'success' ? styles['submit-success'] : styles['submit-error']} role="status">
          {feedback.text}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? '提交中...' : submitText}
      </Button>
    </form>
  )
}