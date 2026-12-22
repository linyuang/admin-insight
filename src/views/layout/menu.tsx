import type { ReactNode } from 'react'
import { useGlobalStore } from '@/store/global';
import styles from '@/assets/menu.module.scss';

interface MenuProps {
  children?: ReactNode;
}

export default function Menu({ children }: MenuProps) {
  const { isCollapsed } = useGlobalStore();
  const menuClassName = [styles.menu]
  if (isCollapsed) {
    menuClassName.push(styles.collapsed)
  }
  return (
    <div className={menuClassName.join(' ')}>
      <div className={styles.container}>
        <h1>Menu</h1>
        {children ?? null}
      </div>
    </div>
  )
}