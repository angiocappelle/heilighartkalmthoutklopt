import { useEffect, useState } from "react";
import { PlatformShell } from "@/features/platform/shell";
import { addCareMember, deleteCareNote, getCareDesk, removeCareMember, saveCareMeasure, saveCareNote, setMeasureFlags } from "@/features/care/api";
import type { CareCategory, CareDesk, MeasureKind } from "@/features/care/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

const categories: { id: CareCategory | ""; label: string }[] = [
  { id: "", label: "Alles" },
  { id: "care", label: "Zorg" },
  { id: "discipline", label: "Discipline" },
  { id: "medical", label: "Medisch" },
  { id: "parents", label: "Oudercontact" },
];

const categoryLabel: Record<CareCategory, string> = {
  care: "Zorg",
  discipline: "Discipline",
  medical: "Medisch",
  parents: "Oudercontact",
};

const kindLabel: Record<MeasureKind, string> = {
  stimulate: "Stimuleren",
  compensate: "Compenseren",
  remediate: "Remediëren",
  dispense: "Dispenseren",
};

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function CarePage() {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="h-64 animate-pulse bg-chip" /> : (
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
      <h1 className="text-2xl font-semibold tracking-tight">Zorg</h1>
      <p className="text-sm text-muted">Meld je aan. Het leerlingvolgsysteem is een intern dossier.</p>
      <OutlookSignIn callbackURL="/zorg" />
    </section>
  );
}

