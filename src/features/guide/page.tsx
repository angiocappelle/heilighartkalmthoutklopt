import { useMemo, useState } from "react";
import { PlatformShell } from "@/features/platform/shell";
import { guide, type GuideAudience } from "@/features/guide/chapters";
import { Input } from "@/components/ui/input";

export function GuidePage() {
  const [audience, setAudience] = useState<GuideAudience>("leerling");
  const [query, setQuery] = useState("");
  const chapters = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return guide[audience].filter((chapter) => {
      if (!needle) return true;
      return `${chapter.title} ${chapter.steps.join(" ")}`.toLowerCase().includes(needle);
    });
  }, [audience, query]);

  return (
    <PlatformShell>
      <div className="mx-auto grid w-full max-w-5xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[16rem_1fr]">
        <aside className="flex flex-col gap-3">
          <div>
            <p className="text-sm font-medium text-ihh-blue">Handleiding</p>
            <h1 className="text-2xl font-semibold tracking-tight">Zo werkt Klopt</h1>
          </div>
          <div className="flex rounded-xl bg-chip p-1">
            {(["leerling", "leerkracht"] as const).map((item) => (
              <button key={item} type="button" onClick={() => setAudience(item)} className={`h-9 flex-1 rounded-lg text-sm font-semibold ${audience === item ? "bg-surface text-ihh-blue shadow-card" : "text-muted"}`}>
                {item === "leerling" ? "Leerling" : "Leerkracht"}
              </button>
            ))}
          </div>
          <Input label="Zoek in deze versie" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Bijvoorbeeld rapport" />
          <nav className="flex flex-col gap-1">
            {chapters.map((chapter) => (
              <a key={chapter.id} href={`#${chapter.id}`} className="rounded-xl px-3 py-2 text-sm hover:bg-ihh-blue-soft">{chapter.title}</a>
            ))}
          </nav>
        </aside>
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted">
            {audience === "leerling"
              ? "Deze versie is voor leerlingen en ouders. Ouders zien hetzelfde als hun kind, behalve de interne zorgfiches."
              : "Deze versie is voor leerkrachten. Het laatste hoofdstuk is er alleen voor wie de school beheert."}
          </p>
          {chapters.map((chapter) => (
            <section key={chapter.id} id={chapter.id} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-semibold">{chapter.title}</h2>
                <a href={chapter.href} className="text-sm font-medium text-ihh-blue">Open</a>
              </div>
              <ol className="mt-2 list-decimal pl-5 text-sm leading-relaxed text-muted">
                {chapter.steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </PlatformShell>
  );
}
