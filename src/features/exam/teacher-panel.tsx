import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { endExam, getExamHome, previewExamClass, startExam } from "@/features/exam/api";
import type { ExamPreset } from "@/features/exam/policy";

type Home = Awaited<ReturnType<typeof getExamHome>>;
type Preview = Awaited<ReturnType<typeof previewExamClass>>;

const CHECKS = [
  "Leerlingen melden zich eerst aan, vóór de iPad wordt afgeschermd. Houd het aanmelddomein open, ook Microsoft 365 als jullie dat gebruiken.",
  "In Jamf Teacher staat de juiste klas.",
  "Alleen de nodige app(s) en deze website zijn toegestaan, met een configuratie die je al getest hebt. Heel Klopt toelaten sluit mails en punten niet: dat doet Klopt zelf tijdens de toets.",
  "Op de toestellen is gecontroleerd dat de restricties echt aan staan.",
  "Na afloop beëindig ik de toets in Klopt én de restricties in Jamf Teacher. Dat zijn twee aparte stappen.",
];

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function TeacherExamPanel() {
  const [home, setHome] = useState<Home | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [classId, setClassId] = useState("");
  const [minutes, setMinutes] = useState(50);
  const [preset, setPreset] = useState<ExamPreset>("grafisch");
  const [checks, setChecks] = useState<boolean[]>(CHECKS.map(() => false));
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState<string | null>(null);

  function reload() {
    getExamHome()
      .then((next) => {
        setHome(next);
        setFailed(false);
      })
      .catch(() => setFailed(true));
  }

  useEffect(() => {
    reload();
  }, []);

  useEffect(() => {
    if (!home?.active) return;
    const id = window.setInterval(reload, 5000);
    return () => window.clearInterval(id);
  }, [home?.active?.id]);

  useEffect(() => {
    if (!classId) {
      setPreview(null);
      return;
    }
    let cancel = false;
    previewExamClass({ data: classId })
      .then((next) => {
        if (!cancel) setPreview(next);
      })
      .catch((caught) => {
        if (!cancel) {
          setPreview(null);
          setError(errorText(caught));
        }
      });
    return () => {
      cancel = true;
    };
  }, [classId]);

  if (failed) return <p className="rounded-2xl border border-line bg-surface px-3 py-3 text-sm text-muted">Toets starten is even niet beschikbaar. Vernieuw de pagina.</p>;
  if (!home?.canTeach) return null;

  const past = home.active ? Date.parse(home.active.serverNow) > Date.parse(home.active.plannedEnd) : false;
  const ready = checks.every(Boolean) && title.trim().length >= 2 && Boolean(classId);

  return (
    <section className="rounded-3xl border border-line bg-surface p-4 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Toets</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">Leerlingen zien tijdens de toets alleen het rekentoestel in Klopt. Jamf Teacher schermt de iPad apart af. Klopt vergrendelt het toestel niet.</p>
        </div>
        {!home.active && !open ? <Button type="button" onClick={() => setOpen(true)}>Toets starten</Button> : null}
      </div>
      {error ? <p className="mt-3 text-sm text-danger" role="alert">{error}</p> : null}

      {home.active ? (
        <div className="mt-4">
          <p className="text-sm text-muted">{home.active.className} · {home.active.preset === "grafisch" ? "Grafisch" : "Wetenschappelijk"} · gepland tot {plannedLabel(home.active.plannedEnd)}</p>
          <p className="mt-1 text-2xl font-semibold tracking-wide">{home.active.code}</p>
          <p className="text-sm">
            Leerlinglink: <span className="font-semibold">/toets/{home.active.code}</span>
          </p>
          <p className="mt-2 text-sm text-muted">De code vindt alleen de juiste toets. Ze vervangt geen aanmelding en geen controle van de klas. Aangesloten betekent dat Klopt die leerling recent zag, niet dat Jamf het toestel heeft vergrendeld.</p>
          {past ? <p className="mt-2 text-sm font-semibold">De geplande tijd is voorbij. Leerlingen blijven geblokkeerd tot je de toets beëindigt.</p> : null}
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
            {home.active.people.map((person, index) => (
              <li key={`${person.name}-${index}`} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                <span>{person.name}</span>
                <span className="font-semibold">{person.label}</span>
              </li>
            ))}
          </ul>
          {confirmEnd === home.active.id ? (
            <div className="mt-3 rounded-2xl bg-ihh-blue-soft p-3 text-sm">
              <p>Leerlingen kunnen daarna weer mails, punten en de rest van Klopt openen. De restricties in Jamf Teacher moet je apart opheffen.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" loading={busy} onClick={() => stop(home.active!.id)}>Toets nu beëindigen</Button>
                <Button type="button" variant="outline" onClick={() => setConfirmEnd(null)}>Terug</Button>
              </div>
            </div>
          ) : (
            <Button type="button" className="mt-3" variant="outline" onClick={() => setConfirmEnd(home.active!.id)}>Toets beëindigen</Button>
          )}
        </div>
      ) : null}

      {open && !home.active ? (
        <form
          className="mt-4 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setBusy(true);
            setError(null);
            startExam({ data: { title, classId, durationMin: minutes, preset, ack: ready } })
              .then(() => {
                setOpen(false);
                reload();
              })
              .catch((caught) => setError(errorText(caught)))
              .finally(() => setBusy(false));
          }}
        >
          <label className="text-sm font-semibold">
            Titel
            <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-base font-normal" required />
          </label>
          <label className="text-sm font-semibold">
            Klas
            <select value={classId} onChange={(event) => setClassId(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-base font-normal" required>
              <option value="">Kies een klas</option>
              {home.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          {home.classes.length === 0 ? <p className="text-sm text-muted">Je staat bij geen open klas. Een beheerder koppelt je klas, of start zelf als beheerder.</p> : null}
          {preview ? (
            <div className="rounded-2xl border border-line p-3 text-sm">
              <p className="font-semibold">{preview.className}</p>
              <ul className="mt-2 max-h-48 space-y-1 overflow-auto">
                {preview.people.map((person) => (
                  <li key={person.name}>
                    {person.name}
                    {!person.account ? " — geen leerlingaccount, wordt niet geblokkeerd" : ""}
                    {person.busy ? ` — zit al in «${person.busy}»` : ""}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <fieldset>
            <legend className="text-sm font-semibold">Geplande duur</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {[30, 50, 100, 120].map((value) => (
                <button key={value} type="button" className={`h-11 rounded-xl px-3 text-sm font-semibold ${minutes === value ? "bg-ihh-blue text-on-primary" : "bg-ihh-blue-soft"}`} onClick={() => setMinutes(value)}>{value} min</button>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted">Dit is een planning. De toets stopt niet vanzelf als de tijd om is, de klok wijzigt of de verbinding wegvalt.</p>
          </fieldset>
          <fieldset>
            <legend className="text-sm font-semibold">Rekentoestel</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <PresetButton active={preset === "wetenschappelijk"} onClick={() => setPreset("wetenschappelijk")} title="Wetenschappelijk" detail="Rekenen, hoeken en geschiedenis van deze toets. Geen grafiek, tabel of statistiek." />
              <PresetButton active={preset === "grafisch"} onClick={() => setPreset("grafisch")} title="Grafisch" detail="Ook grafiek, tabel, statistiek, afgeleide en integraal." />
            </div>
          </fieldset>
          <fieldset className="grid gap-2">
            <legend className="text-sm font-semibold">Jamf School, vóór je start</legend>
            {CHECKS.map((line, index) => (
              <label key={line} className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  className="mt-1 size-4"
                  checked={checks[index]}
                  onChange={(event) => setChecks((current) => current.map((item, place) => place === index ? event.target.checked : item))}
                />
                <span>{line}</span>
              </label>
            ))}
          </fieldset>
          <p className="text-sm text-muted">Een onbeheerde browser kan Klopt niet volledig tegenhouden: andere sites, apps en eerder opgeslagen bestanden blijven bereikbaar tot Jamf ze afschermt. Al gelezen gegevens kan Klopt niet terughalen.</p>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={busy} disabled={!ready}>Start de toets</Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuleren</Button>
          </div>
        </form>
      ) : null}

      {home.recovery.length > 0 ? (
        <div className="mt-4">
          <h3 className="text-sm font-semibold">Andere lopende toetsen</h3>
          <p className="mt-1 text-sm text-muted">Herstel als een leerkracht wegvalt. Dit wordt genoteerd. Jamf hef je daarna apart op.</p>
          <ul className="mt-2 grid gap-2">
            {home.recovery.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line px-3 py-2 text-sm">
                <span>{item.className} · {item.title} · {item.owner} · {item.code}</span>
                {confirmEnd === item.id ? (
                  <Button type="button" loading={busy} onClick={() => stop(item.id)}>Bevestig beëindigen</Button>
                ) : (
                  <Button type="button" variant="outline" onClick={() => setConfirmEnd(item.id)}>Beëindigen</Button>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );

  function stop(sessionId: string) {
    setBusy(true);
    setError(null);
    endExam({ data: { sessionId, admin: false } })
      .then(() => {
        setConfirmEnd(null);
        reload();
      })
      .catch((caught) => setError(errorText(caught)))
      .finally(() => setBusy(false));
  }
}

function plannedLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("nl-BE", { timeZone: "Europe/Brussels", hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" }).format(date);
}

function PresetButton({ active, title, detail, onClick }: { active: boolean; title: string; detail: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={`rounded-2xl border px-3 py-3 text-left ${active ? "border-ihh-blue bg-ihh-blue-soft" : "border-line"}`}>
      <span className="block text-sm font-semibold">{title}</span>
      <span className="mt-1 block text-sm font-normal text-muted">{detail}</span>
    </button>
  );
}
