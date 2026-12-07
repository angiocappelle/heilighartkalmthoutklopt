import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  carryClassMarks,
  carryPupilMarks,
  clearClassRule,
  copyBookColumns,
  createScoreBook,
  getScoreBookDesk,
  linkBookTeacher,
  listScoreBooks,
  mergeSubjects,
  saveBookColumn,
  saveClassRule,
  setBookOnReport,
  unlinkBookTeacher,
  type BookColumn,
  type BookDetail,
  type BookHome,
  type BookRow,
} from "@/features/scores/books";
import { deleteAssessment } from "@/features/scores/api";
import type { RoundMode, RoundTo, ScoreKind } from "@/features/scores/calc";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { HelpNote } from "@/components/ui/help-note";
import { Input } from "@/components/ui/input";

const kindLabel: Record<ScoreKind, string> = {
  quiz: "Toets",
  synthesis: "Synthese",
  task: "Taak",
  practice: "Praktijk",
  exam: "Examen",
};

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

function selectClass(className = ""): string {
  return `h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm font-normal ${className}`;
}

export function GradeBooksDesk() {
  const [home, setHome] = useState<BookHome | null>(null);
  const [classId, setClassId] = useState("");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState("");
  const [detail, setDetail] = useState<BookDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [making, setMaking] = useState(false);

  function loadList() {
    listScoreBooks().then(setHome).catch((caught) => setError(errorText(caught)));
  }

  function loadDetail(key = picked) {
    const [nextClass, nextSubject] = key.split("|");
    if (!nextClass || !nextSubject) return;
    getScoreBookDesk({ data: { classId: nextClass, subjectId: nextSubject } })
      .then(setDetail)
      .catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { loadList(); }, []);

  const books = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (home?.books ?? []).filter((book) => {
      if (classId && book.classId !== classId) return false;
      if (!needle) return true;
      const teachers = book.teachers.map((item) => item.name).join(" ");
      return `${book.className} ${book.subjectName} ${teachers}`.toLowerCase().includes(needle);
    });
  }, [home, classId, query]);

  const showList = classId !== "" || query.trim().length >= 2;

  return (
    <div className="flex flex-col gap-4">
      <HelpNote label="Wat kan je hier?">
        <p>Een puntenboek is één vak in één klas. Twee collega’s die je koppelt, vullen hetzelfde boek. De punten hangen aan de klas, niet aan een leerkracht.</p>
        <p className="mt-1">Staat een evaluatie op de verkeerde klas of periode, verplaats de kolom. Het rapport volgt dan vanzelf. Een leerling die van klas veranderde, neem je apart mee.</p>
        <p className="mt-1">Een vak kan voor één klas een andere rekenregel hebben, of helemaal van het rapport af. Samenvoegen gebruik je als hetzelfde vak twee keer in de lijst staat.</p>
      </HelpNote>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {note ? <p className="text-sm text-ok">{note}</p> : null}
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Boeken</h2>
          <Button type="button" variant="outline" size="sm" onClick={() => setMaking((open) => !open)}>{making ? "Sluiten" : "Nieuw puntenboek"}</Button>
        </div>
        {making && home ? (
          <NewBook
            home={home}
            onError={setError}
            onDone={(message, key) => {
              setNote(message);
              setMaking(false);
              setPicked(key);
              loadList();
              loadDetail(key);
            }}
          />
        ) : null}
        <div className="mt-3 grid gap-2 sm:grid-cols-[12rem_1fr]">
          <label className="flex flex-col gap-1 text-sm font-medium">Klas
            <select value={classId} onChange={(event) => setClassId(event.target.value)} className={selectClass()}>
              <option value="">Kies een klas</option>
              {(home?.classes ?? []).filter((item) => !item.closed).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <Input label="Zoeken" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Klas, vak of leerkracht" />
        </div>
        {query.trim() ? <p className="mt-1 text-xs text-muted">{books.length} resultaten</p> : null}
        {!showList ? <p className="mt-3 text-sm text-muted">Kies een klas, of zoek op vak of leerkracht.</p> : books.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Geen puntenboek. Maak er een, of koppel het vak bij de leerkrachten.</p>
        ) : (
          <ul className="mt-3 flex max-h-80 flex-col gap-1 overflow-auto">
            {books.map((book) => (
              <li key={`${book.classId}|${book.subjectId}`}>
                <BookButton book={book} active={picked === `${book.classId}|${book.subjectId}`} onPick={() => {
                  const key = `${book.classId}|${book.subjectId}`;
                  setPicked(key);
                  setNote(null);
                  setError(null);
                  loadDetail(key);
                }} />
              </li>
            ))}
          </ul>
        )}
      </section>
      {detail && picked === `${detail.classId}|${detail.subjectId}` ? (
        <BookDesk
          detail={detail}
          onError={setError}
          onNote={setNote}
          onReload={() => { loadList(); loadDetail(); }}
        />
      ) : null}
    </div>
  );
}

