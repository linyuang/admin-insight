import { type UserInfo } from '@/store/local'
import { sexMap, educationMap } from '@/utils/base'
import styles from '@/assets/user-card.module.scss'

interface UserCardProps {
  user: UserInfo;
}

export default function UserCard({ user }: UserCardProps) {
  const rows: { label: string; value: string | number }[] = [
    { label: '年龄', value: user.age },
    { label: '邮箱', value: user.email },
    { label: '工作单位', value: user.job },
    { label: '手机号', value: user.phone },
    { label: '地址', value: user.address },
    { label: '微信号', value: user.wechat },
  ]

  return (
    <div className={styles.card}>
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
      <p className={styles.introduction}>{user.introduction}</p>
      <div className={styles.footer}>
        <span>ID: {user.id}</span>
        <span>{new Date(user.createTime).toLocaleString()}</span>
      </div>
    </div>
  )
}