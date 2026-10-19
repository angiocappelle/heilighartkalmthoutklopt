import { useEffect, useMemo, useState } from "react";
import { PlatformShell } from "@/features/platform/shell";
import { deleteAssessment, getScoreBook, publishPeriod, saveAssessment, saveConduct, savePeriod, saveScores, setScoreBlackout, setScoreRelease, weighted } from "@/features/scores/api";
import type { ScoreBook, ScoreKind } from "@/features/scores/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";

const kindLabel: Record<ScoreKind, string> = {
  permanent: "Permanent",
  task: "Taak",
  test: "Toets",
  exam: "Examen",
};

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

function parseScore(raw: string): number | null {
  const clean = raw.trim().replace(",", ".");
  if (!clean) return null;
  const value = Number(clean);
  if (!Number.isFinite(value)) return null;
  return Math.round(value * 10) / 10;
}

function cellKey(assessmentId: string, studentId: string): string {
  return `${assessmentId}|${studentId}`;
}

function markTone(score: number | null, max: number): "pass" | "fail" | "empty" {
  if (score === null || max <= 0) return "empty";
  return score / max >= 0.5 ? "pass" : "fail";
}

function toneClass(tone: "pass" | "fail" | "empty"): string {
  if (tone === "pass") return "bg-ok-soft font-semibold text-ok";
  if (tone === "fail") return "bg-danger-soft font-semibold text-danger";
  return "bg-page text-muted";
}

export function ScoresPage() {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="h-64 animate-pulse bg-chip" /> : (
        <SignInGate fallback={<SignedOut />}>
          <Book />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function SignedOut() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Punten</h1>
      <p className="text-sm text-muted">Meld je aan om het puntenboek of je rapport te zien.</p>
      <OutlookSignIn callbackURL="/punten" />
    </section>
  );
}

