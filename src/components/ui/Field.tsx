import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const controlStyles =
  "box-border w-full min-h-[46px] rounded-xl border bg-surface px-3.5 text-[15px] text-ink";

type FieldProps = { id: string; label: string; required?: boolean; hint?: string; error?: string };

function Field({ id, label, required, hint, error, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[7px]">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        {required && <span className="text-bad"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <span id={`${id}-note`} className="text-[13px] text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-note`} role="alert" className="text-[13px] font-semibold text-bad">
          {error}
        </span>
      )}
    </div>
  );
}

function controlProps({ id, hint, error, required }: FieldProps) {
  return {
    id,
    required,
    "aria-invalid": Boolean(error),
    "aria-describedby": hint || error ? `${id}-note` : undefined,
  };
}

const borderFor = (error?: string) => (error ? "border-bad" : "border-control-line");

export function TextField({
  label,
  hint,
  error,
  className = "",
  ...rest
}: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, "id">) {
  const field = { id: rest.id, label, required: rest.required, hint, error };
  return (
    <Field {...field}>
      <input {...rest} {...controlProps(field)} className={`${controlStyles} ${borderFor(error)} ${className}`} />
    </Field>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  className = "",
  ...rest
}: FieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">) {
  const field = { id: rest.id, label, required: rest.required, hint, error };
  return (
    <Field {...field}>
      <textarea
        {...rest}
        {...controlProps(field)}
        className={`${controlStyles} ${borderFor(error)} resize-y py-3 leading-normal ${className}`}
      />
    </Field>
  );
}

type SelectFieldProps = FieldProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & { options: { value: string; label: string }[] };

export function SelectField({ label, hint, error, options, className = "", ...rest }: SelectFieldProps) {
  const field = { id: rest.id, label, required: rest.required, hint, error };
  return (
    <Field {...field}>
      <select {...rest} {...controlProps(field)} className={`${controlStyles} ${borderFor(error)} ${className}`}>
        {options.map(({ value, label: text }) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </Field>
  );
}
