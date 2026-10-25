import { useEffect, useState } from "react";
import { PlatformShell } from "@/features/platform/shell";
import { addCareMember, deleteCareNote, getCareDesk, markStudentLeft, removeCareMember, saveCareMeasure, saveCareNote, saveIncident, setMeasureFlags } from "@/features/care/api";
import type { CareAudience, CareCategory, CareDesk, MeasureKind } from "@/features/care/types";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { HelpNote } from "@/components/ui/help-note";
import { Input } from "@/components/ui/input";
import { GuardianEditor } from "@/features/profile/guardians";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

const categories: { id: CareCategory | ""; label: string }[] = [
  { id: "", label: "Alles" },
  { id: "care", label: "Zorg" },
  { id: "discipline", label: "Discipline" },
  { id: "medical", label: "Medisch" },
  { id: "parents", label: "Oudercontact" },
  { id: "council", label: "Klassenraad" },
  { id: "clb", label: "CLB" },
];

const categoryLabel: Record<CareCategory, string> = {
  care: "Zorg",
  discipline: "Discipline",
  medical: "Medisch",
  parents: "Oudercontact",
  council: "Klassenraad",
  clb: "CLB",
};

const audienceLabel: Record<CareAudience, string> = {
  family: "Zichtbaar voor de leerling",
  teachers: "Enkel leerkrachten",
  internal: "Enkel zorg en CLB",
};

