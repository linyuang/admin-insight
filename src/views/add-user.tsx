import FormItem from '@/components/form-item'
import { type UserInfo } from '@/store/local'
import { useForm, Controller } from 'react-hook-form'
import SexSelect from '@/views/components/sex-select'
import EducationSelect from '@/views/components/education-select'
import styles from '@/assets/add-user.module.scss'
import { useMutation } from '@tanstack/react-query'

type UserInfoOmit = Omit<UserInfo, 'id' | 'createTime' | 'updateTime'>
export default function AddUser() {

  const { register, control, handleSubmit } = useForm<UserInfoOmit>()

  const submitMutation = useMutation({
    mutationFn: (data: UserInfoOmit) => {
      return fetch('/api/users/add', {
        method: 'POST',
        body: JSON.stringify(data),
      })
    },
    onSuccess: () => {
      console.log('添加成功')
    },
    onError: () => {
      console.log('添加失败')
    }
  })

  const onSubmit = (data: UserInfoOmit) => {
    console.log(data)
    submitMutation.mutate(data)
  }

  return (
    <form className={styles['add-user']} onSubmit={handleSubmit(onSubmit)}>
      <FormItem label="姓名" field="name" control={control}>
        <input type="text" {...register('name', { required: { value: true, message: '请输入姓名' } })} />
      </FormItem>
      <FormItem label="年龄" field="age" control={control}>
        <input type="text" {...register('age', { required: true })} />
      </FormItem>
      <FormItem label="邮箱" field="email" control={control}>
        <input type="email" {...register('email')} />
      </FormItem>
      <FormItem label="性别" field="sex" control={control}>
        <Controller
          name="sex"
          control={control}
          render={({ field }) => (
            <SexSelect {...field} />
          )}>
        </Controller>
      </FormItem>
      <FormItem label="学历" field="education" control={control}>
        <Controller
          name="education"
          control={control}
          render={({ field }) => (
            <EducationSelect {...field} />
          )}>
        </Controller>
      </FormItem>
      <FormItem label="工作单位" field="job" control={control}>
        <input type="text" {...register('job')} />
      </FormItem>
      <FormItem label="介绍" field="introduction" control={control}>
        <input type="text" {...register('introduction')} />
      </FormItem>
      <FormItem label="手机号" field="phone" control={control}>
        <input type="text" {...register('phone')} />
      </FormItem>
      <FormItem label="地址" field="address" control={control}>
        <input type="text" {...register('address')} />
      </FormItem>
      <FormItem label="微信号" field="wechat" control={control}>
        <input type="text" {...register('wechat')} />
      </FormItem>
      <button type="submit">提交</button>
    </form>
  )
}
