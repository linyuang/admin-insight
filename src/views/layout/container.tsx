
import type { ReactNode } from 'react'
import { useGlobalStore } from '@/store/global';
import styles from '@/assets/container.module.scss';
import Header from './header'
import Menu from './menu'

interface ContainerProps {
  children: ReactNode;
}
export default function Container({ children }: ContainerProps) {
  const { isCollapsed, setIsCollapsed } = useGlobalStore();
  return (
    <div className={styles.container}>
      <Header className={styles.header} />
      <div className={styles.main}>
        <Menu />
        <div className={styles.children}>
          {children}
          <div
            className={styles.collapsed}
            onClick={() => setIsCollapsed(!isCollapsed)}>
            <span>{isCollapsed ? '展开' : '收起'}</span>
          </div>
        </div>
      </ div>
    </div>
  )
}