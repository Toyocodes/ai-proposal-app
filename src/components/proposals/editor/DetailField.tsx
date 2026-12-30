import { TextAreaField, TextField } from "@/components/ui/Field";
import type { Placeholder } from "@/lib/proposals/placeholders";

const EXAMPLES: Partial<Record<Placeholder["field"], string>> = {
  proposed_timeline: "e.g. 6 weeks",
  estimated_pricing: "e.g. 5,000 USD",
};

type DetailFieldProps = {
  id: string;
  placeholder: Placeholder;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onEnter?: () => void;
};

/** The box for one detail, such as the price. The side panel and the section editor both use it. */
export function DetailField({ placeholder: { field, label }, onChange, onEnter, ...rest }: DetailFieldProps) {
  const shared = { ...rest, label, onChange: (event: { target: { value: string } }) => onChange(event.target.value) };
  return field in EXAMPLES ? (
    <TextField
      {...shared}
      maxLength={500}
      placeholder={EXAMPLES[field]}
      onKeyDown={onEnter && ((event) => event.key === "Enter" && onEnter())}
    />
  ) : (
    <TextAreaField {...shared} maxLength={10_000} rows={3} />
  );
}
