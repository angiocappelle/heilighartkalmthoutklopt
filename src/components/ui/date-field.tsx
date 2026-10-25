import { useEffect, useState } from "react";

export function isoToFlemish(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

export function flemishToIso(value: string): string | null {
  const match = value.trim().match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 2000 || year > 2100) return null;
  const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const check = new Date(`${iso}T00:00:00Z`);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() + 1 !== month || check.getUTCDate() !== day) return null;
  return iso;
}

type DateFieldProps = {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  onChange?: (iso: string) => void;
};

/** Tekstveld dd/mm/jjjj. De waarde naar de pagina blijft jjjj-mm-dd. */
export function DateField({ id, name, value, defaultValue, required, disabled, className, ariaLabel, onChange }: DateFieldProps) {
  const controlled = value !== undefined;
  const [iso, setIso] = useState(value || defaultValue || "");
  const [text, setText] = useState(isoToFlemish(value || defaultValue || ""));
  useEffect(() => {
    if (!controlled) return;
    setIso(value || "");
    setText(isoToFlemish(value || ""));
  }, [controlled, value]);

  return (
    <>
      {name ? <input type="hidden" name={name} value={controlled ? value || "" : iso} /> : null}
      <input
        id={id}
        type="text"
        inputMode="numeric"
        lang="nl-BE"
        autoComplete="off"
        placeholder="dd/mm/jjjj"
        aria-label={ariaLabel}
        required={required}
        disabled={disabled}
        value={text}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          if (next.trim() === "") {
            setIso("");
            onChange?.("");
            return;
          }
          const parsed = flemishToIso(next);
          if (parsed) {
            setIso(parsed);
            onChange?.(parsed);
          }
        }}
        className={className}
      />
    </>
  );
}
