import DiySelect from "@/components/diy-select";
import { statusMap } from "@/utils/base";
import type { UserStatus } from "@/lib/type";

interface StatusSelectProps {
  value: UserStatus;
  onChange: (value: UserStatus) => void;
}

const statusValues: UserStatus[] = ['active', 'disabled'];

type Options = { label: string, value: UserStatus }[];
const statusOptions: Options = statusValues.map((value) => ({
  label: statusMap[value],
  value
}));

export default function StatusSelect({ value, onChange }: StatusSelectProps) {
  return (
    <DiySelect options={statusOptions} value={value} onChange={onChange} />
  )
}