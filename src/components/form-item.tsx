import { type ReactNode } from 'react'
import { ErrorMessage } from 'react-hook-form';
import type { FieldValues, Control, FieldPath } from 'react-hook-form';
import styles from '@/assets/form-item.module.scss'


interface Props<T extends FieldValues> {
  label: string
  field: FieldPath<T>
  control: Control<T>
  children: ReactNode
}

function getErrorMessage(message: string, field: string) {
  return message || `${field} 校验未通过`;
}

export default function FormItem<T extends FieldValues>(props: Props<T>) {
  const { label, field, control, children } = props
  const errorId = `${field}-error`

  return (
    <div className={styles.formItem}>
      <label className={styles.label}>{label}</label>
      <div className={styles.container}>
        {children}
        <ErrorMessage
          name={field}
          control={control}
          render={({ message }) => (
            <p id={errorId} className={styles.error} role="alert">
              {getErrorMessage(message, field)}
            </p>
          )}
        />
      </div>
    </div>
  )
}