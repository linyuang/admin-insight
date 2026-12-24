import { useState } from 'react'
import { Link } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type UserInfo } from '@/store/local'
import { sexMap, educationMap } from '@/utils/base'
import styles from '@/assets/user-card.module.scss'

interface UserCardProps {
  user: UserInfo
}

export default function UserCard({ user }: UserCardProps) {
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState(false)

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/users/delete/${user.id}`, { method: 'DELETE' })
      if (!res.ok) {
        throw new Error('删除用户失败')
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (error) => {
      console.error(error)
    },
  })

  const rows: { label: string; value: string | number }[] = [
    { label: '年龄', value: user.age },
    { label: '邮箱', value: user.email },
    { label: '手机号', value: user.phone },
    { label: '地址', value: user.address },
  ]

  return (
    <div className={`${styles.card} ${selected ? styles.selected : ''}`}>
      <label className={styles['select-label']}>
        <input
          type="checkbox"
          checked={selected}
          onChange={(e) => setSelected(e.target.checked)}
        />
        选中
      </label>
      <div className={styles.header}>
        <h3 className={styles.name}>{user.name}</h3>
        <span className={styles.badge}>{user.sex !== null ? sexMap[user.sex] : '未知'}</span>
        <span className={styles.badge}>{user.education !== null ? educationMap[user.education] : '未知'}</span>
      </div>
      <dl className={styles.info}>
        {rows.map((row) => (
          <div className={styles.item} key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      {user.job ? <p className={styles.introduction}>工作单位：{user.job}</p> : null}
      <p className={styles.introduction}>{user.introduction}</p>
      <div className={styles.footer}>
        <span>ID: {user.id}</span>
        <span>{new Date(user.createTime).toLocaleString()}</span>
      </div>
      <div className={styles.actions}>
        <Link to={`/users/${user.id}/edit`} className={styles.edit}>
          修改
        </Link>
        <button
          type="button"
          className={styles.delete}
          onClick={() => deleteMutation.mutate()}
          disabled={deleteMutation.isPending}
        >
          {deleteMutation.isPending ? '删除中...' : '删除'}
        </button>
      </div>
    </div>
  )
}