function Book() {
  const [book, setBook] = useState<ScoreBook | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [periodId, setPeriodId] = useState("");
  const [courseKey, setCourseKey] = useState("");
  const [childId, setChildId] = useState("");

  async function load(next?: { periodId?: string; courseKey?: string; childId?: string }) {
    const course = (next?.courseKey ?? courseKey).split("|");
    const data = await getScoreBook({
      data: {
        periodId: next?.periodId ?? periodId,
        classId: course[0] ?? "",
        subjectId: course[1] ?? "",
        childId: next?.childId ?? childId,
      },
    });
    setBook(data);
    setPeriodId(data.periodId);
    setCourseKey(data.classId ? `${data.classId}|${data.subjectId}` : "");
    setChildId(data.childId);
  }

  useEffect(() => {
    load().catch((caught) => setError(errorText(caught)));
    // enkel bij openen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ihh-blue">Punten</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {book?.role === "student" || book?.role === "parent" ? "Resultaten" : "Puntenboek"}
          </h1>
        </div>
        {book && book.periods.length > 0 ? (
          <select value={periodId} onChange={(event) => { setPeriodId(event.target.value); void load({ periodId: event.target.value }); }} className="h-10 rounded-xl border border-line bg-surface px-3 text-sm">
            {book.periods.map((period) => <option key={period.id} value={period.id}>{period.name}{period.published ? " · rapport" : ""}</option>)}
          </select>
        ) : null}
      </header>
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {!book ? <div className="h-64 animate-pulse rounded-2xl bg-chip" /> : book.role === "member" ? (
        <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Dit account hangt nog niet aan een klas, een leerkracht of een kind.</p>
      ) : book.role === "admin" && book.periods.length === 0 ? (
        <PeriodForm onDone={() => load().catch((caught) => setError(errorText(caught)))} />
      ) : book.role === "student" || book.role === "parent" ? (
        <Results book={book} onChild={(id) => { setChildId(id); void load({ childId: id }); }} />
      ) : (
        <>
          {book.role === "admin" ? <PeriodForm compact onDone={() => load().catch((caught) => setError(errorText(caught)))} published={book.published} periodId={book.periodId} blackout={book.hideScores} /> : null}
          {book.periods.length === 0 ? (
            <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">De school heeft nog geen evaluatieperiode. Een beheerder maakt die hier aan.</p>
          ) : book.courses.length === 0 ? (
            <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Koppel eerst een vak aan een klas bij de leerkrachten. Daarna verschijnt het puntenboek.</p>
          ) : (
            <Matrix
              book={book}
              courseKey={courseKey}
              onCourse={(key) => { setCourseKey(key); void load({ courseKey: key }); }}
              onChanged={() => load().catch((caught) => setError(errorText(caught)))}
            />
          )}
        </>
      )}
    </div>
  );
}

function PeriodForm({ compact, published, periodId, blackout, onDone }: { compact?: boolean; published?: boolean; periodId?: string; blackout?: boolean; onDone: () => void }) {
  const [name, setName] = useState("");
  const [startsOn, setStartsOn] = useState("");
  const [endsOn, setEndsOn] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">{compact ? "Evaluatieperiode" : "Eerste periode"}</h2>
        {compact && periodId ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={() => { setBusy(true); publishPeriod({ data: { periodId, published: !published } }).then(onDone).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false)); }}>
              {published ? "Rapport intrekken" : "Rapport publiceren"}
            </Button>
            <Button type="button" variant="outline" onClick={() => { setBusy(true); setScoreBlackout({ data: !blackout }).then(onDone).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false)); }}>
              {blackout ? "Punten weer tonen" : "Tijdens examens geen punten tonen"}
            </Button>
          </div>
        ) : null}
      </div>
      <form className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        savePeriod({ data: { name, startsOn, endsOn } }).then(() => { setName(""); onDone(); }).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
      }}>
        <Input label="Naam" value={name} onChange={(event) => setName(event.target.value)} placeholder="Trimester 1" required />
        <Input label="Van" type="date" value={startsOn} onChange={(event) => setStartsOn(event.target.value)} required />
        <Input label="Tot" type="date" value={endsOn} onChange={(event) => setEndsOn(event.target.value)} required />
        <div className="flex items-end"><Button type="submit" loading={busy}>Periode</Button></div>
      </form>
      {error ? <p className="mt-2 text-sm text-ihh-orange">{error}</p> : null}
    </section>
  );
}

