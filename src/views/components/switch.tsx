import styles from '@/assets/switch.module.scss'

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  round?: boolean;
}

export default function Switch({ checked, onChange, round = true }: SwitchProps) {
  const sliderClass = [styles.slider]
  if (round) {
    sliderClass.push(styles.round)
  }
  return (
    <label className={styles.switch}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <div className={sliderClass.join(' ')}></div>
    </label>
  )
}