function BookButton({ book, active, onPick }: { book: BookRow; active: boolean; onPick: () => void }) {
  const names = book.teachers.map((item) => item.name).join(", ");
  return (
    <button type="button" onClick={onPick} className={`flex w-full flex-col items-start gap-0.5 rounded-xl px-3 py-2 text-left ${active ? "bg-ihh-blue text-on-primary" : "hover:bg-ihh-blue-soft"}`}>
      <span className="text-sm font-semibold">{book.className} · {book.subjectName}</span>
      <span className={`text-xs ${active ? "text-on-primary/80" : "text-muted"}`}>
        {names || "Nog geen collega"}
        {" · "}{book.columns} {book.columns === 1 ? "kolom" : "kolommen"}
        {book.onReport ? "" : " · niet op het rapport"}
        {book.ownRule ? " · eigen regel" : ""}
        {book.closed ? " · klas afgesloten" : ""}
      </span>
    </button>
  );
}

function NewBook({ home, onDone, onError }: { home: BookHome; onDone: (message: string, key: string) => void; onError: (value: string) => void }) {
  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [teacherA, setTeacherA] = useState("");
  const [teacherB, setTeacherB] = useState("");
  const [busy, setBusy] = useState(false);
  const open = home.classes.filter((item) => !item.closed);
  return (
    <form className="mt-3 grid gap-3 rounded-xl bg-page p-3 sm:grid-cols-2" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      const unique = [...new Set([teacherA, teacherB].filter(Boolean))];
      createScoreBook({ data: { classId, subjectId, subjectName, teacherIds: unique } })
        .then((made) => onDone("Het puntenboek staat klaar. De gekoppelde collega’s vullen hetzelfde boek.", `${made.classId}|${made.subjectId}`))
        .catch((caught) => onError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <label className="flex flex-col gap-1.5 text-sm font-medium">Klas
        <select required value={classId} onChange={(event) => setClassId(event.target.value)} className={selectClass()}>
          <option value="">Kies</option>
          {open.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">Bestaand vak
        <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className={selectClass()}>
          <option value="">Of typ een nieuw vak</option>
          {home.subjects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <Input label="Nieuw vak" value={subjectName} onChange={(event) => setSubjectName(event.target.value)} placeholder="Techniek" hint="Laat leeg als je hierboven een vak koos." />
      <span className="hidden sm:block" />
      <TeacherSelect label="Collega 1" value={teacherA} teachers={home.teachers} onChange={setTeacherA} />
      <TeacherSelect label="Collega 2" value={teacherB} teachers={home.teachers} onChange={setTeacherB} optional />
      <div className="sm:col-span-2"><Button type="submit" loading={busy}>Puntenboek maken</Button></div>
      {teacherIdsWarning(teacherA, teacherB)}
    </form>
  );
}

function teacherIdsWarning(teacherA: string, teacherB: string) {
  if (teacherA && teacherB && teacherA === teacherB) return <p className="text-sm text-ihh-orange sm:col-span-2">Kies twee verschillende collega’s, of laat de tweede leeg.</p>;
  return null;
}

function TeacherSelect({ label, value, teachers, onChange, optional = false }: { label: string; value: string; teachers: { id: string; name: string }[]; onChange: (value: string) => void; optional?: boolean }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">{label}
      <select required={!optional} value={value} onChange={(event) => onChange(event.target.value)} className={selectClass()}>
        <option value="">{optional ? "Niemand" : "Kies"}</option>
        {teachers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>
  );
}

function BookDesk({ detail, onError, onNote, onReload }: { detail: BookDetail; onError: (value: string) => void; onNote: (value: string) => void; onReload: () => void }) {
  const [teacherId, setTeacherId] = useState("");
  const [busy, setBusy] = useState(false);
  function run(job: Promise<string>) {
    setBusy(true);
    job.then((message) => { onNote(message); onReload(); }).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
  }
  const free = detail.allTeachers.filter((item) => !detail.teachers.some((teacher) => teacher.id === item.id));
  return (
    <>
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">{detail.className} · {detail.subjectName}</h2>
            <p className="mt-1 text-sm text-muted">Wie hier staat, mag punten invullen. Schrappen haalt alleen de toegang weg, niet de cijfers.</p>
          </div>
          <Link to="/punten" search={{ klas: detail.classId, vak: detail.subjectId }} className="inline-flex h-10 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary">Punten invullen</Link>
        </div>
        <ul className="mt-3 flex flex-col gap-2">
          {detail.teachers.length === 0 ? <li className="text-sm text-muted">Nog geen collega. Het boek blijft zichtbaar voor de beheerder.</li> : null}
          {detail.teachers.map((teacher) => (
            <li key={teacher.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2">
              <span className="text-sm font-medium">{teacher.name}</span>
              <Button type="button" variant="outline" size="sm" loading={busy} onClick={() => run(unlinkBookTeacher({ data: { classId: detail.classId, subjectId: detail.subjectId, teacherId: teacher.id } }))}>Loskoppelen</Button>
            </li>
          ))}
        </ul>
        <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(event) => {
          event.preventDefault();
          if (!teacherId) return;
          run(linkBookTeacher({ data: { classId: detail.classId, subjectId: detail.subjectId, teacherId } }));
          setTeacherId("");
        }}>
          <label className="flex min-w-48 flex-1 flex-col gap-1.5 text-sm font-medium">Collega toevoegen
            <select value={teacherId} onChange={(event) => setTeacherId(event.target.value)} className={selectClass()}>
              <option value="">Kies</option>
              {free.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <Button type="submit" loading={busy} disabled={!teacherId}>Koppelen</Button>
        </form>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
        <h2 className="font-semibold">Op het rapport</h2>
        <label className="mt-2 flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={detail.onReport}
            onChange={(event) => run(setBookOnReport({ data: { classId: detail.classId, subjectId: detail.subjectId, onReport: event.target.checked } }))}
          />
          <span>{detail.subjectName} tonen op het rapport van {detail.className}. Uitvinken verbergt het vak, de punten blijven in het boek.</span>
        </label>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
        <h2 className="font-semibold">Evaluaties</h2>
        <p className="mt-1 text-sm text-muted">Pas titel, soort, maximum, weging en datum aan, of zet de kolom op een andere klas of periode. De ingevulde punten verhuizen mee.</p>
        {detail.periods.length === 0 ? <p className="mt-3 text-sm text-muted">Maak eerst een rapportperiode bij Punten.</p> : null}
        <div className="mt-3 flex flex-col gap-4">
          {detail.periods.map((period) => (
            <div key={period.id}>
              <h3 className="text-sm font-semibold text-ihh-blue">{period.name}</h3>
              {period.columns.length === 0 ? <p className="mt-1 text-sm text-muted">Nog geen evaluaties.</p> : (
                <ul className="mt-2 flex flex-col gap-2">
                  {period.columns.map((column) => (
                    <ColumnCard key={column.id} column={column} detail={detail} onError={onError} onDone={(message) => { onNote(message); onReload(); }} />
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <CopyCard detail={detail} onError={onError} onDone={(message) => { onNote(message); onReload(); }} />
      <CarryCard detail={detail} onError={onError} onDone={(message) => { onNote(message); onReload(); }} />
      <RuleCard detail={detail} onError={onError} onDone={(message) => { onNote(message); onReload(); }} />
      <MergeCard detail={detail} onError={onError} onDone={(message) => { onNote(message); onReload(); }} />
    </>
  );
}

function ColumnCard({ column, detail, onDone, onError }: { column: BookColumn; detail: BookDetail; onDone: (message: string) => void; onError: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [kind, setKind] = useState<ScoreKind>(column.kind);
  const [maxScore, setMaxScore] = useState(String(column.maxScore));
  const [weight, setWeight] = useState(String(column.weight));
  const [date, setDate] = useState(column.date);
  const [visibleOn, setVisibleOn] = useState(column.visibleOn);
  const [classId, setClassId] = useState(detail.classId);
  const [periodId, setPeriodId] = useState(column.periodId);
  const [subjectId, setSubjectId] = useState(detail.subjectId);
  const [busy, setBusy] = useState(false);
  const [wipe, setWipe] = useState(false);
  useEffect(() => {
    setTitle(column.title);
    setKind(column.kind);
    setMaxScore(String(column.maxScore));
    setWeight(String(column.weight));
    setDate(column.date);
    setVisibleOn(column.visibleOn);
    setClassId(detail.classId);
    setPeriodId(column.periodId);
    setSubjectId(detail.subjectId);
  }, [column, detail.classId, detail.subjectId]);
  return (
    <li className="rounded-xl bg-page p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">{column.title}</p>
          <p className="text-xs text-muted">{kindLabel[column.kind]} · /{column.maxScore} · ×{column.weight} · {column.marks} ingevuld{column.outside ? ` · ${column.outside} van een andere klas` : ""}</p>
        </div>
        <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => setOpen((value) => !value)}>{open ? "Sluiten" : "Aanpassen"}</button>
      </div>
      {open ? (
        <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={(event) => {
          event.preventDefault();
          setBusy(true);
          saveBookColumn({ data: {
            id: column.id, title, kind, maxScore: Number(maxScore.replace(",", ".")), weight: Number(weight.replace(",", ".")),
            date, visibleOn, classId, periodId, subjectId,
          } })
            .then(onDone)
            .catch((caught) => onError(errorText(caught)))
            .finally(() => setBusy(false));
        }}>
          <Input label="Titel" value={title} onChange={(event) => setTitle(event.target.value)} required />
          <label className="flex flex-col gap-1.5 text-sm font-medium">Soort
            <select value={kind} onChange={(event) => setKind(event.target.value as ScoreKind)} className={selectClass()}>
              {(Object.keys(kindLabel) as ScoreKind[]).map((item) => <option key={item} value={item}>{kindLabel[item]}{item === "exam" ? " · examen" : " · dagelijks werk"}</option>)}
            </select>
          </label>
          <Input label="Maximum" value={maxScore} onChange={(event) => setMaxScore(event.target.value)} />
          <Input label="Weging" value={weight} onChange={(event) => setWeight(event.target.value)} />
          <label className="flex flex-col gap-1.5 text-sm font-medium">Datum
            <DateField value={date} onChange={setDate} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Zichtbaar voor leerlingen
            <DateField value={visibleOn} onChange={setVisibleOn} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Klas op het rapport
            <select value={classId} onChange={(event) => setClassId(event.target.value)} className={selectClass()}>
              {detail.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Periode
            <select value={periodId} onChange={(event) => setPeriodId(event.target.value)} className={selectClass()}>
              {detail.periods.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">Vak
            <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className={selectClass()}>
              {detail.subjects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <Button type="submit" loading={busy}>Bewaren</Button>
            <Button type="button" variant="outline" onClick={() => setWipe((value) => !value)}>Schrappen</Button>
          </div>
          <p className="text-xs text-muted sm:col-span-2">Leeg laten bij zichtbaar: de punten zijn meteen zichtbaar, tenzij de school ze tijdens examens verbergt. Een verplaatsing stuurt geen mail.</p>
        </form>
      ) : null}
      {wipe ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <p className="text-sm">De punten van deze kolom verdwijnen.</p>
          <Button type="button" variant="outline" size="sm" loading={busy} onClick={() => {
            setBusy(true);
            deleteAssessment({ data: column.id }).then(() => onDone("De evaluatie is geschrapt.")).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
          }}>Ja, schrappen</Button>
        </div>
      ) : null}
    </li>
  );
}

function CopyCard({ detail, onDone, onError }: { detail: BookDetail; onDone: (message: string) => void; onError: (value: string) => void }) {
  const withColumns = detail.periods.filter((period) => period.columns.length > 0);
  const [periodId, setPeriodId] = useState(withColumns[0]?.id ?? "");
  const period = detail.periods.find((item) => item.id === periodId) ?? withColumns[0];
  const [columns, setColumns] = useState<string[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [linkTeachers, setLinkTeachers] = useState(true);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const first = detail.periods.find((item) => item.columns.length > 0) ?? detail.periods[0];
    setPeriodId(first?.id ?? "");
    setColumns([]);
    setClasses([]);
  }, [detail.classId, detail.subjectId, detail.periods]);
  if (!period) return null;
  function toggle(list: string[], id: string, set: (value: string[]) => void) {
    set(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
  }
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="font-semibold">Structuur kopiëren</h2>
      <p className="mt-1 text-sm text-muted">Alleen de kolommen, niet de punten. Handig voor parallelklassen. Een kolom die er al staat (zelfde titel, soort en datum) wordt overgeslagen.</p>
      <label className="mt-3 flex max-w-xs flex-col gap-1.5 text-sm font-medium">Periode
        <select value={period?.id ?? ""} onChange={(event) => setPeriodId(event.target.value)} className={selectClass()}>
          {detail.periods.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <fieldset>
          <legend className="text-sm font-medium">Kolommen</legend>
          <div className="mt-1 flex flex-col gap-1">
            {period.columns.length === 0 ? <p className="text-sm text-muted">Deze periode heeft nog geen evaluaties.</p> : null}
            {period.columns.map((column) => (
              <label key={column.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={columns.includes(column.id)} onChange={() => toggle(columns, column.id, setColumns)} />
                {column.title}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-sm font-medium">Naar klassen</legend>
          <div className="mt-1 flex max-h-48 flex-col gap-1 overflow-auto">
            {detail.classes.filter((item) => item.id !== detail.classId).map((item) => (
              <label key={item.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={classes.includes(item.id)} onChange={() => toggle(classes, item.id, setClasses)} />
                {item.name}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={linkTeachers} onChange={(event) => setLinkTeachers(event.target.checked)} />
        Dezelfde collega’s ook aan die klassen koppelen
      </label>
      <Button className="mt-3" type="button" loading={busy} disabled={columns.length === 0 || classes.length === 0} onClick={() => {
        setBusy(true);
        copyBookColumns({ data: { classId: detail.classId, subjectId: detail.subjectId, periodId: period.id, columnIds: columns, targetClassIds: classes, linkTeachers } })
          .then(onDone)
          .catch((caught) => onError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>Kopiëren</Button>
    </section>
  );
}

function CarryCard({ detail, onDone, onError }: { detail: BookDetail; onDone: (message: string) => void; onError: (value: string) => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  if (detail.incoming.length === 0 && detail.departed.length === 0) return null;
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="font-semibold">Leerling van klas veranderd</h2>
      <p className="mt-1 text-sm text-muted">Het rapport telt alleen punten van de klas waar de leerling nu zit. Meenemen kopieert ze naar die klas. Wat al ingevuld is, blijft staan.</p>
      {detail.incoming.length > 0 ? (
        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Punten uit een andere klas, leerling zit in {detail.className}</h3>
            <Button type="button" size="sm" variant="outline" loading={busy === "all"} onClick={() => {
              setBusy("all");
              carryClassMarks({ data: { classId: detail.classId, subjectId: detail.subjectId } })
                .then(onDone)
                .catch((caught) => onError(errorText(caught)))
                .finally(() => setBusy(null));
            }}>Alles meenemen</Button>
          </div>
          <ul className="mt-2 flex flex-col gap-2">
            {detail.incoming.map((person) => (
              <li key={`${person.studentId}|${person.className}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2">
                <span className="text-sm">{person.name} · {person.count} uit {person.className}</span>
                <Button type="button" size="sm" loading={busy === person.studentId} onClick={() => {
                  setBusy(person.studentId);
                  carryPupilMarks({ data: { studentId: person.studentId, toClassId: detail.classId, subjectId: detail.subjectId } })
                    .then(onDone)
                    .catch((caught) => onError(errorText(caught)))
                    .finally(() => setBusy(null));
                }}>Neem mee</Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {detail.departed.length > 0 ? (
        <div className="mt-4">
          <h3 className="text-sm font-semibold">Punten in {detail.className}, leerling zit elders</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {detail.departed.map((person) => {
              const target = detail.classes.find((item) => item.name === person.className);
              return (
                <li key={person.studentId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2">
                  <span className="text-sm">{person.name} · nu {person.className} · {person.count} punten</span>
                  {target ? (
                    <Button type="button" size="sm" variant="outline" loading={busy === person.studentId} onClick={() => {
                      setBusy(person.studentId);
                      carryPupilMarks({ data: { studentId: person.studentId, toClassId: target.id, subjectId: detail.subjectId } })
                        .then(onDone)
                        .catch((caught) => onError(errorText(caught)))
                        .finally(() => setBusy(null));
                    }}>Zet op {person.className}</Button>
                  ) : <span className="text-xs text-muted">Geen huidige klas</span>}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function RuleCard({ detail, onDone, onError }: { detail: BookDetail; onDone: (message: string) => void; onError: (value: string) => void }) {
  const [dwShare, setDwShare] = useState(String(detail.rule.dwShare));
  const [noExam, setNoExam] = useState(detail.rule.noExam);
  const [reportBase, setReportBase] = useState<20 | 100>(detail.rule.reportBase);
  const [roundMode, setRoundMode] = useState<RoundMode>(detail.rule.roundMode);
  const [roundTo, setRoundTo] = useState<RoundTo>(detail.rule.roundTo);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setDwShare(String(detail.rule.dwShare));
    setNoExam(detail.rule.noExam);
    setReportBase(detail.rule.reportBase);
    setRoundMode(detail.rule.roundMode);
    setRoundTo(detail.rule.roundTo);
  }, [detail]);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="font-semibold">Rekenregel van deze klas</h2>
      <p className="mt-1 text-sm text-muted">
        {detail.ownRule
          ? `Alleen ${detail.className} wijkt af. De andere klassen van ${detail.subjectName} blijven op ${detail.subjectRule.dwShare}% dagelijks werk.`
          : `Nog geen eigen regel. ${detail.subjectName} staat overal op ${detail.subjectRule.dwShare}% dagelijks werk${detail.subjectRule.noExam ? ", zonder examen" : ""}.`}
      </p>
      <form className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        saveClassRule({ data: { classId: detail.classId, subjectId: detail.subjectId, dwShare: Number(dwShare), noExam, reportBase, roundMode, roundTo } })
          .then(onDone)
          .catch((caught) => onError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        <Input label="Dagelijks werk (%)" value={dwShare} onChange={(event) => setDwShare(event.target.value)} />
        <label className="flex items-center gap-2 pt-6 text-sm">
          <input type="checkbox" checked={noExam} onChange={(event) => setNoExam(event.target.checked)} />
          Geen examen, enkel permanente evaluatie
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">Rapport op
          <select value={reportBase} onChange={(event) => setReportBase(event.target.value === "100" ? 100 : 20)} className={selectClass()}>
            <option value="20">20</option>
            <option value="100">100</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">Afronden
          <select value={roundMode} onChange={(event) => setRoundMode(event.target.value as RoundMode)} className={selectClass()}>
            <option value="math">Wiskundig</option>
            <option value="up">Naar boven</option>
            <option value="down">Naar beneden</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">Op
          <select value={roundTo} onChange={(event) => setRoundTo(event.target.value as RoundTo)} className={selectClass()}>
            <option value="tenth">1 decimaal</option>
            <option value="whole">geheel getal</option>
          </select>
        </label>
        <div className="flex flex-wrap items-end gap-2">
          <Button type="submit" loading={busy}>Voor deze klas</Button>
          {detail.ownRule ? (
            <Button type="button" variant="outline" loading={busy} onClick={() => {
              setBusy(true);
              clearClassRule({ data: { classId: detail.classId, subjectId: detail.subjectId } })
                .then(onDone)
                .catch((caught) => onError(errorText(caught)))
                .finally(() => setBusy(false));
            }}>Vakregel volgen</Button>
          ) : null}
        </div>
      </form>
    </section>
  );
}

function MergeCard({ detail, onDone, onError }: { detail: BookDetail; onDone: (message: string) => void; onError: (value: string) => void }) {
  const [dropId, setDropId] = useState("");
  const [confirmName, setConfirmName] = useState("");
  const [busy, setBusy] = useState(false);
  const others = detail.subjects.filter((item) => item.id !== detail.subjectId);
  const drop = others.find((item) => item.id === dropId);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Twee vakken samenvoegen</h2>
      <p className="mt-1 text-sm text-muted">{detail.subjectName} blijft. Het andere vak verdwijnt. Punten, leerkrachten, rooster en rapportcommentaar schuiven mee.</p>
      <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        mergeSubjects({ data: { keepId: detail.subjectId, dropId, confirmName } })
          .then(onDone)
          .catch((caught) => onError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        <label className="flex flex-col gap-1.5 text-sm font-medium">Verdwijnt
          <select value={dropId} onChange={(event) => setDropId(event.target.value)} className={selectClass()}>
            <option value="">Kies een vak</option>
            {others.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <Input label="Typ de naam die verdwijnt" value={confirmName} onChange={(event) => setConfirmName(event.target.value)} placeholder={drop?.name ?? ""} autoComplete="off" />
        <div className="sm:col-span-2">
          <Button type="submit" variant="outline" loading={busy} disabled={!dropId || confirmName.trim().toLowerCase() !== (drop?.name.toLowerCase() ?? "")}>Samenvoegen</Button>
        </div>
      </form>
    </section>
  );
}
