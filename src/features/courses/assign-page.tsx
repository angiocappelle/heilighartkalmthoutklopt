import { Link } from "@tanstack/react-router";
import { Target, Users, X } from "lucide-react";
import { HeadingMark } from "@/components/ui/heading";
import { useEffect, useState } from "react";
import { PlatformShell } from "@/features/platform/shell";
import {
  addColleague,
  addMyClass,
  addMySubject,
  dropMySubject,
  getMyTeaching,
  removeColleague,
  removeMyClass,
  type TeachingDesk,
  type TeachingSubject,
} from "@/features/courses/assign";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

const selectClass = "h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-sm";

export function AssignPage() {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="mx-auto h-64 max-w-3xl animate-pulse bg-chip" /> : (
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
      <HeadingMark icon={Users}>Klassen en collega's</HeadingMark>
      <p className="text-sm text-muted">Meld je aan als leerkracht om klassen aan je vak te hangen.</p>
      <OutlookSignIn callbackURL="/mijn-vakken" />
    </section>
  );
}

function Desk() {
  const [board, setBoard] = useState<TeachingDesk | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function load() {
    return getMyTeaching().then(setBoard).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { void load(); }, []);

  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setBusy(true);
    setError(null);
    try {
      await action();
      await load();
      return true;
    } catch (caught) {
      setError(errorText(caught));
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-3 py-5 sm:px-4">
      <header>
        <Link to="/vakken" className="text-sm font-medium text-ihh-blue">Alle vakken</Link>
        <HeadingMark icon={Users} className="mt-2">Klassen en collega's</HeadingMark>
        <p className="mt-1 text-sm text-muted">Hang zelf een klas aan je vak. Een collega die je toevoegt, krijgt dezelfde klassen. Je kan er meer dan één toevoegen.</p>
        <Link to="/leerplandoelen" className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary"><Target className="size-4" aria-hidden />Leerplandoelen van je vakken</Link>
      </header>
      {error ? <p className="text-sm text-danger" role="alert">{error}</p> : null}
      {!board ? <div className="h-40 animate-pulse rounded-2xl bg-chip" /> : !board.ready ? (
        <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">{board.note}</p>
      ) : (
        <>
          {board.forSomeoneElse ? (
            <p className="rounded-2xl bg-ihh-orange-soft px-4 py-3 text-sm">Je past dit aan voor <span className="font-semibold">{board.teacherName}</span>.</p>
          ) : null}
          <NewSubject classes={board.classes} known={board.knownSubjects} busy={busy} onSave={(name, classIds) => run(() => addMySubject({ data: { name, classIds } }))} />
          {board.subjects.length === 0 ? (
            <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Nog geen vak. Voeg er hierboven één toe, of vraag de administratie om je te koppelen.</p>
          ) : board.subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              classes={board.classes}
              people={board.people}
              busy={busy}
              onAddClass={(classId) => run(() => addMyClass({ data: { assignmentId: subject.id, classId } }))}
              onRemoveClass={(classId) => run(() => removeMyClass({ data: { assignmentId: subject.id, classId } }))}
              onAddColleague={(teacherId) => run(() => addColleague({ data: { assignmentId: subject.id, teacherId } }))}
              onRemoveColleague={(teacherId) => run(() => removeColleague({ data: { assignmentId: subject.id, teacherId } }))}
              onDrop={() => run(() => dropMySubject({ data: subject.id }))}
            />
          ))}
        </>
      )}
    </div>
  );
}

