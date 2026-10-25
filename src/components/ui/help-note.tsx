import { useState, type ReactNode } from "react";

export function HelpNote({ children, label = "Uitleg" }: { children: ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" className="inline-flex h-8 items-center gap-1 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ihh-blue" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span aria-hidden className="inline-flex size-4 items-center justify-center rounded-full bg-ihh-blue-soft text-[11px]">?</span>
        {open ? "Uitleg verbergen" : label}
      </button>
      {open ? <div className="mt-2 max-w-2xl text-sm text-muted">{children}</div> : null}
    </div>
  );
}
