import DiySelect from "@/components/diy-select";
import { educationMap, educationValues } from "@/utils/base";
import type { Education } from "@/lib/type";

interface EducationSelectProps {
  value: Education;
  onChange: (value: Education) => void;
};

type Options = { label: string, value: Education }[];

const educationOptions: Options = educationValues.map((value) => ({
  label: educationMap[value],
  value
}));

export default function EducationSelect({ value, onChange }: EducationSelectProps) {
  return (
    <DiySelect options={educationOptions} value={value} onChange={onChange} />
  )
}