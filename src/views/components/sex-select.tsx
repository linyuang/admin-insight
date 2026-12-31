import DiySelect from "@/components/diy-select";
import { sexMap, sexValues } from "@/utils/base";
import type { Sex } from "@/lib/type";

interface SexSelectProps {
  value: Sex;
  onChange: (value: Sex) => void;
}

type Options = { label: string, value: Sex }[]

const sexOptions: Options = sexValues.map((value) => ({
  label: sexMap[value],
  value
}))

export default function SexSelect({ value, onChange }: SexSelectProps) {
  return (
    <DiySelect options={sexOptions} value={value} onChange={onChange} />
  )
}