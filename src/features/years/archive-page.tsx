import { Archive } from "lucide-react";
import { useEffect, useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
import { Link } from "@tanstack/react-router";
import { PlatformShell } from "@/features/platform/shell";
import { getArchive, type ArchiveHome } from "@/features/years/api";
import { SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function ArchivePage() {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="h-40 animate-pulse bg-chip" /> : (
        <SignInGate fallback={<p className="px-4 py-10 text-sm text-muted">Meld je aan om een vorig schooljaar te bekijken.</p>}>
          <Desk />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function Desk() {
  const [home, setHome] = useState<ArchiveHome | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load(next?: { yearId?: string; studentId?: string }) {
    getArchive({ data: { yearId: next?.yearId ?? home?.yearId, studentId: next?.studentId ?? home?.studentId } })
      .then(setHome)
      .catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-3 py-4 sm:px-4">
      <div>
        <p className="text-sm font-medium text-ihh-blue">Archief</p>
        <HeadingMark icon={Archive}>Vorig schooljaar</HeadingMark>
        <p className="mt-1 text-sm text-muted">Een afgesloten jaar blijft staan. Je ziet hier de klas van dat jaar, de rapporten, de punten, de afwezigheden en de agenda van toen. Die gegevens worden niet gewist en niet overschreven door het nieuwe jaar. Documenten van toen blijven bij de oude klas; de leerkracht werkt in het nieuwe jaar met een kopie.</p>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {!home ? <div className="h-40 animate-pulse rounded-2xl bg-chip" /> : home.years.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">Er is nog geen afgesloten jaar. Wat je nu op de site ziet, is het lopende schooljaar. De administratie kan het volgende jaar al klaarzetten zonder dit te sluiten.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <select value={home.yearId} onChange={(event) => load({ yearId: event.target.value })} className="h-10 rounded-xl border border-line bg-surface px-2 text-sm">
              {home.years.map((year) => <option key={year.id} value={year.id}>{year.label}</option>)}
            </select>
            {home.children.length > 1 ? (
              <select value={home.studentId} onChange={(event) => load({ studentId: event.target.value })} className="h-10 rounded-xl border border-line bg-surface px-2 text-sm">
                {home.children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}
              </select>
            ) : null}
          </div>
          <p className="text-sm text-muted">
            Klas dat jaar: {home.children.find((child) => child.id === home.studentId)?.className || "niet gevonden in dat jaar"}.
            Afwezig: {home.absences.absent}. Te laat: {home.absences.late}.
          </p>
          {home.periods.map((period) => (
            <section key={period.name} className="rounded-2xl border border-line bg-surface p-4">
              <h2 className="font-semibold">{period.name}</h2>
              <ul className="mt-2 flex flex-col gap-1 text-sm">
                {period.lines.map((line) => (
                  <li key={line.subject} className="flex justify-between gap-3 border-b border-line py-1">
                    <span>{line.subject}</span>
                    <span className="text-muted">{line.score ? `${line.score}%` : "—"} {line.comment}</span>
                  </li>
                ))}
              </ul>
              {period.council ? <p className="mt-2 text-sm">Klassenraad: {period.council}</p> : null}
            </section>
          ))}
          {home.tasks.length > 0 ? (
            <section className="rounded-2xl border border-line bg-surface p-4">
              <h2 className="font-semibold">Agenda van dat jaar</h2>
              <ul className="mt-2 text-sm text-muted">
                {home.tasks.map((task) => <li key={`${task.on}-${task.title}`}>{task.on} · {task.title}</li>)}
              </ul>
            </section>
          ) : null}
          <Link to="/" className="text-sm font-medium text-ihh-blue">Terug naar het lopende jaar</Link>
        </>
      )}
    </div>
  );
}
