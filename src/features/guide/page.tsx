import { BookOpen, CircleHelp, GraduationCap, Printer, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
import { PlatformShell } from "@/features/platform/shell";
import { audienceIntro, audienceLabel, chapterAnchor, guide, wants, type GuideAudience, type GuideGroup } from "@/features/guide/chapters";
import { getSchoolSwitches } from "@/features/school/switches";
import { Input } from "@/components/ui/input";

const audiences = ["leerling", "ouder", "leerkracht"] as const;
const memoryKey = "klopt-guide";

function readAudience(): GuideAudience {
  if (typeof window === "undefined") return "leerling";
  const hash = window.location.hash.replace("#", "");
  const fromHash = audiences.find((item) => hash.startsWith(`${item}-`));
  if (fromHash) return fromHash;
  const stored = window.sessionStorage.getItem(memoryKey);
  if (stored === "leerling" || stored === "ouder" || stored === "leerkracht") return stored;
  return "leerling";
}

export function GuidePage() {
  const [audience, setAudience] = useState<GuideAudience>("leerling");
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);

  const [calcOn, setCalcOn] = useState(false);

  useEffect(() => {
    setAudience(readAudience());
    setReady(true);
    getSchoolSwitches().then((next) => setCalcOn(next.calculator)).catch(() => setCalcOn(false));
  }, []);

  function choose(next: GuideAudience) {
    setAudience(next);
    window.sessionStorage.setItem(memoryKey, next);
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
  }

  const needle = query.trim().toLowerCase();
  const chapters = useMemo(() => {
    return guide[audience].filter((chapter) => {
      if (!calcOn && chapter.href.startsWith("/rekentoestel")) return false;
      if (!needle) return true;
      return `${chapter.title} ${chapter.lead} ${chapter.where} ${chapter.watch ?? ""} ${chapter.steps.join(" ")}`.toLowerCase().includes(needle);
    });
  }, [audience, needle, calcOn]);
  const shortcuts = wants[audience].filter((item) => !needle || item.label.toLowerCase().includes(needle) || chapters.some((chapter) => chapter.id === item.chapter));

  let previousGroup: GuideGroup | "" = "";

  return (
    <PlatformShell>
      <div className="mx-auto grid w-full max-w-5xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[17rem_1fr] lg:items-start print:block print:max-w-none">
        <aside className="flex flex-col gap-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto print:hidden">
          <div>
            <p className="text-sm font-medium text-ihh-blue">Handleiding</p>
            <HeadingMark icon={CircleHelp}>Zo werkt Klopt</HeadingMark>
            <p className="mt-1 text-sm text-muted">Kies wie je bent. Daarna kies je wat je wilt doen.</p>
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-chip p-1" role="tablist" aria-label="Voor wie">
            {audiences.map((item) => (
              <button key={item} type="button" role="tab" aria-selected={audience === item} onClick={() => choose(item)} className={`inline-flex h-11 items-center justify-center gap-1 rounded-lg text-sm font-semibold ${audience === item ? "bg-surface text-ihh-blue shadow-card" : "text-muted"}`}>
                {item === "leerling" ? <GraduationCap className="size-4" aria-hidden /> : item === "ouder" ? <Users className="size-4" aria-hidden /> : <BookOpen className="size-4" aria-hidden />}
                {audienceLabel[item]}
              </button>
            ))}
          </div>
          <Input label="Zoek een woord" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="wachtwoord, punten, toets" />
          <nav className="hidden flex-col gap-1 lg:flex" aria-label="Onderwerpen">
            {chapters.map((chapter) => (
              <a key={chapter.id} href={`#${chapterAnchor(audience, chapter.id)}`} className="rounded-xl px-3 py-2 text-sm hover:bg-ihh-blue-soft">{chapter.title}</a>
            ))}
          </nav>
          <button type="button" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold" onClick={() => window.print()}><Printer className="size-4" aria-hidden />Afdrukken of bewaren als PDF</button>
        </aside>
        <div className="flex min-w-0 flex-col gap-3">
          <section className="rounded-2xl bg-ihh-blue p-5 text-on-primary print:bg-white print:text-ink">
            <p className="text-sm font-medium text-on-primary/80 print:text-ihh-blue">Voor {audience === "leerkracht" ? "leerkrachten" : audience === "ouder" ? "ouders" : "leerlingen"}</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">{ready ? audienceIntro[audience].title : "Kies wat je wilt doen"}</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-on-primary/90 print:text-muted">{audienceIntro[audience].text}</p>
          </section>
          {needle && chapters.length === 0 ? (
            <p className="rounded-2xl border border-line bg-surface p-4 text-sm">Niets gevonden. Probeer een ander woord, bijvoorbeeld wachtwoord, agenda of toets.</p>
          ) : null}
          {!needle && shortcuts.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {shortcuts.map((item) => (
                <a key={item.chapter} href={`#${chapterAnchor(audience, item.chapter)}`} className="flex min-h-14 items-center rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold leading-snug hover:border-ihh-blue hover:bg-ihh-blue-soft">
                  {item.label}
                </a>
              ))}
            </div>
          ) : null}
          {chapters.map((chapter) => {
            const showGroup = chapter.group !== previousGroup;
            previousGroup = chapter.group;
            return (
              <div key={chapter.id} className="flex flex-col gap-3">
                {showGroup ? <h3 className="px-1 pt-2 text-sm font-semibold tracking-wide text-ihh-blue uppercase">{chapter.group}</h3> : null}
                <section id={chapterAnchor(audience, chapter.id)} className="scroll-mt-24 rounded-2xl border border-line bg-surface p-4 print:break-inside-avoid">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ihh-blue">{chapter.where}</p>
                      <h2 className="mt-1 text-lg font-semibold">{chapter.title}</h2>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{chapter.lead}</p>
                    </div>
                    <a href={chapter.href} className="inline-flex h-10 shrink-0 items-center rounded-xl border border-line px-3 text-sm font-semibold text-ihh-blue print:hidden">Open dit scherm</a>
                  </div>
                  <ol className="mt-4 flex flex-col gap-2">
                    {chapter.steps.map((step, index) => (
                      <li key={step} className="flex gap-3 text-sm leading-relaxed">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ihh-blue-soft text-xs font-semibold text-ihh-blue">{index + 1}</span>
                        <span className="pt-0.5">{step}</span>
                      </li>
                    ))}
                  </ol>
                  {chapter.watch ? <p className="mt-4 rounded-xl bg-ihh-orange-soft px-3 py-3 text-sm leading-relaxed text-ihh-orange-ink"><span className="font-semibold">Let op. </span>{chapter.watch}</p> : null}
                </section>
              </div>
            );
          })}
        </div>
      </div>
    </PlatformShell>
  );
}
