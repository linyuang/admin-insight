import Switch from '@/views/components/switch';
import styles from '@/assets/header.module.scss';
import { useTheme } from '@/views/layout/container';

interface HeaderProps {
  className?: string;
}

export default function Header({ className }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const handleChange = (checked: boolean) => {
    if (checked) {
      setTheme('light');
    } else {
      setTheme('dark');
    }
  }
  const headerClassName = [styles.header]
  if (className) {
    headerClassName.push(className)
  }
  return (
    <div className={headerClassName.join(' ')}>
      <h1>Header</h1>
      <Switch checked={theme === 'light'} onChange={handleChange}></Switch>
    </div>
  )
}