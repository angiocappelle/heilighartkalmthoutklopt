import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { DateField } from "@/components/ui/date-field";
import { cn } from "@/lib/utils";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
};

export function Input({
  id,
  label,
  hint,
  error,
  leftIcon,
  rightIcon,
  className,
  disabled,
  type,
  value,
  defaultValue,
  name,
  required,
  onChange,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const message = error || hint;
  const messageId = message ? `${inputId}-message` : undefined;
  const fieldClass = cn(
    "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink shadow-soft placeholder:text-muted",
    "transition-colors duration-200 focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none",
    "disabled:cursor-not-allowed disabled:bg-chip disabled:opacity-70",
    leftIcon && "pl-10",
    rightIcon && "pr-10",
    error && "border-danger focus:border-danger focus:ring-danger",
    className,
  );

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
        </label>
      ) : null}
      <div className="relative">
        {leftIcon ? (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden>
            {leftIcon}
          </span>
        ) : null}
        {type === "date" ? (
          <DateField
            id={inputId}
            name={name}
            value={typeof value === "string" ? value : undefined}
            defaultValue={typeof defaultValue === "string" ? defaultValue : undefined}
            required={required}
            disabled={disabled}
            className={fieldClass}
            onChange={(iso) => onChange?.({ target: { value: iso } } as never)}
          />
        ) : (
          <input
            id={inputId}
            name={name}
            type={type}
            value={value}
            defaultValue={defaultValue}
            required={required}
            disabled={disabled}
            onChange={onChange}
            aria-invalid={error ? true : undefined}
            aria-describedby={messageId}
            className={fieldClass}
            {...props}
          />
        )}
        {rightIcon ? (
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-hidden>
            {rightIcon}
          </span>
        ) : null}
      </div>
      {message ? (
        <p id={messageId} className={cn("text-sm", error ? "text-danger" : "text-muted")}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
