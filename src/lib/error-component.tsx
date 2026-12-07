import type { ErrorComponentProps } from "@tanstack/react-router";

function shownMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const technical = !raw
    || raw.length > 160
    || /ENOENT|pglite|\/var\/|node_modules|ECONN|fetch failed|is not a function|undefined|SQL|syntax error/i.test(raw);
  if (technical) return "De schoolgegevens zijn even niet bereikbaar. Vernieuw de pagina. Blijft dit zo, wacht een moment en probeer opnieuw.";
  return raw;
}

export function AppErrorComponent({ error }: ErrorComponentProps) {
  if (typeof console !== "undefined") console.error(error);
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-page px-4 py-16 text-ink">
      <section className="w-full max-w-md rounded-2xl border border-line bg-surface px-6 py-8 text-center shadow-soft">
        <p className="text-sm font-semibold tracking-wide text-ihh-blue">Klopt</p>
        <h1 className="mt-2 text-xl font-semibold">Dit lukt even niet</h1>
        <p className="mt-2 text-sm text-muted">{shownMessage(error)}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="inline-flex h-11 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary"
            onClick={() => {
              if (typeof window !== "undefined") window.location.reload();
            }}
          >
            Vernieuwen
          </button>
          <a href="/" className="inline-flex h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold">
            Naar de start
          </a>
        </div>
      </section>
    </main>
  );
}
