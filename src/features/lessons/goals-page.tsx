import { NotebookPen, Target } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { HeadingMark } from "@/components/ui/heading";
import { useEffect, useMemo, useState } from "react";
import { getMyTeaching, type TeachingDesk } from "@/features/courses/assign";
import { getCoverage, type CoverageResult } from "@/features/lessons/api";
import { CoverageBoard, SheetDesk } from "@/features/lessons/panel";
import { PlatformShell } from "@/features/platform/shell";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

type SubjectRow = { name: string; classes: string[] };

export function GoalsPage() {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="mx-auto h-64 max-w-4xl animate-pulse bg-chip" /> : (
        <SignInGate fallback={<SignedOut />}>
          <Desk />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function SignedOut() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <HeadingMark icon={Target}>Leerplandoelen</HeadingMark>
      <p className="text-sm text-muted">Meld je aan als leerkracht om de doelen van je vakken te zien.</p>
      <OutlookSignIn callbackURL="/leerplandoelen" />
    </section>
  );
}

function Desk() {
  const [board, setBoard] = useState<TeachingDesk | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"doelen" | "fiches">("doelen");
  const [subject, setSubject] = useState("");

  useEffect(() => {
    getMyTeaching().then(setBoard).catch((caught) => setError(errorText(caught)));
  }, []);

  const subjects: SubjectRow[] = useMemo(() => {
    if (!board?.ready) return [];
    const map = new Map<string, string[]>();
    for (const item of board.subjects) {
      const classes = map.get(item.name) ?? [];
      for (const schoolClass of item.classes) {
        if (!classes.includes(schoolClass.name)) classes.push(schoolClass.name);
      }
      map.set(item.name, classes);
    }
    return [...map.entries()].map(([name, classes]) => ({ name, classes }));
  }, [board]);

  useEffect(() => {
    if (!subject && subjects[0]) setSubject(subjects[0].name);
  }, [subject, subjects]);

  const current = subjects.find((item) => item.name === subject) ?? subjects[0] ?? null;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-3 py-5 sm:px-4">
      <header>
        <p className="text-sm font-medium text-ihh-blue">Voor leerkrachten</p>
        <HeadingMark icon={Target} className="mt-1">Leerplandoelen</HeadingMark>
        <p className="mt-1 text-sm text-muted">Per vak staat elk doel op een rij. Koppel het in de agenda aan een les. Het vinkje komt hier vanzelf. Een toets met hetzelfde doel telt als geëvalueerd.</p>
      </header>
      {error ? <p className="text-sm text-danger" role="alert">{error}</p> : null}
      {!board ? <div className="h-40 animate-pulse rounded-2xl bg-chip" /> : !board.ready ? (
        <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">{board.note}</p>
      ) : subjects.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">
          Nog geen vak. Hang eerst een klas aan je vak via <Link to="/mijn-vakken" className="font-semibold text-ihh-blue">Klassen en collega's</Link>.
        </p>
      ) : (
        <>
          <div className="flex gap-1" role="tablist" aria-label="Lesvoorbereiding">
            <button type="button" role="tab" aria-selected={tab === "doelen"} onClick={() => setTab("doelen")} className={`inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${tab === "doelen" ? "bg-ihh-blue text-on-primary" : "bg-surface text-ink"}`}><Target className="size-4" aria-hidden />Leerplandoelen</button>
            <button type="button" role="tab" aria-selected={tab === "fiches"} onClick={() => setTab("fiches")} className={`inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${tab === "fiches" ? "bg-ihh-blue text-on-primary" : "bg-surface text-ink"}`}><NotebookPen className="size-4" aria-hidden />Lesfiches</button>
          </div>
          <ul className="flex flex-col gap-2">
            {subjects.map((item) => (
              <li key={item.name}>
                <SubjectCard
                  name={item.name}
                  classes={item.classes}
                  active={current?.name === item.name}
                  onPick={() => setSubject(item.name)}
                />
              </li>
            ))}
          </ul>
          {current && tab === "doelen" ? <CoverageBoard subject={current.name} classes={current.classes} /> : null}
          {current && tab === "fiches" ? <SheetDesk subject={current.name} /> : null}
        </>
      )}
    </div>
  );
}

function SubjectCard({ name, classes, active, onPick }: { name: string; classes: string[]; active: boolean; onPick: () => void }) {
  const [desk, setDesk] = useState<CoverageResult | null>(null);
  useEffect(() => {
    getCoverage({ data: { subject: name } }).then(setDesk).catch(() => setDesk(null));
  }, [name]);
  const rows = desk?.rows ?? [];
  const checked = rows.filter((row) => row.planned > 0).length;
  const waiting = Boolean(desk?.needsChoice && rows.length === 0);
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={active}
      className={`flex w-full flex-col gap-2 rounded-2xl border px-4 py-3 text-left ${active ? "border-ihh-blue bg-ihh-blue-soft" : "border-line bg-surface"}`}
    >
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-base font-semibold">{name}</span>
        <span className="shrink-0 text-sm font-medium text-muted">
          {waiting ? "Kies een leerplan" : rows.length === 0 ? "Nog geen doelen" : `${checked} van ${rows.length} afgevinkt`}
        </span>
      </span>
      <span className="block h-2 overflow-hidden rounded-full bg-white/80">
        <span className="block h-full bg-ok" style={{ width: `${rows.length === 0 ? 0 : (checked / rows.length) * 100}%` }} />
      </span>
      {classes.length > 0 ? <span className="text-xs text-muted">{classes.join(" · ")}</span> : null}
    </button>
  );
}
