import Switch from '@/views/components/switch';
import { useGlobalStore } from '@/store/global';
import styles from '@/assets/header.module.scss';

interface HeaderProps {
  className?: string;
}

export default function Header({ className }: HeaderProps) {
  const { theme, setLight, setDark } = useGlobalStore();
  const handleChange = (checked: boolean) => {
    if (checked) {
      setLight();
    } else {
      setDark();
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