function Results({ book, onChild }: { book: ScoreBook; onChild: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {book.role === "parent" && book.children.length > 0 ? (
        <select value={book.childId} onChange={(event) => onChild(event.target.value)} className="h-10 w-fit rounded-xl border border-line bg-surface px-3 text-sm">
          {book.children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}
        </select>
      ) : null}
      {book.hideScores && (book.role === "student" || book.role === "parent") ? (
        <p className="rounded-2xl bg-ihh-orange-soft px-4 py-3 text-sm">Tijdens de examens toont de school de punten niet. Het rapport volgt wanneer het gepubliceerd is.</p>
      ) : null}
      {book.published ? (
        <section className="rounded-2xl border border-ihh-orange/40 bg-ihh-orange-soft p-4">
          <h2 className="font-semibold text-ihh-orange-ink">Rapport gepubliceerd</h2>
          <p className="mt-1 text-sm">Dit is het officiële rapport van deze periode, goedgekeurd door de klassenraad.</p>
          {book.conduct ? <p className="mt-2 text-sm">Gedrag: {book.conduct}</p> : null}
        </section>
      ) : (
        <p className="text-sm text-muted">De punten worden nog ingevuld. Het officiële rapport volgt wanneer de school het publiceert.</p>
      )}
      {book.subjects.length === 0 ? <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Nog geen toetsen in deze periode.</p> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {book.subjects.map((subject) => {
            const tone = markTone(subject.average, 20);
            return (
              <section key={subject.subject} className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-semibold">{subject.subject}</h2>
                  <p className={`rounded-2xl px-3 py-2 text-lg leading-none ${toneClass(tone)}`}>
                    {subject.average === null ? "—" : subject.average}
                    <span className="text-xs font-medium">/20</span>
                  </p>
                </div>
                <ul className="mt-3 flex flex-col gap-1.5">
                  {subject.items.map((item) => {
                    const itemTone = markTone(item.score, item.maxScore);
                    return (
                      <li key={item.id} className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-sm">
                        <span className="min-w-0">
                          <span className="block truncate">{item.title}</span>
                          <span className="text-xs text-muted">{kindLabel[item.kind]} · weging {item.weight}{item.hidden ? " · nog niet zichtbaar" : ""}</span>
                        </span>
                        <span className={`shrink-0 rounded-full px-2 py-1 text-xs ${toneClass(itemTone)}`}>
                          {item.hidden ? "verborgen" : item.score === null ? "—" : `${item.score}/${item.maxScore}`}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Matrix({ book, courseKey, onCourse, onChanged }: { book: ScoreBook; courseKey: string; onCourse: (key: string) => void; onChanged: () => void }) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [focus, setFocus] = useState<{ assessmentId: string; studentId: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<ScoreKind>("test");
  const [maxScore, setMaxScore] = useState("20");
  const [weight, setWeight] = useState("1");
  const [date, setDate] = useState("");
  const [visibleOn, setVisibleOn] = useState("");
  const [adding, setAdding] = useState(false);
  const [conductOpen, setConductOpen] = useState(false);

  useEffect(() => {
    const next: Record<string, string> = {};
    const notes: Record<string, string> = {};
    for (const cell of book.cells) {
      const key = cellKey(cell.assessmentId, cell.studentId);
      next[key] = cell.score === null ? "" : String(cell.score).replace(".", ",");
      notes[key] = cell.comment;
    }
    setDraft(next);
    setComments(notes);
  }, [book]);

  const stats = useMemo(() => book.columns.map((column) => {
    const scores = book.students.map((student) => parseScore(draft[cellKey(column.id, student.id)] ?? "")).filter((score): score is number => score !== null);
    const average = scores.length ? Math.round((scores.reduce((sum, score) => sum + (score / column.maxScore) * 20, 0) / scores.length) * 10) / 10 : null;
    const spread = [0, 0, 0, 0, 0];
    for (const score of scores) {
      const on20 = column.maxScore > 0 ? (score / column.maxScore) * 20 : 0;
      spread[Math.min(4, Math.floor(on20 / 4))] += 1;
    }
    return { average, lowest: scores.length ? Math.min(...scores) : null, highest: scores.length ? Math.max(...scores) : null, spread };
  }), [book, draft]);

  function saveCell(assessmentId: string, studentId: string) {
    const key = cellKey(assessmentId, studentId);
    const column = book.columns.find((item) => item.id === assessmentId);
    const score = parseScore(draft[key] ?? "");
    if (score !== null && column && (score < 0 || score > column.maxScore)) {
      setError(`Een cijfer moet tussen 0 en ${column.maxScore} liggen.`);
      return;
    }
    saveScores({ data: { assessmentId, marks: [{ studentId, score, comment: comments[key] ?? "" }] } }).catch((caught) => setError(errorText(caught)));
  }

  const passed = book.students.filter((student) => {
    const average = weighted(book.columns.map((column) => ({
      score: parseScore(draft[cellKey(column.id, student.id)] ?? ""),
      max: column.maxScore,
      weight: column.weight,
    })));
    return average !== null && average >= 10;
  }).length;
  const failed = book.students.filter((student) => {
    const average = weighted(book.columns.map((column) => ({
      score: parseScore(draft[cellKey(column.id, student.id)] ?? ""),
      max: column.maxScore,
      weight: column.weight,
    })));
    return average !== null && average < 10;
  }).length;
  const focusedStudent = book.students.find((student) => student.id === focus?.studentId);
  const focusedColumn = book.columns.find((column) => column.id === focus?.assessmentId);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <select value={courseKey} onChange={(event) => onCourse(event.target.value)} className="h-10 rounded-xl border border-line bg-surface px-3 text-sm">
          {book.courses.map((course) => <option key={`${course.classId}|${course.subjectId}`} value={`${course.classId}|${course.subjectId}`}>{course.className} · {course.subjectName}</option>)}
        </select>
        <p className="text-sm text-muted">Groen is minstens de helft. Rood ligt eronder.</p>
      </div>
      {passed + failed > 0 ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
          <span className="rounded-full bg-ok-soft px-3 py-1 text-sm font-semibold text-ok">{passed} op koers</span>
          <span className="rounded-full bg-danger-soft px-3 py-1 text-sm font-semibold text-danger">{failed} onder 10</span>
          <span className="h-2 min-w-32 flex-1 overflow-hidden rounded-full bg-chip">
            <span className="block h-full bg-ok" style={{ width: `${(passed / Math.max(passed + failed, 1)) * 100}%` }} />
          </span>
        </div>
      ) : null}
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {book.canEdit ? (
        <div>
          <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => setAdding((open) => !open)}>{adding ? "Toets sluiten" : "Nieuwe toets"}</button>
          {adding ? (
            <form className="mt-2 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-6" onSubmit={(event) => {
              event.preventDefault();
              saveAssessment({ data: { periodId: book.periodId, classId: book.classId, subjectId: book.subjectId, title, kind, maxScore: Number(maxScore.replace(",", ".")), weight: Number(weight.replace(",", ".")), date, visibleOn } })
                .then(() => { setTitle(""); setAdding(false); onChanged(); })
                .catch((caught) => setError(errorText(caught)));
            }}>
              <Input label="Titel" value={title} onChange={(event) => setTitle(event.target.value)} required />
              <label className="flex flex-col gap-1.5 text-sm font-medium">Type
                <select value={kind} onChange={(event) => setKind(event.target.value as ScoreKind)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
                  {(Object.keys(kindLabel) as ScoreKind[]).map((item) => <option key={item} value={item}>{kindLabel[item]}</option>)}
                </select>
              </label>
              <Input label="Maximum" value={maxScore} onChange={(event) => setMaxScore(event.target.value)} />
              <Input label="Weging" value={weight} onChange={(event) => setWeight(event.target.value)} />
              <Input label="Datum" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
              <Input label="Zichtbaar vanaf" type="date" value={visibleOn} onChange={(event) => setVisibleOn(event.target.value)} hint="Leeg = meteen. Later = leerlingen zien het cijfer pas dan." />
              <div className="flex items-end"><Button type="submit">Toets</Button></div>
            </form>
          ) : null}
        </div>
      ) : null}
      <div className="max-h-[70vh] overflow-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[40rem] border-collapse text-sm">
          <thead className="sticky top-0 z-20 bg-ihh-blue text-on-primary">
            <tr>
              <th className="sticky left-0 z-30 bg-ihh-blue px-3 py-2 text-left font-semibold">Leerling</th>
              {book.columns.map((column) => (
                <th key={column.id} className="min-w-36 px-2 py-2 text-left font-semibold">
                  <span className="block">{column.title}</span>
                  <span className="block text-xs font-normal text-on-primary/80">{kindLabel[column.kind]} · /{column.maxScore} · ×{column.weight}</span>
                  {book.canEdit ? (
                    <input
                      type="date"
                      aria-label={`Zichtbaar vanaf ${column.title}`}
                      defaultValue={column.visibleOn}
                      className="mt-1 h-7 rounded bg-white/95 px-1 text-xs text-ink"
                      onChange={(event) => setScoreRelease({ data: { id: column.id, visibleOn: event.target.value } }).catch((caught) => setError(errorText(caught)))}
                    />
                  ) : null}
                  {book.canEdit ? <button type="button" className="text-xs underline" onClick={() => deleteAssessment({ data: column.id }).then(onChanged).catch((caught) => setError(errorText(caught)))}>schrappen</button> : null}
                </th>
              ))}
              <th className="px-3 py-2 text-left font-semibold">/20</th>
            </tr>
          </thead>
          <tbody>
            {book.students.map((student, row) => {
              const average = weighted(book.columns.map((column) => ({
                score: parseScore(draft[cellKey(column.id, student.id)] ?? ""),
                max: column.maxScore,
                weight: column.weight,
              })));
              return (
                <tr key={student.id} className="border-t border-line">
                  <th className="sticky left-0 z-10 bg-surface px-3 py-1.5 text-left font-medium">{student.name}</th>
                  {book.columns.map((column, col) => {
                    const key = cellKey(column.id, student.id);
                    const score = parseScore(draft[key] ?? "");
                    const itemTone = markTone(score, column.maxScore);
                    return (
                      <td key={column.id} className="px-1 py-1">
                        <input
                          value={draft[key] ?? ""}
                          disabled={!book.canEdit}
                          inputMode="decimal"
                          data-col={col}
                          data-row={row}
                          tabIndex={col * 100 + row + 1}
                          onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                          onFocus={() => setFocus({ assessmentId: column.id, studentId: student.id })}
                          onBlur={() => saveCell(column.id, student.id)}
                          onKeyDown={(event) => {
                            if (event.key !== "Enter") return;
                            event.preventDefault();
                            document.querySelector<HTMLInputElement>(`[data-col="${col}"][data-row="${row + 1}"]`)?.focus();
                          }}
                          className={`h-9 w-full rounded-lg border border-transparent px-2 text-center ${toneClass(itemTone)}`}
                        />
                      </td>
                    );
                  })}
                  <td className="px-2">
                    <span className={`inline-flex min-w-12 justify-center rounded-full px-2 py-1 ${toneClass(markTone(average, 20))}`}>{average === null ? "—" : average}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-line text-xs text-muted">
              <td className="sticky left-0 bg-surface px-3 py-2">Klas</td>
              {stats.map((stat, index) => (
                <td key={book.columns[index]?.id ?? index} className="px-2 py-2">
                  <p className={stat.average !== null && stat.average < 10 ? "font-semibold text-danger" : "font-semibold text-ok"}>gem. {stat.average === null ? "—" : stat.average}</p>
                  <p>min {stat.lowest ?? "—"} · max {stat.highest ?? "—"}</p>
                  <span className="mt-1 flex h-6 items-end gap-0.5">
                    {stat.spread.map((count, bucket) => <span key={bucket} className="w-2 rounded-sm bg-ihh-blue" style={{ height: `${Math.max(2, count * 6)}px` }} />)}
                  </span>
                </td>
              ))}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
      {focus && focusedStudent && focusedColumn && book.canEdit ? (
        <label className="flex flex-col gap-1 text-sm">
          Opmerking voor {focusedStudent.name} · {focusedColumn.title}
          <input
            value={comments[cellKey(focus.assessmentId, focus.studentId)] ?? ""}
            onChange={(event) => setComments((current) => ({ ...current, [cellKey(focus.assessmentId, focus.studentId)]: event.target.value }))}
            onBlur={() => saveCell(focus.assessmentId, focus.studentId)}
            className="h-10 rounded-xl border border-line px-3"
          />
        </label>
      ) : null}
      {book.canEdit ? (
        <div>
          <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => setConductOpen((open) => !open)}>{conductOpen ? "Gedrag sluiten" : "Gedrag op het rapport"}</button>
          {conductOpen ? (
            <div className="mt-2 flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4">
              {book.students.map((student) => (
                <label key={student.id} className="grid gap-1 text-sm sm:grid-cols-[12rem_1fr] sm:items-center">
                  <span>{student.name}</span>
                  <input
                    defaultValue={student.conduct}
                    onBlur={(event) => saveConduct({ data: { periodId: book.periodId, studentId: student.id, conduct: event.target.value } }).catch((caught) => setError(errorText(caught)))}
                    className="h-10 rounded-xl border border-line px-3"
                  />
                </label>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
