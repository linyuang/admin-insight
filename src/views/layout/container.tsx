
import type { ReactNode } from 'react'
import { createContext, useEffect, useContext, useState } from 'react'
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import Header from './header'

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
      <SidebarProvider>
        <AppSidebar />
        <main className="w-full flex-1">
          <div className='flex flex-row items-center'>
            <SidebarTrigger className='mr-4' />
            <Header />
          </div>
          {children}
        </main>
      </SidebarProvider>
    </ThemeContext>
  )
}