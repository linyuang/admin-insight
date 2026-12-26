
import type { ReactNode } from 'react'
import { createContext, useEffect, useContext, useState } from 'react'
import { useGlobalStore } from '@/store/global';
import styles from '@/assets/container.module.scss';
import Header from './header'
import Menu from './menu'

interface ContainerProps {
  children: ReactNode;
}

type Theme = 'light' | 'dark' | 'system'

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeStore>({
  theme: 'system',
  setTheme: () => null
})

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

export default function Container({ children }: ContainerProps) {
  const { isCollapsed, setIsCollapsed } = useGlobalStore();
  const [theme, setTheme] = useState<Theme>('system')

  const provider = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem('theme', theme)
      setTheme(theme)
    }
  }

  // 挂载后再修改类名
  useEffect(() => {
    const trueTheme = theme === 'dark' || window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    // 如果真正主题是深色就强制设置dark类，否则去除dark类
    window.document.documentElement.classList.toggle('dark', trueTheme === 'dark')
  }, [theme])

  return (
    <ThemeContext value={provider}>
      <div className={styles.container}>
        <Header className={styles.header} />
        <div className={styles.main}>
          <Menu />
          <div className={styles.children}>
            {children}
            <div
              className={`${styles.collapsed} hover:bg-sky-700`}
              onClick={() => setIsCollapsed(!isCollapsed)}>
              <span>{isCollapsed ? '展开' : '收起'}</span>
            </div>
          </div>
        </ div>
      </div>
    </ThemeContext>
  )
}