const kindLabel: Record<MeasureKind, string> = {
  stimulate: "Stimulerend",
  compensate: "Compenserend",
  remediate: "Temporiserend",
  dispense: "Individuerend",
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
      <h1 className="text-2xl font-semibold tracking-tight">Leerlingvolgsysteem</h1>
      <p className="text-sm text-muted">Meld je aan om het leerlingvolgsysteem te openen.</p>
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
          <p className="text-sm font-medium text-ihh-blue">Opvolging</p>
          <h1 className="text-2xl font-semibold tracking-tight">Leerlingvolgsysteem</h1>
          <HelpNote>
            <p>
              {desk?.role === "family"
                ? "Hier staan de notities en afspraken die de school met jou deelt."
                : "Wat je hier toevoegt, ziet de leerling meteen. Vink enkel aan als iets intern moet blijven."}
            </p>
            {desk && desk.role !== "family" && desk.role !== "none" ? (
              <p className="mt-1 text-xs">Zorgdossiers van minderjarigen horen op een server die de directie of de DPO goedkeurt. Zet dat vast vóór er echte dossiers in staan.</p>
            ) : null}
          </HelpNote>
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
        {desk && desk.alerts.length > 0 ? (
          <div className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger">
            <p className="font-semibold">Te veel ongewettigde afwezigheden</p>
            <ul className="mt-1">{desk.alerts.map((item) => <li key={item.id}>{item.name}: {item.detail}</li>)}</ul>
          </div>
        ) : null}
        {desk && desk.detentions.length > 0 && desk.role !== "family" ? (
          <div className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
            <p className="font-semibold">Strafstudie</p>
            <ul className="mt-1 text-muted">{desk.detentions.map((item) => <li key={item.id}>{item.name}: {item.detail}</li>)}</ul>
          </div>
        ) : null}
        {!desk ? <div className="h-64 animate-pulse rounded-2xl bg-chip" /> : desk.role === "none" ? (
          <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Dit account hangt nog niet aan een klas, een leerkracht of een kind.</p>
        ) : !desk.file ? (
          <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Kies links een leerling. Je ziet daarna de afspraken en de notities.</p>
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
  const family = desk.role === "family";
  const [pane, setPane] = useState<"overzicht" | "contact">("overzicht");
  const counts = categories.filter((item) => item.id).map((item) => ({
    ...item,
    count: file.notes.filter((note) => note.category === item.id).length,
  }));
  const [writing, setWriting] = useState(false);
  return (
    <>
      <header className="rounded-2xl border border-line bg-surface p-4">
        <div className="flex flex-wrap items-center gap-4">
          {file.photo ? (
            <img src={file.photo} alt="" className="size-16 rounded-full object-cover" />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-full bg-ihh-blue text-lg font-semibold text-on-primary">
              {file.student.name.split(" ").slice(0, 2).map((part) => part[0] ?? "").join("")}
            </span>
          )}
          <div className="min-w-0">
            <p className="text-sm text-muted">{file.student.className ?? "Geen klas"}{file.number ? ` · ${file.number}` : ""}</p>
            <h2 className="text-2xl font-semibold tracking-tight">{file.student.name}</h2>
            <p className="text-sm text-muted">{file.tutors.length > 0 ? `Titularis: ${file.tutors.join(", ")}` : "Nog geen titularis"}</p>
          </div>
          {family ? <span className="ml-auto rounded-full bg-ihh-blue-soft px-3 py-1 text-xs font-medium text-ihh-blue">Wat de school met jou deelt</span> : null}
          {desk.role === "admin" ? (
            <button type="button" className="ml-auto text-sm font-semibold text-ihh-blue" onClick={() => markStudentLeft({ data: { studentId: file.student.id, left: !file.leftOn } }).then(onChanged)}>
              {file.leftOn ? "Weer ingeschreven" : "Leerling verlaten"}
            </button>
          ) : null}
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => setPane("overzicht")} className={`h-9 rounded-full px-3 text-sm font-medium ${pane === "overzicht" ? "bg-ihh-blue text-on-primary" : "border border-line"}`}>Overzicht</button>
          <button type="button" onClick={() => setPane("contact")} className={`h-9 rounded-full px-3 text-sm font-medium ${pane === "contact" ? "bg-ihh-blue text-on-primary" : "border border-line"}`}>Contact</button>
        </div>
      </header>
      {pane === "contact" ? (
        <section className="rounded-2xl border border-line bg-surface p-4">
          <h3 className="font-semibold">Ouders</h3>
          {desk.role === "admin" ? (
            <GuardianEditor studentId={file.student.id} onSaved={onChanged} />
          ) : file.contacts.length === 0 ? <p className="mt-2 text-sm text-muted">Nog geen ouderadressen. Het secretariaat vult die in.</p> : (
            <ul className="mt-2 flex flex-col gap-2">
              {file.contacts.map((contact) => (
                <li key={`${contact.name}-${contact.email}`} className="text-sm">
                  <span className="font-medium">{contact.name}</span>
                  {contact.email ? <span className="text-muted"> · {contact.email}</span> : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <>
      <div className="grid gap-3 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-4">
          <h3 className="font-semibold">Gezondheid</h3>
          <p className="mt-1 text-sm text-muted">Allergie, medicatie of een andere medische notitie.</p>
          <ul className="mt-3 flex flex-col gap-2">
            {file.notes.filter((note) => note.category === "medical").length === 0 ? <li className="text-sm text-muted">Niets ingevuld.</li> : file.notes.filter((note) => note.category === "medical").map((note) => (
              <li key={note.id} className="rounded-xl bg-page px-3 py-2 text-sm">
                <p className="font-medium">{note.title}</p>
                {note.body ? <p className="text-muted">{note.body}</p> : null}
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-line bg-ihh-orange-soft/40 p-4">
          <h3 className="font-semibold">Ondersteuning</h3>
          <p className="mt-1 text-sm text-muted">Afspraken die in de klas gelden, zoals extra tijd of een aangepaste taak.</p>
          <ul className="mt-3 flex flex-col gap-2">
            {file.measures.filter((measure) => measure.active).length === 0 ? <li className="text-sm text-muted">Nog geen actieve afspraak.</li> : file.measures.filter((measure) => measure.active).map((measure) => (
              <li key={measure.id} className="rounded-xl bg-surface px-3 py-2 text-sm">
                <p className="text-xs font-medium text-muted">{kindLabel[measure.kind]}</p>
                <p className="font-medium">{measure.title}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Incidents file={file} canWrite={file.canWrite && !family} onChanged={onChanged} />
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h3 className="font-semibold">Klassenraad en oudercontact</h3>
        <p className="mt-1 text-sm text-muted">Notities van een gesprek of de klassenraad. Zet ze op enkel leerkrachten als ouders en leerlingen ze niet mogen zien.</p>
        <ul className="mt-3 flex flex-col gap-2">
          {file.notes.filter((note) => note.category === "council" || note.category === "parents").length === 0 ? <li className="text-sm text-muted">Nog niets genoteerd.</li> : file.notes.filter((note) => note.category === "council" || note.category === "parents").map((note) => (
            <li key={note.id} className="rounded-xl bg-page px-3 py-2 text-sm">
              <p className="text-xs font-medium text-muted">{categoryLabel[note.category]} · {audienceLabel[note.audience]}</p>
              <p className="font-medium">{note.title}</p>
              {note.body ? <p className="text-muted">{note.body}</p> : null}
            </li>
          ))}
        </ul>
      </section>
      <Measures file={file} onChanged={onChanged} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Notities</h3>
        {!family ? (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="h-9 rounded-full bg-ihh-blue px-3 text-sm font-semibold text-on-primary" onClick={() => setWriting((value) => !value)}>{writing ? "Sluiten" : "Notitie toevoegen"}</button>
            <DateField ariaLabel="Van" value={from} onChange={(iso) => onFilter({ from: iso })} className="h-9 w-28 rounded-xl border border-line bg-surface px-2 text-sm" />
            <DateField ariaLabel="Tot" value={to} onChange={(iso) => onFilter({ to: iso })} className="h-9 w-28 rounded-xl border border-line bg-surface px-2 text-sm" />
          </div>
        ) : null}
      </div>
      {!family && writing ? <NoteForm studentId={file.student.id} onSaved={() => { setWriting(false); onChanged(); }} /> : null}
      {!family && file.notes.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {counts.map((item) => (
            <button key={item.id} type="button" onClick={() => onFilter({ category: category === item.id ? "" : item.id })} className={`rounded-full border px-3 py-1 text-sm ${category === item.id ? "border-ihh-blue bg-ihh-blue-soft text-ihh-blue" : "border-line bg-surface"}`}>
              {item.label} · {item.count}
            </button>
          ))}
        </div>
      ) : null}
      <ol className="flex flex-col gap-3">
        {file.notes.length === 0 ? <p className="rounded-2xl border border-dashed border-line bg-surface p-4 text-sm text-muted">{family ? "Er staan nog geen notities voor jou." : "Nog geen notities in deze selectie."}</p> : file.notes.map((note) => (
          <li key={note.id} className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <time className="font-medium text-muted">{note.notedOn.slice(8)}/{note.notedOn.slice(5, 7)}/{note.notedOn.slice(0, 4)}</time>
              <span className={`rounded-full px-2 py-0.5 font-medium ${note.category === "discipline" ? "bg-ihh-orange-soft text-ihh-orange-ink" : note.category === "medical" ? "bg-danger-soft text-danger" : note.category === "parents" ? "bg-chip text-muted" : "bg-ihh-blue-soft text-ihh-blue"}`}>
                {categoryLabel[note.category]}
              </span>
              {family ? null : <span className={`rounded-full px-2 py-0.5 font-medium ${note.audience === "internal" ? "bg-ink text-on-primary" : note.audience === "teachers" ? "bg-ihh-orange-soft text-ihh-orange-ink" : "bg-ihh-blue-soft text-ihh-blue"}`}>{audienceLabel[note.audience]}</span>}
              <span className="text-muted">{note.authorName}</span>
            </div>
            <h3 className="mt-2 font-semibold">{note.title}</h3>
            {note.body ? <p className="mt-1 whitespace-pre-wrap text-sm">{note.body}</p> : null}
            {note.mine || file.canModerate ? (
              <button type="button" className="mt-2 text-xs font-medium text-ihh-orange" onClick={() => deleteCareNote({ data: note.id }).then(onChanged)}>Schrappen</button>
            ) : null}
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
  const [shared, setShared] = useState(true);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h3 className="font-semibold">Afspraken</h3>
      <p className="mt-1 text-sm text-muted">Extra tijd, een aangepaste taak of een andere afspraak. Die staat bij de leerling, tenzij je ze intern houdt.</p>
      {file.measures.length === 0 ? <p className="mt-2 text-sm text-muted">Nog geen maatregelen.</p> : (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {file.measures.map((measure) => (
            <li key={measure.id} className={`rounded-xl border-l-4 bg-page px-3 py-2 text-sm ${measure.kind === "stimulate" ? "border-l-ok" : measure.kind === "compensate" ? "border-l-ihh-blue" : measure.kind === "remediate" ? "border-l-ihh-orange" : "border-l-danger"} ${measure.active ? "" : "opacity-60"}`}>
              <p className="text-xs font-medium text-muted">{kindLabel[measure.kind]}</p>
              <p className="font-medium">{measure.title}</p>
              {measure.detail ? <p className="text-muted">{measure.detail}</p> : null}
              <p className="text-xs text-muted">{measure.shared ? "Zichtbaar voor de leerling" : "Enkel voor de school"}{measure.active ? "" : " · gestopt"}</p>
              {file.canWrite ? (
                <div className="mt-1 flex flex-wrap gap-3">
                  <button type="button" className="text-xs font-medium text-ihh-blue" onClick={() => setMeasureFlags({ data: { id: measure.id, active: !measure.active, shared: measure.shared } }).then(onChanged).catch((caught) => setError(errorText(caught)))}>
                    {measure.active ? "Stopzetten" : "Activeren"}
                  </button>
                  {file.canShare ? (
                    <button type="button" className="text-xs font-medium text-ihh-orange" onClick={() => setMeasureFlags({ data: { id: measure.id, active: measure.active, shared: !measure.shared } }).then(onChanged).catch((caught) => setError(errorText(caught)))}>
                      {measure.shared ? "Intern houden" : "Tonen aan de leerling"}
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
          <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => setOpen((value) => !value)}>{open ? "Sluiten" : "Afspraak toevoegen"}</button>
          {open ? (
            <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={(event) => {
              event.preventDefault();
              saveCareMeasure({ data: { studentId: file.student.id, kind, title, detail, shared } })
                .then(() => { setTitle(""); setDetail(""); setShared(true); setOpen(false); onChanged(); })
                .catch((caught) => setError(errorText(caught)));
            }}>
              <label className="flex flex-col gap-1.5 text-sm font-medium">Soort
                <select value={kind} onChange={(event) => setKind(event.target.value as MeasureKind)} className="h-11 rounded-xl border border-line px-3 font-normal">
                  {(Object.keys(kindLabel) as MeasureKind[]).map((item) => <option key={item} value={item}>{kindLabel[item]}</option>)}
                </select>
              </label>
              <Input label="Afspraak" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Extra tijd bij toetsen" required />
              <Input label="Toelichting" value={detail} onChange={(event) => setDetail(event.target.value)} />
              <label className="flex items-end gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={shared} onChange={(event) => setShared(event.target.checked)} />
                Tonen aan de leerling en de ouders
              </label>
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
  const [audience, setAudience] = useState<CareAudience>("family");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      saveCareNote({ data: { studentId, category, title, body, audience, notedOn } })
        .then(() => { setTitle(""); setBody(""); setAudience("family"); onSaved(); })
        .catch((caught) => setError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <h3 className="font-semibold">Nieuwe notitie</h3>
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
      <fieldset className="flex flex-col gap-2 text-sm">
        <legend className="font-medium">Wie mag dit lezen?</legend>
        <label className="flex items-start gap-2">
          <input type="radio" name="audience" checked={audience === "family"} onChange={() => setAudience("family")} className="mt-1" />
          <span>Leerling en ouders mogen dit zien.</span>
        </label>
        <label className="flex items-start gap-2">
          <input type="radio" name="audience" checked={audience === "teachers"} onChange={() => setAudience("teachers")} className="mt-1" />
          <span>Enkel leerkrachten. Ouders en leerlingen zien deze notitie niet.</span>
        </label>
        <label className="flex items-start gap-2">
          <input type="radio" name="audience" checked={audience === "internal"} onChange={() => setAudience("internal")} className="mt-1" />
          <span>Intern. Enkel het zorgteam en de directie. Andere leerkrachten zien ze niet.</span>
        </label>
      </fieldset>
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      <Button type="submit" loading={busy}>Notitie bewaren</Button>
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

function Incidents({ file, canWrite, onChanged }: { file: NonNullable<CareDesk["file"]>; canWrite: boolean; onChanged: () => void }) {
  const [kind, setKind] = useState("pesten");
  const [fact, setFact] = useState("");
  const [sanction, setSanction] = useState("");
  const [detentionOn, setDetentionOn] = useState("");
  const [error, setError] = useState<string | null>(null);
  if (file.incidents.length === 0 && !canWrite) return null;
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h3 className="font-semibold">Incidenten</h3>
      <ul className="mt-2 flex flex-col gap-2">
        {file.incidents.map((item) => (
          <li key={item.id} className="text-sm">
            <span className="font-medium">{item.notedOn} · {item.kind}</span>
            <span className="text-muted"> — {item.fact}{item.sanction ? ` · ${item.sanction}` : ""}{item.detentionOn ? ` · strafstudie ${item.detentionOn}` : ""}</span>
          </li>
        ))}
      </ul>
      {canWrite ? (
        <form className="mt-3 grid gap-2 sm:grid-cols-2" onSubmit={(event) => {
          event.preventDefault();
          saveIncident({ data: { studentId: file.student.id, kind, fact, sanction, notedOn: "", detentionOn } })
            .then(() => { setFact(""); onChanged(); })
            .catch((caught) => setError(errorText(caught)));
        }}>
          <select value={kind} onChange={(event) => setKind(event.target.value)} className="h-10 rounded-xl border border-line px-2 text-sm">
            <option value="pesten">Pesten</option>
            <option value="gsm">GSM</option>
            <option value="telaat">Te laat</option>
            <option value="materiaal">Materiaal</option>
            <option value="andere">Andere</option>
          </select>
          <select value={sanction} onChange={(event) => setSanction(event.target.value)} className="h-10 rounded-xl border border-line px-2 text-sm">
            <option value="">Geen maatregel</option>
            <option value="nota">Nota</option>
            <option value="strafstudie">Strafstudie</option>
            <option value="schorsing">Schorsing</option>
          </select>
          <Input label="Wat gebeurde er?" value={fact} onChange={(event) => setFact(event.target.value)} required />
          <Input label="Strafstudie op" type="date" value={detentionOn} onChange={(event) => setDetentionOn(event.target.value)} />
          <Button type="submit">Noteren</Button>
        </form>
      ) : null}
      {error ? <p className="mt-1 text-sm text-ihh-orange">{error}</p> : null}
    </section>
  );
}