function Desk() {
  const [desk, setDesk] = useState<CareDesk | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [studentId, setStudentId] = useState("");
  const [category, setCategory] = useState<CareCategory | "">("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [openClass, setOpenClass] = useState("");

  async function load(next?: { studentId?: string; query?: string; category?: string; from?: string; to?: string }) {
    const data = await getCareDesk({
      data: {
        studentId: next?.studentId ?? studentId,
        query: next?.query ?? query,
        category: next?.category ?? category,
        from: next?.from ?? from,
        to: next?.to ?? to,
      },
    });
    setDesk(data);
    if (data.file) {
      setStudentId(data.file.student.id);
      setOpenClass(data.file.student.className ?? "Zonder klas");
    }
  }

  useEffect(() => {
    load().catch((caught) => setError(errorText(caught)));
    // enkel bij openen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[17rem_1fr]">
      <aside className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-medium text-ihh-blue">Leerlingvolgsysteem</p>
          <h1 className="text-2xl font-semibold tracking-tight">Zorg</h1>
        </div>
        {desk && desk.role !== "family" && desk.role !== "none" ? (
          <form onSubmit={(event) => { event.preventDefault(); void load({ query }).catch((caught) => setError(errorText(caught))); }}>
            <Input label="Zoek een leerling" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Naam" />
          </form>
        ) : null}
        <div className="flex max-h-[32rem] flex-col gap-1 overflow-auto pr-1">
          {groups(desk?.students ?? []).map(([className, people]) => {
            const open = query.trim().length > 0 || openClass === className;
            return (
              <div key={className} className="rounded-xl border border-line bg-surface">
                <button type="button" onClick={() => setOpenClass(open && openClass === className && !query.trim() ? "" : className)} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm font-semibold">
                  <span>{className}</span>
                  <span className="text-xs font-medium text-muted">{people.length}</span>
                </button>
                {open ? (
                  <div className="flex flex-col gap-0.5 px-1 pb-1">
                    {people.map((student) => (
                      <button
                        key={student.id}
                        type="button"
                        onClick={() => load({ studentId: student.id }).catch((caught) => setError(errorText(caught)))}
                        className={`rounded-lg px-3 py-1.5 text-left text-sm ${student.id === studentId ? "bg-ihh-blue text-on-primary" : "hover:bg-ihh-blue-soft"}`}
                      >
                        {student.name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
        {desk?.role === "admin" ? <Team team={desk.team} onChanged={() => load().catch((caught) => setError(errorText(caught)))} /> : null}
      </aside>
      <section className="flex flex-col gap-4">
        {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
        {!desk ? <div className="h-64 animate-pulse rounded-2xl bg-chip" /> : desk.role === "none" ? (
          <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Dit account hangt nog niet aan een klas, een leerkracht of een kind.</p>
        ) : !desk.file ? (
          <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Kies een leerling. Vertrouwelijke fiches blijven afgeschermd.</p>
        ) : (
          <File desk={desk} category={category} from={from} to={to} onFilter={(next) => {
            if (next.category !== undefined) setCategory(next.category);
            if (next.from !== undefined) setFrom(next.from);
            if (next.to !== undefined) setTo(next.to);
            load(next).catch((caught) => setError(errorText(caught)));
          }} onChanged={() => load().catch((caught) => setError(errorText(caught)))} />
        )}
      </section>
    </div>
  );
}

function groups(students: CareDesk["students"]): [string, CareDesk["students"]][] {
  const map = new Map<string, CareDesk["students"]>();
  for (const student of students) {
    const key = student.className ?? "Zonder klas";
    map.set(key, [...(map.get(key) ?? []), student]);
  }
  return [...map.entries()];
}

function File({
  desk,
  category,
  from,
  to,
  onFilter,
  onChanged,
}: {
  desk: CareDesk;
  category: CareCategory | "";
  from: string;
  to: string;
  onFilter: (next: { category?: CareCategory | ""; from?: string; to?: string }) => void;
  onChanged: () => void;
}) {
  const file = desk.file!;
  const family = !file.canWrite;
  const counts = categories.filter((item) => item.id).map((item) => ({
    ...item,
    count: file.notes.filter((note) => note.category === item.id).length,
  }));
  const [writing, setWriting] = useState(false);
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{file.student.className ?? "Geen klas"}</p>
          <h2 className="text-2xl font-semibold tracking-tight">{file.student.name}</h2>
        </div>
        {family ? <span className="rounded-full bg-chip px-3 py-1 text-xs font-medium text-muted">Enkel gedeelde maatregelen</span> : <span className="rounded-full bg-ihh-blue-soft px-3 py-1 text-xs font-medium text-ihh-blue">Intern dossier</span>}
      </header>
      {!family && file.notes.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {counts.map((item) => (
            <button key={item.id} type="button" onClick={() => onFilter({ category: category === item.id ? "" : item.id })} className={`rounded-2xl border px-3 py-2 text-left ${category === item.id ? "border-ihh-blue bg-ihh-blue-soft" : "border-line bg-surface"}`}>
              <span className="block text-lg font-semibold text-ihh-blue">{item.count}</span>
              <span className="text-xs text-muted">{item.label}</span>
            </button>
          ))}
        </div>
      ) : null}
      <Measures file={file} onChanged={onChanged} />
      {family ? (
        <p className="text-sm text-muted">Het logboek zelf is niet zichtbaar voor leerlingen of ouders.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="h-9 rounded-full bg-ihh-blue px-3 text-sm font-semibold text-on-primary" onClick={() => setWriting((value) => !value)}>{writing ? "Sluiten" : "Nieuwe fiche"}</button>
            {category ? <button type="button" className="h-9 rounded-full border border-line bg-surface px-3 text-sm" onClick={() => onFilter({ category: "" })}>Filter uit</button> : null}
            <input type="date" value={from} onChange={(event) => onFilter({ from: event.target.value })} className="h-9 rounded-xl border border-line bg-surface px-2 text-sm" aria-label="Van" />
            <input type="date" value={to} onChange={(event) => onFilter({ to: event.target.value })} className="h-9 rounded-xl border border-line bg-surface px-2 text-sm" aria-label="Tot" />
          </div>
          {writing ? <NoteForm studentId={file.student.id} onSaved={() => { setWriting(false); onChanged(); }} /> : null}
          <ol className="flex flex-col gap-3">
            {file.notes.length === 0 ? <p className="text-sm text-muted">Geen fiches in deze selectie.</p> : file.notes.map((note) => (
              <li key={note.id} className="grid grid-cols-[4.5rem_1fr] gap-3">
                <time className="pt-3 text-xs font-medium text-muted">{note.notedOn.slice(8)}/{note.notedOn.slice(5, 7)}</time>
                <article className={`rounded-2xl border bg-surface p-4 ${note.confidential ? "border-ink/20" : "border-line"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${note.category === "discipline" ? "bg-ihh-orange-soft text-ihh-orange-ink" : note.category === "medical" ? "bg-danger-soft text-danger" : note.category === "parents" ? "bg-chip text-muted" : "bg-ihh-blue-soft text-ihh-blue"}`}>
                      {categoryLabel[note.category]}
                    </span>
                    {note.confidential ? <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-medium text-on-primary">Vertrouwelijk</span> : null}
                    <span className="text-xs text-muted">{note.authorName}</span>
                  </div>
                  <h3 className="mt-2 font-semibold">{note.title}</h3>
                  {note.body ? <p className="mt-1 whitespace-pre-wrap text-sm">{note.body}</p> : null}
                  {note.mine || file.canModerate ? (
                    <button type="button" className="mt-2 text-xs font-medium text-ihh-orange" onClick={() => deleteCareNote({ data: note.id }).then(onChanged)}>Schrappen</button>
                  ) : null}
                </article>
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}

function Measures({ file, onChanged }: { file: NonNullable<CareDesk["file"]>; onChanged: () => void }) {
  const [kind, setKind] = useState<MeasureKind>("compensate");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [shared, setShared] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h3 className="font-semibold">STICORDI-maatregelen</h3>
      {file.measures.length === 0 ? <p className="mt-2 text-sm text-muted">Nog geen maatregelen.</p> : (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {file.measures.map((measure) => (
            <li key={measure.id} className={`rounded-xl border-l-4 bg-page px-3 py-2 text-sm ${measure.kind === "stimulate" ? "border-l-ok" : measure.kind === "compensate" ? "border-l-ihh-blue" : measure.kind === "remediate" ? "border-l-ihh-orange" : "border-l-danger"} ${measure.active ? "" : "opacity-60"}`}>
              <p className="text-xs font-medium text-muted">{kindLabel[measure.kind]}</p>
              <p className="font-medium">{measure.title}</p>
              {measure.detail ? <p className="text-muted">{measure.detail}</p> : null}
              <p className="text-xs text-muted">{measure.shared ? "Zichtbaar voor het gezin" : "Enkel intern"}{measure.active ? "" : " · gestopt"}</p>
              {file.canWrite ? (
                <div className="mt-1 flex flex-wrap gap-3">
                  <button type="button" className="text-xs font-medium text-ihh-blue" onClick={() => setMeasureFlags({ data: { id: measure.id, active: !measure.active, shared: measure.shared } }).then(onChanged).catch((caught) => setError(errorText(caught)))}>
                    {measure.active ? "Stopzetten" : "Activeren"}
                  </button>
                  {file.canShare ? (
                    <button type="button" className="text-xs font-medium text-ihh-orange" onClick={() => setMeasureFlags({ data: { id: measure.id, active: measure.active, shared: !measure.shared } }).then(onChanged).catch((caught) => setError(errorText(caught)))}>
                      {measure.shared ? "Niet meer delen" : "Delen met gezin"}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {file.canWrite ? (
        <div className="mt-3">
          <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => setOpen((value) => !value)}>{open ? "Sluiten" : "Maatregel toevoegen"}</button>
          {open ? (
            <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={(event) => {
              event.preventDefault();
              saveCareMeasure({ data: { studentId: file.student.id, kind, title, detail, shared } })
                .then(() => { setTitle(""); setDetail(""); setShared(false); setOpen(false); onChanged(); })
                .catch((caught) => setError(errorText(caught)));
            }}>
              <label className="flex flex-col gap-1.5 text-sm font-medium">Soort
                <select value={kind} onChange={(event) => setKind(event.target.value as MeasureKind)} className="h-11 rounded-xl border border-line px-3 font-normal">
                  {(Object.keys(kindLabel) as MeasureKind[]).map((item) => <option key={item} value={item}>{kindLabel[item]}</option>)}
                </select>
              </label>
              <Input label="Maatregel" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Extra tijd bij toetsen" required />
              <Input label="Toelichting" value={detail} onChange={(event) => setDetail(event.target.value)} />
              {file.canShare ? (
                <label className="flex items-end gap-2 text-sm">
                  <input type="checkbox" checked={shared} onChange={(event) => setShared(event.target.checked)} />
                  Deel met leerling en ouders
                </label>
              ) : <p className="self-end text-xs text-muted">Delen met het gezin kan enkel het zorgteam of de directie.</p>}
              <div className="sm:col-span-2"><Button type="submit">Bewaren</Button></div>
            </form>
          ) : null}
        </div>
      ) : null}
      {error ? <p className="mt-2 text-sm text-ihh-orange">{error}</p> : null}
    </section>
  );
}

function NoteForm({ studentId, onSaved }: { studentId: string; onSaved: () => void }) {
  const [category, setCategory] = useState<CareCategory>("care");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [notedOn, setNotedOn] = useState("");
  const [confidential, setConfidential] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      saveCareNote({ data: { studentId, category, title, body, confidential, notedOn } })
        .then(() => { setTitle(""); setBody(""); setConfidential(false); onSaved(); })
        .catch((caught) => setError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <h3 className="font-semibold">Nieuwe fiche</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium">Categorie
          <select value={category} onChange={(event) => setCategory(event.target.value as CareCategory)} className="h-11 rounded-xl border border-line px-3 font-normal">
            {categories.filter((item) => item.id).map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <Input label="Datum" type="date" value={notedOn} onChange={(event) => setNotedOn(event.target.value)} />
      </div>
      <Input label="Titel" value={title} onChange={(event) => setTitle(event.target.value)} required />
      <label className="flex flex-col gap-1.5 text-sm font-medium">Notitie
        <textarea value={body} onChange={(event) => setBody(event.target.value)} className="min-h-24 rounded-xl border border-line px-3 py-2 font-normal" />
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={confidential} onChange={(event) => setConfidential(event.target.checked)} className="mt-1" />
        <span>Vertrouwelijk. Enkel jij, het zorgteam en de directie kunnen dit lezen. Andere leerkrachten zien de fiche niet.</span>
      </label>
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      <Button type="submit" loading={busy}>Fiche bewaren</Button>
    </form>
  );
}

function Team({ team, onChanged }: { team: CareDesk["team"]; onChanged: () => void }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <section className="rounded-2xl border border-line bg-surface p-3">
      <h2 className="text-sm font-semibold">Zorgteam</h2>
      <p className="mt-1 text-xs text-muted">Zij lezen ook vertrouwelijke fiches.</p>
      <ul className="mt-2 flex flex-col gap-1">
        {team.map((member) => (
          <li key={member.userId} className="flex items-center justify-between gap-2 text-sm">
            <span>{member.name}</span>
            <button type="button" className="text-xs text-ihh-orange" onClick={() => removeCareMember({ data: member.userId }).then(onChanged).catch((caught) => setError(errorText(caught)))}>Weg</button>
          </li>
        ))}
      </ul>
      <form className="mt-2 flex flex-col gap-2" onSubmit={(event) => {
        event.preventDefault();
        addCareMember({ data: email }).then(() => { setEmail(""); onChanged(); }).catch((caught) => setError(errorText(caught)));
      }}>
        <Input label="E-mail personeel" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <Button type="submit" size="sm">Toevoegen</Button>
      </form>
      {error ? <p className="mt-1 text-xs text-ihh-orange">{error}</p> : null}
    </section>
  );
}
