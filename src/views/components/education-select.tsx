import DiySelect from "@/components/diy-select";
import { educationMap } from "@/utils/base";
import { type Education } from "@/store/local";

interface EducationSelectProps {
  value: Education;
  onChange: (value: Education) => void;
};

const educationValues: Education[] = [0, 1, 2, 3, 4, 5, 6, 7, null];

type Options = { label: string, value: Education }[];
const educationOptions: Options = educationValues.reduce<Options>((prev, value) => {
  if (value === null) {
    prev.push({
      label: educationMap['null'],
      value
    })
    return prev
  }
  prev.push({
    label: educationMap[value],
    value
  })
  return prev
}, []);

export default function EducationSelect({ value, onChange }: EducationSelectProps) {
  return (
    <DiySelect options={educationOptions} value={value} onChange={onChange} />
  )
}
