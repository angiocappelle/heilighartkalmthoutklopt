import { useMemo, useState } from "react";
import { PlatformShell } from "@/features/platform/shell";
import { guide, type GuideAudience, type GuidePicture } from "@/features/guide/chapters";
import { Input } from "@/components/ui/input";

export function GuidePage() {
  const [audience, setAudience] = useState<GuideAudience>("leerkracht");
  const [query, setQuery] = useState("");
  const chapters = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return guide[audience].filter((chapter) => {
      if (!needle) return true;
      return `${chapter.title} ${chapter.lead} ${chapter.steps.join(" ")}`.toLowerCase().includes(needle);
    });
  }, [audience, query]);

  return (
    <PlatformShell>
      <div className="mx-auto grid w-full max-w-5xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[16rem_1fr] print:block print:max-w-none">
        <aside className="flex flex-col gap-3 print:hidden">
          <div>
            <p className="text-sm font-medium text-ihh-blue">Handleiding</p>
            <h1 className="text-2xl font-semibold tracking-tight">Zo werkt Klopt</h1>
          </div>
          <div className="flex rounded-xl bg-chip p-1">
            {(["leerkracht", "leerling"] as const).map((item) => (
              <button key={item} type="button" onClick={() => setAudience(item)} className={`h-9 flex-1 rounded-lg text-sm font-semibold ${audience === item ? "bg-surface text-ihh-blue shadow-card" : "text-muted"}`}>
                {item === "leerling" ? "Leerling" : "Leerkracht"}
              </button>
            ))}
          </div>
          <Input label="Zoek een stap" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Titel of stap" />
          {query.trim() ? <p className="text-xs text-muted">{chapters.length} resultaten</p> : null}
          <nav className="flex flex-col gap-1">
            {chapters.map((chapter) => (
              <a key={chapter.id} href={`#${chapter.id}`} className="rounded-xl px-3 py-2 text-sm hover:bg-ihh-blue-soft">{chapter.title}</a>
            ))}
          </nav>
          <button type="button" className="h-10 rounded-xl border border-line text-sm font-semibold" onClick={() => window.print()}>Afdrukken of bewaren als PDF</button>
        </aside>
        <div className="flex flex-col gap-3">
          <section className="rounded-2xl bg-ihh-blue p-5 text-on-primary print:bg-white print:text-ink">
            <p className="text-sm font-medium text-on-primary/80 print:text-ihh-blue">{audience === "leerling" ? "Voor leerlingen en ouders" : "Voor leerkrachten"}</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">{audience === "leerling" ? "Acht stappen, van aanmelden tot rapport" : "Van de eerste code tot het rapport"}</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-on-primary/90 print:text-muted">
              {audience === "leerling"
                ? "Klopt is de plek voor je lessen, taken, punten en berichten. Ouders zien hetzelfde als jij, behalve notities die de school intern houdt."
                : "Klopt vervangt het losse mailen, het puntenboek en de papieren agenda. Elke stap hieronder is iets wat je morgen in de klas kunt doen."}
            </p>
          </section>
          {chapters.map((chapter) => (
            <section key={chapter.id} id={chapter.id} className="rounded-2xl border border-line bg-surface p-4 print:break-inside-avoid">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{chapter.title}</h2>
                  <p className="mt-1 text-sm text-muted">{chapter.lead}</p>
                </div>
                <a href={chapter.href} className="text-sm font-medium text-ihh-blue print:hidden">Open dit scherm</a>
              </div>
              {chapter.picture ? <Picture kind={chapter.picture} /> : null}
              <ol className="mt-4 flex flex-col gap-2">
                {chapter.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm leading-relaxed">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ihh-blue-soft text-xs font-semibold text-ihh-blue">{index + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </PlatformShell>
  );
}

function Picture({ kind }: { kind: GuidePicture }) {
  if (kind === "aanmelden") {
    return (
      <div className="mt-4 max-w-sm rounded-2xl border border-line bg-page p-4">
        <div className="mx-auto h-8 w-16 rounded-lg bg-ihh-blue" />
        <p className="mt-3 text-center text-sm font-semibold">Aanmelden</p>
        <div className="mt-3 h-9 rounded-xl border border-line bg-surface" />
        <div className="mt-2 h-9 rounded-xl border border-line bg-surface" />
        <div className="mt-3 h-9 rounded-xl bg-ihh-blue" />
        <p className="mt-2 text-center text-xs text-muted">Daarna 6 cijfers, enkel voor leerkrachten</p>
      </div>
    );
  }
  if (kind === "agenda") {
    return (
      <div className="mt-4 grid max-w-lg grid-cols-5 gap-1">
        {["Ma", "Di", "Wo", "Do", "Vr"].map((day, index) => (
          <div key={day} className="rounded-xl border border-line bg-page p-1">
            <p className="text-center text-[10px] font-semibold text-muted">{day}</p>
            <div className={`mt-1 h-8 rounded-lg ${index === 0 ? "bg-ihh-blue" : index === 2 ? "bg-ihh-orange" : "bg-ihh-blue-soft"}`} />
            <div className="mt-1 h-8 rounded-lg bg-chip" />
          </div>
        ))}
      </div>
    );
  }
  if (kind === "punten") {
    return (
      <div className="mt-4 max-w-md overflow-hidden rounded-xl border border-line text-xs">
        <div className="grid grid-cols-4 bg-ihh-blue px-2 py-1.5 font-semibold text-on-primary">
          <span>Leerling</span><span>Toets</span><span>Taak</span><span>/20</span>
        </div>
        <div className="grid grid-cols-4 items-center bg-surface px-2 py-1.5">
          <span>Lina</span><span className="font-semibold text-ok">16</span><span className="font-semibold text-danger">8</span><span>14</span>
        </div>
        <div className="grid grid-cols-4 items-center bg-page px-2 py-1.5">
          <span>Milan</span><span className="font-semibold text-danger">9</span><span className="font-semibold text-ok">15</span><span>12</span>
        </div>
      </div>
    );
  }
  return (
    <div className="mt-4 max-w-md rounded-xl border border-line bg-page p-3">
      <div className="flex items-center gap-2 text-xs text-muted">
        <span className="w-8">Aan</span>
        <span className="rounded-full bg-ihh-blue px-2 py-1 font-medium text-on-primary">3HWA · leerlingen</span>
        <span className="ml-auto rounded-full border border-line bg-surface px-2 py-1 text-ihh-blue">+</span>
      </div>
    </div>
  );
}