function NewSubject({
  classes,
  known,
  busy,
  onSave,
}: {
  classes: { id: string; name: string }[];
  known: string[];
  busy: boolean;
  onSave: (name: string, classIds: string[]) => Promise<boolean>;
}) {
  const [name, setName] = useState("");
  const [classIds, setClassIds] = useState<string[]>([]);
  return (
    <form
      className="rounded-2xl border border-line bg-surface p-4 shadow-card"
      onSubmit={(event) => {
        event.preventDefault();
        void onSave(name, classIds).then((ok) => {
          if (!ok) return;
          setName("");
          setClassIds([]);
        });
      }}
    >
      <h2 className="text-base font-semibold">Nieuw vak</h2>
      <p className="mt-1 text-sm text-muted">Typ de naam en vink minstens één klas aan.</p>
      <div className="mt-3">
        <Input label="Vak" value={name} onChange={(event) => setName(event.target.value)} list="bekende-vakken" required />
        <datalist id="bekende-vakken">
          {known.map((item) => <option key={item} value={item} />)}
        </datalist>
      </div>
      {classes.length === 0 ? <p className="mt-3 text-sm text-muted">Nog geen klassen. Die maakt de administratie aan.</p> : (
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {classes.map((schoolClass) => (
            <li key={schoolClass.id}>
              <label className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-[#327E9E]"
                  checked={classIds.includes(schoolClass.id)}
                  onChange={() => setClassIds((current) => current.includes(schoolClass.id) ? current.filter((id) => id !== schoolClass.id) : [...current, schoolClass.id])}
                />
                {schoolClass.name}
              </label>
            </li>
          ))}
        </ul>
      )}
      <Button type="submit" className="mt-3" loading={busy} disabled={classes.length === 0}>Vak toevoegen</Button>
    </form>
  );
}

function SubjectCard({
  subject,
  classes,
  people,
  busy,
  onAddClass,
  onRemoveClass,
  onAddColleague,
  onRemoveColleague,
  onDrop,
}: {
  subject: TeachingSubject;
  classes: { id: string; name: string }[];
  people: { id: string; name: string }[];
  busy: boolean;
  onAddClass: (classId: string) => void;
  onRemoveClass: (classId: string) => void;
  onAddColleague: (teacherId: string) => void;
  onRemoveColleague: (teacherId: string) => void;
  onDrop: () => void;
}) {
  const [classId, setClassId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [confirmDrop, setConfirmDrop] = useState(false);
  const freeClasses = classes.filter((item) => !subject.classes.some((current) => current.id === item.id));
  const freePeople = people.filter((item) => !subject.colleagues.some((current) => current.id === item.id));

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="text-lg font-semibold">{subject.name}</h2>
      <p className="mt-3 text-sm font-medium">Klassen</p>
      {subject.classes.length === 0 ? <p className="mt-1 text-sm text-muted">Nog geen klas.</p> : (
        <ul className="mt-2 flex flex-wrap gap-2">
          {subject.classes.map((item) => (
            <li key={item.id}>
              <span className="inline-flex items-center gap-1 rounded-full bg-ihh-blue-soft px-3 py-1 text-sm font-medium">
                {item.name}
                <button type="button" className="rounded-full p-0.5 hover:bg-ihh-blue/15" aria-label={`${item.name} weghalen`} disabled={busy} onClick={() => onRemoveClass(item.id)}>
                  <X className="size-3.5" aria-hidden />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {freeClasses.length > 0 ? (
        <form className="mt-3 flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); if (classId) onAddClass(classId); setClassId(""); }}>
          <select value={classId} onChange={(event) => setClassId(event.target.value)} className={selectClass} aria-label="Klas kiezen">
            <option value="">Kies een klas</option>
            {freeClasses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <Button type="submit" variant="outline" disabled={!classId || busy}>Klas toevoegen</Button>
        </form>
      ) : null}

      <p className="mt-5 text-sm font-medium">Collega's</p>
      <p className="mt-1 text-sm text-muted">Die collega krijgt de klassen die jij nu aan dit vak hangt. Klassen die die collega al had, blijven staan.</p>
      {subject.colleagues.length === 0 ? <p className="mt-2 text-sm text-muted">Nog geen collega bij deze klassen.</p> : (
        <ul className="mt-2 flex flex-col gap-1">
          {subject.colleagues.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-2 rounded-xl bg-page px-3 py-2">
              <span className="text-sm font-medium">{item.name}</span>
              <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => onRemoveColleague(item.id)}>Weghalen</Button>
            </li>
          ))}
        </ul>
      )}
      {freePeople.length > 0 ? (
        <form className="mt-3 flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); if (teacherId) onAddColleague(teacherId); setTeacherId(""); }}>
          <select value={teacherId} onChange={(event) => setTeacherId(event.target.value)} className={selectClass} aria-label="Collega kiezen">
            <option value="">Kies een collega</option>
            {freePeople.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <Button type="submit" variant="outline" disabled={!teacherId || busy || subject.classes.length === 0}>Collega toevoegen</Button>
        </form>
      ) : null}

      <div className="mt-4 border-t border-line pt-3">
        {confirmDrop ? (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-muted">Het vak verdwijnt bij jou. Collega's houden hun klassen.</p>
            <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={onDrop}>Ja, weghalen</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setConfirmDrop(false)}>Annuleren</Button>
          </div>
        ) : (
          <button type="button" className="text-sm text-muted underline" onClick={() => setConfirmDrop(true)}>Dit vak van mij halen</button>
        )}
      </div>
    </section>
  );
}
