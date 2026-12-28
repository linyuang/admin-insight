import DiySelect from "@/components/diy-select";
import { roleMap } from "@/utils/base";
import type { Role } from "@/lib/type";

interface RoleSelectProps {
  value: Role;
  onChange: (value: Role) => void;
}

const roleValues: Role[] = ['admin', 'editor', 'viewer'];

type Options = { label: string, value: Role }[];
const roleOptions: Options = roleValues.map((value) => ({
  label: roleMap[value],
  value
}));

export default function RoleSelect({ value, onChange }: RoleSelectProps) {
  return (
    <DiySelect options={roleOptions} value={value} onChange={onChange} />
  )
}