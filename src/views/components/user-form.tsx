import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { userFormSchema, type UserFormValues } from '@/lib/user-schema'
import FormItem from '@/components/form-item'
import SexSelect from '@/views/components/sex-select'
import EducationSelect from '@/views/components/education-select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import styles from '@/assets/add-user.module.scss'

export type { UserFormValues }

interface UserFormProps {
  defaultValues?: Partial<UserFormValues>
  submitText?: string
  submitFn: (data: UserFormValues) => Promise<void>
  onSuccess?: () => void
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
    defaultValues: { sex: null, education: null, ...defaultValues },
  })

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string }>()

  // 编辑场景下默认值是异步水合后传入的，需要手动重置表单
  useEffect(() => {
    if (defaultValues) {
      reset({ sex: null, education: null, ...defaultValues })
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
      <FormItem label="介绍" field="introduction" control={control}>
        <Input type="text" aria-invalid={!!errors.introduction} {...register('introduction')} />
      </FormItem>
      <FormItem label="地址" field="address" control={control}>
        <Input type="text" aria-invalid={!!errors.address} {...register('address')} />
      </FormItem>
      <FormItem label="微信号" field="wechat" control={control}>
        <Input type="text" aria-invalid={!!errors.wechat} {...register('wechat')} />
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