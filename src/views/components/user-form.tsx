import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import type { UserInfo } from '@/store/local'
import FormItem from '@/components/form-item'
import SexSelect from '@/views/components/sex-select'
import EducationSelect from '@/views/components/education-select'
import styles from '@/assets/add-user.module.scss'

export type UserFormValues = Omit<UserInfo, 'id' | 'createTime' | 'updateTime'>

interface UserFormProps {
  defaultValues?: Partial<UserFormValues>
  submitText?: string
  submitFn: (data: UserFormValues) => Promise<void>
  onSuccess?: () => void
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^1[3-9]\d{9}$/

export default function UserForm({ defaultValues, submitText = '提交', submitFn, onSuccess }: UserFormProps) {
  const { register, control, handleSubmit, reset } = useForm<UserFormValues>({
    defaultValues: { sex: null, education: null, ...defaultValues },
  })

  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string }>()

  // 编辑场景下默认值是异步水合后传入的，需要手动重置表单
  useEffect(() => {
    if (defaultValues) {
      reset({ sex: null, education: null, ...defaultValues })
    }
  }, [defaultValues, reset])

  const onSubmit = handleSubmit(async (data) => {
    setPending(true)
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
    } finally {
      setPending(false)
    }
  })

  return (
    <form className={styles['add-user']} onSubmit={onSubmit} noValidate>
      <FormItem label="姓名" field="name" control={control}>
        <input type="text" {...register('name', { required: { value: true, message: '请输入姓名' } })} />
      </FormItem>
      <FormItem label="年龄" field="age" control={control}>
        <input
          type="text"
          {...register('age', {
            required: { value: true, message: '请输入年龄' },
            setValueAs: (value) => (value === '' ? undefined : Number(value)),
            validate: (value) => {
              if (typeof value !== 'number' || Number.isNaN(value)) return '年龄需为数字'
              if (value <= 0 || value > 200) return '年龄需在 1-200 之间'
              return true
            },
          })}
        />
      </FormItem>
      <FormItem label="邮箱" field="email" control={control}>
        <input
          type="text"
          {...register('email', {
            required: { value: true, message: '请输入邮箱' },
            pattern: { value: EMAIL_PATTERN, message: '邮箱格式不正确' },
          })}
        />
      </FormItem>
      <FormItem label="手机号" field="phone" control={control}>
        <input
          type="text"
          {...register('phone', {
            required: { value: true, message: '请输入手机号' },
            pattern: { value: PHONE_PATTERN, message: '手机号格式不正确' },
          })}
        />
      </FormItem>
      <FormItem label="性别" field="sex" control={control}>
        <Controller
          name="sex"
          control={control}
          rules={{ validate: (value) => (value !== null && value !== undefined) || '请选择性别' }}
          render={({ field }) => <SexSelect value={field.value} onChange={field.onChange} />}
        />
      </FormItem>
      <FormItem label="学历" field="education" control={control}>
        <Controller
          name="education"
          control={control}
          rules={{ validate: (value) => (value !== null && value !== undefined) || '请选择学历' }}
          render={({ field }) => <EducationSelect value={field.value} onChange={field.onChange} />}
        />
      </FormItem>
      <FormItem label="工作单位" field="job" control={control}>
        <input type="text" {...register('job')} />
      </FormItem>
      <FormItem label="介绍" field="introduction" control={control}>
        <input type="text" {...register('introduction')} />
      </FormItem>
      <FormItem label="地址" field="address" control={control}>
        <input type="text" {...register('address')} />
      </FormItem>
      <FormItem label="微信号" field="wechat" control={control}>
        <input type="text" {...register('wechat')} />
      </FormItem>

      {feedback && (
        <p className={feedback.type === 'success' ? styles['submit-success'] : styles['submit-error']} role="status">
          {feedback.text}
        </p>
      )}
      <button type="submit" disabled={pending}>
        {pending ? '提交中...' : submitText}
      </button>
    </form>
  )
}