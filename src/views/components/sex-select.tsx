import DiySelect from "@/components/diy-select";
import { sexMap } from "@/utils/base";
import { type Sex } from "@/store/local";

interface SexSelectProps {
  value: Sex;
  onChange: (value: Sex) => void;
}

const sexValues: Sex[] = [0, 1, null]

type Options = { label: string, value: Sex }[]

const sexOptions: Options = sexValues.reduce<Options>((prev, value) => {
  if (value === null) {
    prev.push({
      label: sexMap['null'],
      value
    })
    return prev
  }
  prev.push({
    label: sexMap[value],
    value
  })
  return prev
}, [])



export default function SexSelect({ value, onChange }: SexSelectProps) {
  return (
    <DiySelect options={sexOptions} value={value} onChange={onChange} />
  )
}
