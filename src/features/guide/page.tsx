import { CircleHelp, Printer } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
import { PlatformShell } from "@/features/platform/shell";
import { audienceIntro, chapterAnchor, guideAudience, visibleChapters, wants, type GuideAudience } from "@/features/guide/chapters";
import { getNavBar } from "@/features/platform/nav-api";
import { getSchoolSwitches } from "@/features/school/switches";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { FullGuide } from "@/features/guide/full-page";
import { Input } from "@/components/ui/input";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export function GuidePage() {
  const { user, isPending } = useCurrentUserState();
  const [audience, setAudience] = useState<GuideAudience>("leerling");
  const [admin, setAdmin] = useState(false);
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const [calcOn, setCalcOn] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => {
    if (isPending) return;
    getSchoolSwitches().then((next) => setCalcOn(next.calculator)).catch(() => setCalcOn(false));
    if (!user) {
      setReady(true);
      return;
    }
    getNavBar()
      .then((bar) => {
        setAudience(guideAudience(bar));
        setAdmin(bar.desk);
      })
      .catch(() => {
        setAudience("leerling");
        setAdmin(false);
      })
      .finally(() => setReady(true));
  }, [user?.id, isPending]);

  useEffect(() => {
    const sync = () => setFull(window.location.hash === "#uitgebreid");
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (!ready || audience === "leerkracht" || window.location.hash !== "#uitgebreid") return;
    window.history.replaceState(null, "", window.location.pathname);
    setFull(false);
  }, [ready, audience]);

  const needle = query.trim().toLowerCase();
  const chapters = useMemo(() => {
    return visibleChapters(audience, admin).filter((chapter) => {
      if (!calcOn && chapter.href.startsWith("/rekentoestel")) return false;
      if (!needle) return true;
      return `${chapter.title} ${chapter.lead} ${chapter.where} ${chapter.watch ?? ""} ${chapter.steps.join(" ")}`.toLowerCase().includes(needle);
    });
  }, [audience, admin, needle, calcOn]);
  const shownShortcuts = wants[audience].filter((item) => chapters.some((chapter) => chapter.id === item.chapter) && (!needle || item.label.toLowerCase().includes(needle)));

  let previousGroup: (typeof chapters)[number]["group"] | "" = "";
  const who = audience === "leerkracht" ? "leerkrachten" : audience === "ouder" ? "ouders" : "leerlingen";
  const intro = audience === "leerkracht" && !admin
    ? { title: audienceIntro.leerkracht.title, text: "Dit is de uitleg voor leerkrachten. Beheer zie je hier niet." }
    : audienceIntro[audience];

  if (ready && full && audience === "leerkracht") {
    return (
      <PlatformShell>
        <FullGuide admin={admin} />
      </PlatformShell>
    );
  }

  return (
    <PlatformShell>
      <div className="mx-auto grid w-full max-w-5xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[17rem_1fr] lg:items-start print:block print:max-w-none">
        <aside className="flex flex-col gap-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto print:hidden">
          <div>
            <p className="text-sm font-medium text-ihh-blue">Handleiding</p>
            <HeadingMark icon={CircleHelp}>Zo werkt Klopt</HeadingMark>
            <p className="mt-1 text-sm text-muted">{user ? `Deze uitleg is voor ${who}.` : "Meld je aan. Je ziet dan alleen de uitleg die bij jou hoort."}</p>
          </div>
          {audience === "leerkracht" && ready ? (
            <a href="#uitgebreid" className="inline-flex h-11 items-center justify-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary">Uitgebreide handleiding</a>
          ) : null}
          {user ? <Input label="Zoek een woord" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="wachtwoord, punten, toets" /> : null}
          <nav className="hidden flex-col gap-1 lg:flex" aria-label="Onderwerpen">
            {chapters.map((chapter) => (
              <a key={chapter.id} href={`#${chapterAnchor(audience, chapter.id)}`} className="rounded-xl px-3 py-2 text-sm hover:bg-ihh-blue-soft">{chapter.title}</a>
            ))}
          </nav>
          {user ? <button type="button" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold" onClick={() => window.print()}><Printer className="size-4" aria-hidden />Afdrukken of bewaren als PDF</button> : null}
        </aside>
        <div className="flex min-w-0 flex-col gap-3">
          {!user && !isPending ? (
            <section className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="text-lg font-semibold">Meld je aan</h2>
              <p className="mt-1 text-sm text-muted">Leerlingen, ouders en leerkrachten krijgen elk hun eigen handleiding.</p>
              <div className="mt-4"><OutlookSignIn callbackURL="/handleiding" /></div>
            </section>
          ) : null}
          {user && ready ? (
            <section className="rounded-2xl bg-ihh-blue p-5 text-on-primary print:bg-white print:text-ink">
              <p className="text-sm font-medium text-on-primary/80 print:text-ihh-blue">Voor {who}</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">{intro.title}</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-on-primary/90 print:text-muted">{intro.text}</p>
            </section>
          ) : null}
          {user && needle && chapters.length === 0 ? (
            <p className="rounded-2xl border border-line bg-surface p-4 text-sm">Niets gevonden. Probeer een ander woord, bijvoorbeeld wachtwoord, agenda of toets.</p>
          ) : null}
          {user && !needle && shownShortcuts.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {shownShortcuts.map((item) => (
                <a key={item.chapter} href={`#${chapterAnchor(audience, item.chapter)}`} className="flex min-h-14 items-center rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold leading-snug hover:border-ihh-blue hover:bg-ihh-blue-soft">
                  {item.label}
                </a>
              ))}
            </div>
          ) : null}
          {user ? chapters.map((chapter) => {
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
          }) : null}
        </div>
      </div>
    </PlatformShell>
  );
}