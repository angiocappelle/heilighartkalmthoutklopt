import { ChevronLeft, ChevronRight, GraduationCap, MessageSquare } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
import { PlatformShell } from "@/features/platform/shell";
import { countedPoints, median, parseMarkInput, spreadBuckets, subjectResult, yearReport, type ReportKind, type RoundMode, type RoundTo, type ScoreKind } from "@/features/scores/calc";
import { deleteAssessment, deletePeriod, getScoreBook, publishPeriod, saveAssessment, saveConduct, savePeriod, savePeriodMeta, saveScoreRule, saveScores, setScoreBlackout, setScoreRelease } from "@/features/scores/api";
import type { ScoreBook, ScoreCell } from "@/features/scores/types";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { HelpNote } from "@/components/ui/help-note";
import { Input } from "@/components/ui/input";
import { SignInGate } from "@/lib/auth/gates";
import { rememberedChild, rememberChild } from "@/features/profile/child";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { GoalPicker } from "@/features/lessons/panel";

const reportKindLabel: Record<ReportKind, string> = {
  tussentijds: "Tussentijds",
  trimester: "Trimester",
  jaar: "Jaarrapport",
};

const kindLabel: Record<ScoreKind, string> = {
  quiz: "Toets",
  synthesis: "Synthese",
  task: "Taak",
  practice: "Praktijk",
  exam: "Examen",
};

function ruleTitle(rule: { noExam: boolean; dwShare: number }): string {
  if (rule.noExam) return "Permanente evaluatie";
  return `Dagelijks werk ${rule.dwShare}% · examen ${100 - rule.dwShare}%`;
}

function weightHint(rule: { noExam: boolean }): string {
  return rule.noExam
    ? "2 telt dubbel zo zwaar als 1. Het is geen procent van het rapport."
    : "2 telt dubbel zo zwaar als 1, alleen binnen dagelijks werk of binnen het examen.";
}

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

function cellKey(assessmentId: string, studentId: string): string {
  return `${assessmentId}|${studentId}`;
}

function cellText(cell: ScoreCell): string {
  if (cell.status) return cell.status;
  if (cell.letter) return cell.letter;
  if (cell.score === null) return "";
  return String(cell.score).replace(".", ",");
}

function markTone(score: number | null, max: number): "empty" | "pass" | "fail" {
  if (score === null || max <= 0) return "empty";
  return score / max >= 0.5 ? "pass" : "fail";
}

function toneClass(tone: "empty" | "pass" | "fail"): string {
  if (tone === "pass") return "bg-ok-soft font-semibold text-ok";
  if (tone === "fail") return "bg-danger-soft font-semibold text-danger";
  return "bg-page text-muted";
}

function toneFor(raw: string, max: number): string {
  const parsed = parseMarkInput(raw);
  if (parsed.error || parsed.status) return "empty";
  return toneClass(markTone(countedPoints(parsed, max), max));
}

function nice(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [year, month, day] = iso.split("-");
  return `${day}-${month}-${year}`;
}

function shownItem(item: { hidden: boolean; status: string; letter: string; score: number | null; maxScore: number }): string {
  if (item.hidden) return "verborgen";
  if (item.status) return item.status;
  if (item.letter) return item.letter;
  if (item.score === null) return "—";
  return `${item.score}/${item.maxScore}`;
}

export function ScoresPage({ klas = "", vak = "" }: { klas?: string; vak?: string }) {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="h-64 animate-pulse bg-chip" /> : (
        <SignInGate fallback={<SignedOut />}>
          <Book klas={klas} vak={vak} />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function SignedOut() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <HeadingMark icon={GraduationCap}>Punten</HeadingMark>
      <p className="text-sm text-muted">Meld je aan om het puntenboek of je rapport te zien.</p>
      <OutlookSignIn callbackURL="/punten" />
    </section>
  );
}

function Book({ klas, vak }: { klas: string; vak: string }) {
  const [book, setBook] = useState<ScoreBook | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [periodId, setPeriodId] = useState("");
  const [courseKey, setCourseKey] = useState(klas && vak ? `${klas}|${vak}` : "");
  const [childId, setChildId] = useState("");

  async function load(next?: { periodId?: string; courseKey?: string; childId?: string }) {
    const course = (next?.courseKey ?? courseKey).split("|");
    const data = await getScoreBook({ data: {
      periodId: next?.periodId ?? periodId,
      classId: course[0] ?? "",
      subjectId: course[1] ?? "",
      childId: next?.childId ?? childId,
    } });
    setBook(data);
    setPeriodId(data.periodId);
    setCourseKey(data.classId ? `${data.classId}|${data.subjectId}` : "");
    setChildId(data.childId);
  }

  useEffect(() => {
    load({ childId: rememberedChild() }).catch((caught) => setError(errorText(caught)));
    // enkel bij openen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-4">
      <header className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-ihh-blue">Punten</p>
          <HeadingMark icon={GraduationCap} className="text-xl sm:text-2xl">{book?.role === "student" || book?.role === "parent" ? "Resultaten" : "Puntenboek"}</HeadingMark>
        </div>
        {book && book.periods.length > 0 ? (
          <select
            value={periodId}
            onChange={(event) => {
              setPeriodId(event.target.value);
              load({ periodId: event.target.value });
            }}
            className="h-11 w-full max-w-full rounded-xl border border-line bg-surface px-3 text-base sm:h-10 sm:w-auto sm:text-sm"
          >
            {book.periods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name} · {reportKindLabel[period.kind]}{period.published ? " · rapport" : ""}{period.frozen ? " · bevroren" : ""}{period.weight !== 1 ? ` · gewicht ${period.weight}` : ""}
              </option>
            ))}
          </select>
        ) : null}
      </header>
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {!book ? <div className="h-64 animate-pulse rounded-2xl bg-chip" /> : book.role === "member" ? (
        <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Dit account hangt nog niet aan een klas, een leerkracht of een kind.</p>
      ) : book.role === "admin" && book.periods.length === 0 ? (
        <PeriodForm onDone={() => load().catch((caught) => setError(errorText(caught)))} />
      ) : book.role === "student" || book.role === "parent" ? (
        <Results book={book} onChild={(id) => { setChildId(id); load({ childId: id }); }} />
      ) : (
        <>
          {book.role === "admin" ? (
            <PeriodForm
              compact
              onDone={() => load().catch((caught) => setError(errorText(caught)))}
              published={book.published}
              periodId={book.periodId}
              blackout={book.hideScores}
              frozen={book.frozen}
              periodWeight={book.periodWeight}
              periodKind={book.periodKind}
              periods={book.periods}
              carry={book.carry}
              periodName={book.periods.find((period) => period.id === book.periodId)?.name ?? ""}
              startsOn={book.periodStarts}
              endsOn={book.periodEnds}
            />
          ) : null}
          {book.periods.length === 0 ? (
            <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">De school heeft nog geen evaluatieperiode. Een beheerder maakt die hier aan.</p>
          ) : book.courses.length === 0 ? (
            <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Koppel eerst een vak aan een klas bij de leerkrachten. Daarna verschijnt het puntenboek.</p>
          ) : (
            <Matrix
              book={book}
              courseKey={courseKey}
              onCourse={(key) => { setCourseKey(key); load({ courseKey: key }); }}
              onChanged={() => load().catch((caught) => setError(errorText(caught)))}
            />
          )}
        </>
      )}
    </div>
  );
}

function PeriodForm({ compact, published, periodId, periodName, blackout, frozen, periodWeight, periodKind, periods, carry, startsOn, endsOn, onDone }: {
  compact?: boolean;
  published?: boolean;
  periodId?: string;
  periodName?: string;
  blackout?: boolean;
  frozen?: boolean;
  periodWeight?: number;
  periodKind?: ReportKind;
  periods?: { id: string; name: string; kind: ReportKind }[];
  carry?: { id: string }[];
  startsOn?: string;
  endsOn?: string;
  onDone: () => void;
}) {
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [kind, setKind] = useState<ReportKind>(periodKind ?? "trimester");
  const [sources, setSources] = useState<string[]>(carry?.map((item) => item.id) ?? []);
  const [weight, setWeight] = useState(String(periodWeight ?? 1).replace(".", ","));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wipe, setWipe] = useState(false);
  const [typed, setTyped] = useState("");
  useEffect(() => { setWeight(String(periodWeight ?? 1).replace(".", ",")); }, [periodWeight]);
  const carryKey = (carry ?? []).map((item) => item.id).join(",");
  useEffect(() => { setKind(periodKind ?? "trimester"); }, [periodKind]);
  useEffect(() => { setSources(carryKey ? carryKey.split(",") : []); }, [periodId, carryKey]);
  function saveMeta(nextFrozen: boolean) {
    if (!periodId) return;
    setBusy(true);
    savePeriodMeta({ data: { periodId, weight: Number(weight.replace(",", ".")), frozen: nextFrozen, kind, sourceIds: sources } })
      .then(onDone)
      .catch((caught) => setError(errorText(caught)))
      .finally(() => setBusy(false));
  }
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">{compact ? "Evaluatieperiode" : "Eerste periode"}</h2>
        {compact && periodId ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={() => {
              setBusy(true);
              publishPeriod({ data: { periodId, published: !published } }).then(onDone).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
            }}>{published ? "Rapport intrekken" : "Rapport publiceren"}</Button>
            <Button type="button" variant="outline" onClick={() => {
              setBusy(true);
              setScoreBlackout({ data: !blackout }).then(onDone).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
            }}>{blackout ? "Punten weer tonen" : "Tijdens examens geen punten tonen"}</Button>
          </div>
        ) : null}
      </div>
      {compact ? (
        <div className="mt-2 flex flex-col gap-1 text-sm text-muted">
          {startsOn && endsOn ? <p>Deze periode loopt van {nice(startsOn)} tot {nice(endsOn)}. Punten opent vanzelf de periode waarin vandaag valt.</p> : null}
          <p>Publiceren toont het rapport aan leerlingen en ouders. Intrekken verbergt het weer. Per schooljaar stel je dat apart in bij Administratie, onder Rapporten. De punten zelf blijven staan.</p>
          <p>Bevriezen sluit het puntenboek voor leerkrachten, na de deliberatie. Beheerder, secretariaat en directie kunnen nog wijzigen tot het boek weer open gaat.</p>
          <p>Tussentijds en trimester gebruiken alleen de punten van die periode. Een jaarrapport neemt de aangevinkte periodes over, volgens hun gewicht, en telt de examens van het jaarrapport erbij. Een ontbrekende periode telt niet als nul.</p>
        </div>
      ) : null}
      <form className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        savePeriod({ data: { name, startsOn: from, endsOn: to, kind } }).then(() => { setName(""); onDone(); }).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
      }}>
        <Input label="Nieuwe periode" value={name} onChange={(event) => setName(event.target.value)} placeholder="Trimester 1" required />
        <label className="flex flex-col gap-1.5 text-sm font-medium">Soort
          <select value={kind} onChange={(event) => setKind(event.target.value as ReportKind)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
            <option value="tussentijds">Tussentijds rapport</option>
            <option value="trimester">Trimesterrapport</option>
            <option value="jaar">Jaarrapport</option>
          </select>
        </label>
        <Input label="Van" type="date" value={from} onChange={(event) => setFrom(event.target.value)} required />
        <Input label="Tot" type="date" value={to} onChange={(event) => setTo(event.target.value)} required />
        <div className="flex items-end"><Button type="submit" loading={busy}>Periode</Button></div>
      </form>
      {compact && periodId ? (
        <>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <Input label="Gewicht in het jaar" value={weight} onChange={(event) => setWeight(event.target.value)} hint="30, 30 en 40 telt zo mee in het jaartotaal." />
          <Button type="button" variant="secondary" loading={busy} onClick={() => saveMeta(Boolean(frozen))}>Gewicht bewaren</Button>
          <Button type="button" variant={frozen ? "secondary" : "outline"} loading={busy} onClick={() => saveMeta(!frozen)}>{frozen ? "Puntenboek openen" : "Puntenboek bevriezen"}</Button>
          <Button type="button" variant="outline" onClick={() => { setWipe((open) => !open); setTyped(""); setError(null); }}>Periode verwijderen</Button>
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium">Soort rapport
            <select value={kind} onChange={(event) => setKind(event.target.value as ReportKind)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
              <option value="tussentijds">Tussentijds rapport</option>
              <option value="trimester">Trimesterrapport</option>
              <option value="jaar">Jaarrapport</option>
            </select>
          </label>
          {kind === "jaar" ? (
            <fieldset className="flex flex-wrap gap-2">
              <legend className="text-sm font-medium">Punten overnemen uit</legend>
              {(periods ?? []).filter((item) => item.id !== periodId && item.kind !== "jaar").map((item) => (
                <label key={item.id} className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm">
                  <input type="checkbox" checked={sources.includes(item.id)} onChange={(event) => setSources((current) => event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id))} />
                  {item.name}
                </label>
              ))}
            </fieldset>
          ) : null}
        </div>
        </>
      ) : null}
      {wipe && periodId ? (
        <form className="mt-3 flex flex-col gap-2 rounded-xl bg-danger-soft p-3" onSubmit={(event) => {
          event.preventDefault();
          if (typed !== "WISSEN") {
            setError("Typ WISSEN om deze periode te verwijderen.");
            return;
          }
          setBusy(true);
          deletePeriod({ data: { periodId, confirm: typed } })
            .then(() => { setWipe(false); setTyped(""); onDone(); })
            .catch((caught) => setError(errorText(caught)))
            .finally(() => setBusy(false));
        }}>
          <p className="text-sm">
            {periodName ? `“${periodName}” verdwijnt.` : "Deze periode verdwijnt."} De punten, vakcommentaren, rapporten en de klassenraad van deze periode gaan mee weg. Andere periodes blijven staan. Typ WISSEN om te bevestigen.
          </p>
          <div className="flex flex-wrap items-end gap-2">
            <Input label="Bevestiging" value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" placeholder="WISSEN" />
            <Button type="submit" loading={busy} disabled={typed !== "WISSEN"}>Verwijderen</Button>
          </div>
        </form>
      ) : null}
      {error ? <p className="mt-2 text-sm text-ihh-orange">{error}</p> : null}
    </section>
  );
}

function Results({ book, onChild }: { book: ScoreBook; onChild: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {book.role === "parent" && book.children.length > 0 ? (
        <select value={book.childId} onChange={(event) => { rememberChild(event.target.value); onChild(event.target.value); }} className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-base sm:h-10 sm:w-fit sm:text-sm">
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
      ) : <p className="text-sm text-muted">De punten worden nog ingevuld. Het officiële rapport volgt wanneer de school het publiceert.</p>}
      {book.subjects.length === 0 ? <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Nog geen toetsen in deze periode.</p> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {book.subjects.map((subject) => {
            const tone = markTone(subject.average, subject.base);
            return (
              <section key={subject.subject} className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-semibold">{subject.subject}</h2>
                  <p className={`rounded-2xl px-3 py-2 text-lg leading-none ${toneClass(tone)}`}>
                    {subject.average === null ? "—" : subject.average}<span className="text-xs font-medium">/{subject.base}</span>
                  </p>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {book.periodKind === "jaar"
                    ? `Overgenomen ${subject.dw ?? "—"} · examen ${subject.exam ?? "—"}${subject.provisional ? " · examen nog niet meegeteld" : ""}`
                    : subject.noExam ? "Permanente evaluatie" : `Dagelijks werk ${subject.dw ?? "—"} · examen ${subject.exam ?? "—"}`}
                  {book.periodKind === "jaar" ? "" : subject.provisional ? " · examen nog niet meegeteld" : ""}
                  {book.periodKind === "jaar" ? "" : subject.year !== null ? ` · jaar ${subject.year}` : ""}
                </p>
                <ul className="mt-3 flex flex-col gap-1.5">
                  {subject.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-sm">
                      <span className="min-w-0">
                        <span className="block truncate">{item.title}</span>
                        <span className="text-xs text-muted">{kindLabel[item.kind]} · weging {item.weight}{item.hidden ? " · nog niet zichtbaar" : ""}</span>
                        {item.comment ? <span className="block text-xs text-ink">{item.comment}</span> : null}
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-xs ${toneClass(item.status ? "empty" : markTone(item.letter ? countedPoints({ score: null, letter: item.letter }, item.maxScore) : item.score, item.maxScore))}`}>{shownItem(item)}</span>
                    </li>
                  ))}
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
  const [kind, setKind] = useState<ScoreKind>("quiz");
  const [maxScore, setMaxScore] = useState("20");
  const [weight, setWeight] = useState("1");
  const [date, setDate] = useState("");
  const [visibleOn, setVisibleOn] = useState("");
  const [goalIds, setGoalIds] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [conductOpen, setConductOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [copyFrom, setCopyFrom] = useState("");
  const [copyTo, setCopyTo] = useState("");
  const [noteKey, setNoteKey] = useState("");
  const [undo, setUndo] = useState<{ assessmentId: string; studentId: string; name: string; before: string; comment: string } | null>(null);
  const [view, setView] = useState<"toets" | "rooster">("toets");
  const [columnId, setColumnId] = useState("");
  const beforeRef = useRef<Record<string, string>>({});
  const noteBefore = useRef<Record<string, string>>({});

  useEffect(() => {
    const next: Record<string, string> = {};
    const notes: Record<string, string> = {};
    for (const cell of book.cells) {
      const key = cellKey(cell.assessmentId, cell.studentId);
      next[key] = cellText(cell);
      notes[key] = cell.comment;
    }
    setDraft(next);
    setComments(notes);
  }, [book]);

  useEffect(() => {
    if (!book.columns.some((column) => column.id === columnId)) setColumnId(book.columns[0]?.id ?? "");
  }, [book, columnId]);
  useEffect(() => {
    if (book.periodKind === "jaar") setKind("exam");
  }, [book.periodKind]);

  function marksFor(studentId: string) {
    return book.columns.map((column) => {
      const parsed = parseMarkInput(draft[cellKey(column.id, studentId)] ?? "");
      return {
        kind: column.kind,
        score: parsed.error ? null : parsed.score,
        max: column.maxScore,
        weight: column.weight,
        status: parsed.error ? "" : parsed.status,
        letter: parsed.error ? "" : parsed.letter,
      };
    });
  }

  const stats = useMemo(() => book.columns.map((column) => {
    const points = book.students.map((student) => {
      const parsed = parseMarkInput(draft[cellKey(column.id, student.id)] ?? "");
      if (parsed.error) return null;
      return countedPoints(parsed, column.maxScore);
    }).filter((score): score is number => score !== null);
    const average = points.length ? Math.round(points.reduce((sum, score) => sum + score, 0) / points.length * 10) / 10 : null;
    const percents = column.maxScore > 0 ? points.map((score) => score / column.maxScore) : [];
    return {
      average,
      median: median(points),
      lowest: points.length ? Math.min(...points) : null,
      highest: points.length ? Math.max(...points) : null,
      spread: spreadBuckets(percents),
    };
  }), [book, draft]);

  function saveCell(assessmentId: string, studentId: string) {
    const key = cellKey(assessmentId, studentId);
    const column = book.columns.find((item) => item.id === assessmentId);
    const parsed = parseMarkInput(draft[key] ?? "");
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    if (parsed.score !== null && column && (parsed.score < 0 || parsed.score > column.maxScore)) {
      setError(`Een cijfer moet tussen 0 en ${column.maxScore} liggen.`);
      return;
    }
    setError(null);
    const before = beforeRef.current[key];
    const note = noteBefore.current[key];
    const student = book.students.find((item) => item.id === studentId);
    if (before !== undefined && (before !== (draft[key] ?? "") || (note ?? "") !== (comments[key] ?? ""))) {
      setUndo({ assessmentId, studentId, name: student?.name ?? "", before, comment: note ?? "" });
    }
    saveScores({ data: { assessmentId, marks: [{ studentId, score: parsed.score, comment: comments[key] ?? "", status: parsed.status, letter: parsed.letter }] } }).catch((caught) => setError(errorText(caught)));
  }

  function rememberCell(assessmentId: string, studentId: string) {
    const key = cellKey(assessmentId, studentId);
    beforeRef.current[key] = draft[key] ?? "";
    noteBefore.current[key] = comments[key] ?? "";
    setFocus({ assessmentId, studentId });
  }

  function restoreUndo() {
    if (!undo) return;
    const parsed = parseMarkInput(undo.before);
    const key = cellKey(undo.assessmentId, undo.studentId);
    setDraft((current) => ({ ...current, [key]: undo.before }));
    setComments((current) => ({ ...current, [key]: undo.comment }));
    setUndo(null);
    if (parsed.error) return;
    saveScores({ data: { assessmentId: undo.assessmentId, marks: [{ studentId: undo.studentId, score: parsed.score, comment: undo.comment, status: parsed.status, letter: parsed.letter }] } }).catch((caught) => setError(errorText(caught)));
  }

  function copyEmpty() {
    const source = book.columns.find((column) => column.id === copyFrom);
    const target = book.columns.find((column) => column.id === copyTo);
    if (!source || !target || source.id === target.id) return;
    const next = { ...draft };
    const marks: { studentId: string; score: number | null; comment: string; status: string; letter: string }[] = [];
    for (const student of book.students) {
      const targetKey = cellKey(target.id, student.id);
      if ((next[targetKey] ?? "").trim()) continue;
      const raw = (next[cellKey(source.id, student.id)] ?? "").trim();
      if (!raw) continue;
      const parsed = parseMarkInput(raw);
      if (parsed.error || (parsed.score !== null && (parsed.score < 0 || parsed.score > target.maxScore))) continue;
      next[targetKey] = raw;
      marks.push({ studentId: student.id, score: parsed.score, comment: comments[targetKey] ?? "", status: parsed.status, letter: parsed.letter });
    }
    setDraft(next);
    if (marks.length === 0) {
      setError("Geen lege cellen om te vullen.");
      return;
    }
    setError(null);
    saveScores({ data: { assessmentId: target.id, marks } }).catch((caught) => setError(errorText(caught)));
  }

  function focusCell(col: number, row: number) {
    const next = document.querySelector(`[data-col="${col}"][data-row="${row}"]`);
    if (next instanceof HTMLElement) next.focus();
    else if (row !== 0) focusCell(col + 1, 0);
  }

  function pasteGrid(startCol: number, startRow: number, text: string) {
    const grid = text.replace(/\r/g, "").replace(/\n$/, "").split("\n").map((line) => line.split("\t"));
    if (grid.length === 1 && grid[0]?.length === 1) return false;
    const next = { ...draft };
    const byColumn = new Map<string, { studentId: string; score: number | null; comment: string; status: string; letter: string }[]>();
    for (let row = 0; row < grid.length; row += 1) {
      const student = book.students[startRow + row];
      if (!student) break;
      for (let col = 0; col < (grid[row]?.length ?? 0); col += 1) {
        const column = book.columns[startCol + col];
        if (!column) break;
        const raw = grid[row]?.[col]?.trim() ?? "";
        const parsed = parseMarkInput(raw);
        if (parsed.error || (parsed.score !== null && (parsed.score < 0 || parsed.score > column.maxScore))) {
          setError(parsed.error ?? `Een cijfer moet tussen 0 en ${column.maxScore} liggen.`);
          continue;
        }
        const key = cellKey(column.id, student.id);
        next[key] = raw;
        const list = byColumn.get(column.id) ?? [];
        list.push({ studentId: student.id, score: parsed.score, comment: comments[key] ?? "", status: parsed.status, letter: parsed.letter });
        byColumn.set(column.id, list);
      }
    }
    setDraft(next);
    for (const [assessmentId, marks] of byColumn) {
      if (marks.length === 0) continue;
      saveScores({ data: { assessmentId, marks } }).catch((caught) => setError(errorText(caught)));
    }
    return true;
  }

  const outcomes = book.students.map((student) => {
    const marks = marksFor(student.id);
    if (book.periodKind !== "jaar") return subjectResult(marks, book.rule);
    const carried = book.carried.find((item) => item.studentId === student.id)?.total ?? null;
    return yearReport(book.rule, carried, marks);
  });
  const passed = outcomes.filter((item) => item.total !== null && item.total >= book.rule.reportBase / 2).length;
  const failed = outcomes.filter((item) => item.total !== null && item.total < book.rule.reportBase / 2).length;
  const focusedStudent = book.students.find((student) => student.id === focus?.studentId);
  const focusedColumn = book.columns.find((column) => column.id === focus?.assessmentId);
  const filledCells = book.students.reduce((sum, student) => sum + book.columns.filter((column) => (draft[cellKey(column.id, student.id)] ?? "").trim()).length, 0);
  const cellTotal = book.students.length * book.columns.length;
  const kinds = (Object.keys(kindLabel) as ScoreKind[]).filter((item) => !(book.rule.noExam && item === "exam"));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {book.courses.map((course) => {
            const key = `${course.classId}|${course.subjectId}`;
            const picked = key === courseKey;
            const open = course.total > 0 && course.done < course.total;
            return (
              <button key={key} type="button" onClick={() => onCourse(key)} className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium ${picked ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`}>
                <span>{course.className} · {course.subjectName}</span>
                {course.total > 0 ? <span className={`rounded-full px-1.5 text-xs ${picked ? "bg-white/20" : open ? "bg-ihh-orange-soft text-ihh-orange-ink" : "bg-ok-soft text-ok"}`}>{course.done}/{course.total}</span> : <span className={`text-xs ${picked ? "text-on-primary/80" : "text-muted"}`}>geen toets</span>}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <HelpNote>
            <p>G is 80%, V is 60%, ONV is 40%. WA, OA, VRIJ en NA tellen niet als een nul. Groen is minstens de helft.</p>
            <p className="mt-1">Enter of pijltje omlaag gaat naar de volgende leerling. Plakken vanuit Excel mag. Het bolletje op een klas toont hoeveel cijfers al ingevuld zijn.</p>
            <p className="mt-1">Onder elke taak: klasgemiddelde, mediaan, laagste en hoogste. De staafjes zijn 0–50, 50–70, 70–85 en 85–100 procent.</p>
          </HelpNote>
          <div className="ml-auto flex flex-wrap gap-2">
            <button type="button" className="h-10 rounded-full border border-line bg-surface px-4 text-sm font-semibold" onClick={() => setView((current) => current === "toets" ? "rooster" : "toets")}>{view === "toets" ? "Heel het rooster" : "Eén toets"}</button>
            {book.canEdit ? (
              <button type="button" className="h-10 rounded-full bg-ihh-blue px-4 text-sm font-semibold text-on-primary" onClick={() => setAdding((open) => !open)}>{adding ? "Sluiten" : "Nieuwe evaluatie"}</button>
            ) : null}
          </div>
        </div>
      </div>
      <p className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
        <span className="font-semibold">{ruleTitle(book.rule)}</span>
        <span className="text-muted"> · rapport op {book.rule.reportBase}{book.periodWeight !== 1 ? ` · deze periode weegt ${String(book.periodWeight).replace(".", ",")} in het jaar` : ""}{book.ruleScope === "klas" ? " · eigen regel voor deze klas" : ""}</span>
        <span className="mt-1 block text-muted">{weightHint(book.rule)}{book.ruleScope === "klas" && book.role !== "admin" ? " De klasregel wijzig je bij Administratie, onder Puntenboeken." : ""}</span>
      </p>
      {book.periodKind === "jaar" ? (
        <p className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
          <span className="font-semibold">Jaarrapport. </span>
          <span className="text-muted">{book.carry.length ? `De punten komen uit ${book.carry.map((item) => `${item.name} (gewicht ${String(item.weight).replace(".", ",")})`).join(", ")}. ` : "Er is nog geen periode om over te nemen. "}Hier geef je alleen de examens in. Die tellen erbij volgens de vakregel. Een periode zonder punten telt niet als nul.</span>
        </p>
      ) : null}
      {book.frozen ? (
        <p className="rounded-2xl bg-ihh-orange-soft px-4 py-3 text-sm">
          {book.role === "admin" ? "Dit puntenboek is bevroren. Jij kan nog wijzigen, leerkrachten niet." : "Dit puntenboek is bevroren na de deliberatie. Vraag de directie om het te openen."}
        </p>
      ) : null}
      {book.role === "admin" ? (
        <div>
          <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => setRulesOpen((open) => !open)}>{rulesOpen ? "Vakregels sluiten" : "Regels voor dit vak"}</button>
          {rulesOpen ? <RuleForm book={book} onDone={onChanged} /> : null}
        </div>
      ) : null}
      {passed + failed > 0 ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
          <span className="rounded-full bg-ok-soft px-3 py-1 text-sm font-semibold text-ok">{passed} op koers</span>
          <span className="rounded-full bg-danger-soft px-3 py-1 text-sm font-semibold text-danger">{failed} onder de helft</span>
          <span className="h-2 min-w-32 flex-1 overflow-hidden rounded-full bg-chip">
            <span className="block h-full bg-ok" style={{ width: `${(passed / Math.max(passed + failed, 1)) * 100}%` }} />
          </span>
        </div>
      ) : null}
      {cellTotal > 0 ? (
        <p className="text-sm text-muted">Ingevuld {filledCells} van {cellTotal}{filledCells < cellTotal ? ` · nog ${cellTotal - filledCells}` : " · volledig"}</p>
      ) : null}
      {undo ? (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span>Cijfer van {undo.name} gewijzigd.</span>
          <button type="button" className="font-semibold text-ihh-blue" onClick={restoreUndo}>Ongedaan maken</button>
        </p>
      ) : null}
      {book.canEdit && book.columns.length > 1 ? (
        <details className="rounded-2xl border border-line bg-surface px-3 py-2">
          <summary className="cursor-pointer text-sm font-medium">Lege cellen vullen</summary>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
          <select value={copyFrom} onChange={(event) => setCopyFrom(event.target.value)} className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-2 text-base sm:text-sm">
            <option value="">Van deze toets</option>
            {book.columns.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
          </select>
          <select value={copyTo} onChange={(event) => setCopyTo(event.target.value)} className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-2 text-base sm:text-sm">
            <option value="">Naar deze toets</option>
            {book.columns.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
          </select>
          <Button type="button" variant="outline" disabled={!copyFrom || !copyTo || copyFrom === copyTo} onClick={copyEmpty}>Kopiëren</Button>
          </div>
        </details>
      ) : null}
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {book.canEdit && adding ? (
        <form className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-6" onSubmit={(event) => {
          event.preventDefault();
          saveAssessment({ data: { periodId: book.periodId, classId: book.classId, subjectId: book.subjectId, title, kind, maxScore: Number(maxScore.replace(",", ".")), weight: Number(weight.replace(",", ".")), date, visibleOn, goalIds } })
            .then(() => { setTitle(""); setGoalIds([]); setAdding(false); onChanged(); })
            .catch((caught) => setError(errorText(caught)));
        }}>
          {book.periodKind === "jaar" && book.rule.noExam ? (
            <p className="text-sm sm:col-span-2 lg:col-span-6">Dit vak is permanente evaluatie. Het jaarrapport is het gewogen gemiddelde van de gekozen periodes. Een examen telt niet mee.</p>
          ) : (
            <>
          <Input label="Titel" value={title} onChange={(event) => setTitle(event.target.value)} required />
          <label className="flex flex-col gap-1.5 text-sm font-medium">Soort
            <select value={kind} onChange={(event) => setKind(event.target.value as ScoreKind)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
              {(book.periodKind === "jaar" ? kinds.filter((item) => item === "exam") : kinds).map((item) => <option key={item} value={item}>{kindLabel[item]}{item === "exam" ? " · examen" : " · dagelijks werk"}</option>)}
            </select>
          </label>
          <Input label="Maximum" value={maxScore} onChange={(event) => setMaxScore(event.target.value)} hint="Op 10, 20, 50 of 100." />
          <Input label="Gewicht" value={weight} onChange={(event) => setWeight(event.target.value)} hint={book.periodKind === "jaar" ? "Meerdere examens: 2 telt dubbel binnen het examen." : weightHint(book.rule)} />
          <Input label="Datum" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
          <Input label="Zichtbaar vanaf" type="date" value={visibleOn} onChange={(event) => setVisibleOn(event.target.value)} hint="Leeg = meteen." />
          <div className="sm:col-span-2 lg:col-span-6">
            <GoalPicker selected={goalIds} onChange={setGoalIds} subject={book.courses.find((course) => course.classId === book.classId && course.subjectId === book.subjectId)?.subjectName ?? ""} classId={book.classId} subjectId={book.subjectId} />
          </div>
          <div className="flex items-end"><Button type="submit">Toevoegen</Button></div>
            </>
          )}
        </form>
      ) : null}
      {view === "toets" && book.columns.length > 0 ? (() => {
        const index = Math.max(0, book.columns.findIndex((column) => column.id === columnId));
        const column = book.columns[index];
        if (!column) return null;
        const stat = stats[index];
        return (
          <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
            <div className="flex flex-col gap-1 border-b border-line px-2 py-2">
              {(["daily", "exam"] as const).map((pool) => {
                const items = book.columns.filter((item) => (pool === "exam") === (item.kind === "exam"));
                if (items.length === 0) return null;
                const label = pool === "exam" ? "Examen" : book.rule.noExam ? "Permanente evaluatie" : "Dagelijks werk";
                return (
                  <div key={pool} className="flex items-center gap-2 overflow-x-auto">
                    <span className="shrink-0 text-xs font-semibold text-muted">{label}</span>
                    {items.map((item) => (
                      <button key={item.id} type="button" onClick={() => setColumnId(item.id)} className={`inline-flex h-9 shrink-0 items-center rounded-full px-3 text-sm font-semibold ${item.id === column.id ? "bg-ihh-blue text-on-primary" : "bg-chip"}`}>
                        {item.title} ×{String(item.weight).replace(".", ",")}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
            <header className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
              <div>
                <h2 className="text-base font-semibold">{column.title}</h2>
                <p className="text-sm text-muted">{kindLabel[column.kind]} · {column.kind === "exam" ? "telt in het examen" : book.rule.noExam ? "telt in de permanente evaluatie" : "telt in dagelijks werk"} · op {column.maxScore} · gewicht {String(column.weight).replace(".", ",")}{column.date ? ` · ${nice(column.date)}` : ""}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {book.canEdit ? (
                  <DateField ariaLabel={`Zichtbaar vanaf ${column.title}`} value={column.visibleOn} className="h-10 rounded-xl border border-line px-2 text-sm" onChange={(iso) => setScoreRelease({ data: { id: column.id, visibleOn: iso } }).catch((caught) => setError(errorText(caught)))} />
                ) : null}
                {book.canEdit ? <button type="button" className="text-sm font-semibold text-danger" onClick={() => deleteAssessment({ data: column.id }).then(onChanged).catch((caught) => setError(errorText(caught)))}>Schrappen</button> : null}
              </div>
            </header>
            <ul>
              {book.students.map((student, row) => {
                const key = cellKey(column.id, student.id);
                const result = outcomes[row];
                const openNote = noteKey === key;
                return (
                  <li key={student.id} className="border-t border-line px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="min-w-0 flex-1 font-semibold">{student.alert ? <span title={student.alert} className="mr-1 text-ihh-orange">●</span> : null}{student.name}</span>
                      <span className={`rounded-full px-2 py-1 text-sm ${toneClass(markTone(result?.total ?? null, book.rule.reportBase))}`}>{result?.total ?? "—"}</span>
                      <input
                        value={draft[key] ?? ""}
                        disabled={!book.canEdit}
                        inputMode="text"
                        aria-label={`${student.name} ${column.title}`}
                        data-col={index}
                        data-row={row}
                        tabIndex={row + 1}
                        onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                        onFocus={() => rememberCell(column.id, student.id)}
                        onBlur={() => saveCell(column.id, student.id)}
                        onPaste={(event) => { if (pasteGrid(index, row, event.clipboardData.getData("text"))) event.preventDefault(); }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === "ArrowDown") {
                            event.preventDefault();
                            focusCell(index, row + 1);
                          } else if (event.key === "ArrowUp" && row > 0) {
                            event.preventDefault();
                            focusCell(index, row - 1);
                          }
                        }}
                        className={`h-12 w-24 shrink-0 rounded-xl border text-center text-base ${toneFor(draft[key] ?? "", column.maxScore)} ${focus?.assessmentId === column.id && focus.studentId === student.id ? "border-ihh-blue ring-2 ring-ihh-blue" : "border-line"}`}
                      />
                      {book.canEdit ? (
                        <button type="button" className={`grid size-10 shrink-0 place-items-center rounded-xl ${comments[key] ? "text-ihh-blue" : "text-muted"}`} aria-label={`Opmerking bij ${student.name}`} aria-pressed={openNote} onClick={() => setNoteKey(openNote ? "" : key)}>
                          <MessageSquare className="size-5" aria-hidden />
                        </button>
                      ) : null}
                    </div>
                    {openNote || comments[key] ? (
                      <input
                        value={comments[key] ?? ""}
                        placeholder="Opmerking voor de ouder"
                        onFocus={() => rememberCell(column.id, student.id)}
                        onChange={(event) => setComments((current) => ({ ...current, [key]: event.target.value }))}
                        onBlur={() => saveCell(column.id, student.id)}
                        className="mt-2 h-10 w-full rounded-xl border border-line px-3 text-sm"
                      />
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
              <p className="text-sm text-muted">Gemiddelde {stat?.average ?? "—"} · mediaan {stat?.median ?? "—"} · min {stat?.lowest ?? "—"} · max {stat?.highest ?? "—"}</p>
              <div className="flex gap-2">
                <button type="button" className="inline-flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold disabled:opacity-40" disabled={index === 0} onClick={() => setColumnId(book.columns[index - 1]?.id ?? column.id)}><ChevronLeft className="size-4" aria-hidden />Vorige toets</button>
                <button type="button" className="inline-flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold disabled:opacity-40" disabled={index >= book.columns.length - 1} onClick={() => setColumnId(book.columns[index + 1]?.id ?? column.id)}>Volgende toets<ChevronRight className="size-4" aria-hidden /></button>
              </div>
            </footer>
          </section>
        );
      })() : null}
      {view === "rooster" ? (
      <>
      <div className="flex flex-col gap-2 lg:hidden">
        {book.students.map((student, row) => {
          const result = outcomes[row];
          return (
            <details key={student.id} className="rounded-2xl border border-line bg-surface">
              <summary className="flex cursor-pointer items-center justify-between gap-3 px-3 py-3">
                <span className="font-semibold">{student.alert ? <span title={student.alert} className="mr-1 text-ihh-orange">●</span> : null}{student.name}</span>
                <span className={`rounded-full px-2 py-1 text-sm ${toneClass(markTone(result?.total ?? null, book.rule.reportBase))}`}>{result?.total ?? "—"}</span>
              </summary>
              <div className="flex flex-col gap-2 border-t border-line px-3 py-3">
                {book.columns.map((column) => {
                  const key = cellKey(column.id, student.id);
                  return (
                    <div key={column.id} className="flex items-start justify-between gap-3">
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{column.title}</span>
                        <span className="block text-xs text-muted">{kindLabel[column.kind]} · /{column.maxScore}</span>
                        {book.canEdit && (noteKey === key || comments[key]) ? (
                          <input
                            value={comments[key] ?? ""}
                            placeholder="Opmerking voor de ouder"
                            onFocus={() => rememberCell(column.id, student.id)}
                            onChange={(event) => setComments((current) => ({ ...current, [key]: event.target.value }))}
                            onBlur={() => saveCell(column.id, student.id)}
                            className="mt-1 h-10 w-full rounded-xl border border-line px-2 text-base"
                          />
                        ) : book.canEdit ? (
                          <button type="button" className="mt-1 text-xs font-semibold text-ihh-blue" onClick={() => setNoteKey(key)}>Opmerking</button>
                        ) : comments[key] ? <span className="block text-xs">{comments[key]}</span> : null}
                      </span>
                      <input
                        value={draft[key] ?? ""}
                        disabled={!book.canEdit}
                        inputMode="text"
                        aria-label={`${student.name} ${column.title}`}
                        onFocus={() => rememberCell(column.id, student.id)}
                        onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                        onBlur={() => saveCell(column.id, student.id)}
                        className={`h-12 w-24 shrink-0 rounded-xl border border-line text-center text-base ${toneFor(draft[key] ?? "", column.maxScore)}`}
                      />
                    </div>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>
      <div className="hidden max-h-[70vh] overflow-auto rounded-2xl border border-line bg-surface lg:block">
        <table className="w-full min-w-[40rem] border-collapse text-sm">
          <thead className="sticky top-0 z-20 bg-ihh-blue text-on-primary">
            <tr>
              <th className="sticky left-0 z-30 min-w-44 bg-ihh-blue px-3 py-3 text-left font-semibold">Leerling</th>
              {book.columns.map((column) => (
                <th key={column.id} className="min-w-36 px-2 py-2 text-left font-semibold">
                  <span className="block">{column.title}</span>
                  <span className="block text-xs font-normal text-on-primary/80">{column.kind === "exam" ? "Examen" : "Dagelijks werk"} · {kindLabel[column.kind]} · /{column.maxScore} · ×{column.weight}</span>
                  {book.canEdit ? (
                    <DateField
                      ariaLabel={`Zichtbaar vanaf ${column.title}`}
                      value={column.visibleOn}
                      className="mt-1 h-7 w-full rounded bg-white/95 px-1 text-xs text-ink"
                      onChange={(iso) => setScoreRelease({ data: { id: column.id, visibleOn: iso } }).catch((caught) => setError(errorText(caught)))}
                    />
                  ) : null}
                  {book.canEdit ? <button type="button" className="text-xs underline" onClick={() => deleteAssessment({ data: column.id }).then(onChanged).catch((caught) => setError(errorText(caught)))}>schrappen</button> : null}
                </th>
              ))}
              <th className="min-w-28 px-3 py-2 text-left font-semibold">/{book.rule.reportBase}</th>
            </tr>
          </thead>
          <tbody>
            {book.students.map((student, row) => {
              const result = outcomes[row];
              return (
                <tr key={student.id} className={`border-t border-line ${row % 2 === 1 ? "bg-page/70" : "bg-surface"}`}>
                  <th className={`sticky left-0 z-10 px-3 py-2 text-left font-medium ${row % 2 === 1 ? "bg-page" : "bg-surface"}`}>
                    {student.alert ? <span title={student.alert} className="mr-1 text-ihh-orange">●</span> : null}{student.name}
                  </th>
                  {book.columns.map((column, col) => {
                    const key = cellKey(column.id, student.id);
                    return (
                      <td key={column.id} className="px-1 py-1">
                        <input
                          value={draft[key] ?? ""}
                          disabled={!book.canEdit}
                          inputMode="text"
                          aria-label={`${student.name} ${column.title}`}
                          data-col={col}
                          data-row={row}
                          tabIndex={col * 100 + row + 1}
                          onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                          onFocus={() => rememberCell(column.id, student.id)}
                          onBlur={() => saveCell(column.id, student.id)}
                          onPaste={(event) => { if (pasteGrid(col, row, event.clipboardData.getData("text"))) event.preventDefault(); }}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === "ArrowDown") {
                              event.preventDefault();
                              focusCell(col, row + 1);
                            } else if (event.key === "ArrowUp" && row > 0) {
                              event.preventDefault();
                              focusCell(col, row - 1);
                            }
                          }}
                          className={`h-11 w-full rounded-lg border px-2 text-center text-base ${focus?.assessmentId === column.id && focus.studentId === student.id ? "border-ihh-blue ring-2 ring-ihh-blue" : "border-transparent"} ${toneFor(draft[key] ?? "", column.maxScore)}`}
                        />
                      </td>
                    );
                  })}
                  <td className="px-2">
                    <span className={`inline-flex min-w-12 justify-center rounded-full px-2 py-1 ${toneClass(markTone(result?.total ?? null, book.rule.reportBase))}`}>{result?.total ?? "—"}</span>
                    <span className="mt-1 block text-[10px] leading-tight text-muted">
                      DW {result?.dw ?? "—"}{book.rule.noExam ? "" : ` · EX ${result?.exam ?? "—"}`}{result?.provisional ? " · voorlopig" : ""}{student.year !== null ? ` · jaar ${student.year}` : ""}
                    </span>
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
                  <p className={stat.average !== null && book.columns[index] && stat.average < book.columns[index].maxScore / 2 ? "font-semibold text-danger" : "font-semibold text-ok"}>gem. {stat.average ?? "—"}</p>
                  <p>mediaan {stat.median ?? "—"}</p>
                  <p>min {stat.lowest ?? "—"} · max {stat.highest ?? "—"}</p>
                  <span className="mt-1 flex h-8 items-end gap-0.5" title="0–50, 50–70, 70–85, 85–100">
                    {stat.spread.map((count, bucket) => <span key={bucket} className="w-2 rounded-sm bg-ihh-blue" style={{ height: `${Math.max(2, count * 8)}px` }} />)}
                  </span>
                </td>
              ))}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
      </>
      ) : null}
      {focus && focusedStudent && focusedColumn && book.canEdit ? (
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-sm font-semibold">{focusedStudent.name}</p>
          <p className="text-sm text-muted">{focusedColumn.title} · maximum {focusedColumn.maxScore}. Ouders zien deze zin bij het cijfer.</p>
          <label className="mt-3 flex flex-col gap-1 text-sm">Korte opmerking of reden
            <input
              value={comments[cellKey(focus.assessmentId, focus.studentId)] ?? ""}
              onChange={(event) => setComments((current) => ({ ...current, [cellKey(focus.assessmentId, focus.studentId)]: event.target.value }))}
              onBlur={() => saveCell(focus.assessmentId, focus.studentId)}
              className="h-11 rounded-xl border border-line px-3"
            />
          </label>
        </div>
      ) : null}
      {book.canEdit ? (
        <div>
          <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => setConductOpen((open) => !open)}>{conductOpen ? "Gedrag sluiten" : "Gedrag op het rapport"}</button>
          {conductOpen ? (
            <div className="mt-2 flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4">
              {book.students.map((student) => (
                <label key={student.id} className="grid gap-1 text-sm sm:grid-cols-[12rem_1fr] sm:items-center">
                  <span>{student.name}</span>
                  <input defaultValue={student.conduct} onBlur={(event) => saveConduct({ data: { periodId: book.periodId, studentId: student.id, conduct: event.target.value } }).catch((caught) => setError(errorText(caught)))} className="h-10 rounded-xl border border-line px-3" />
                </label>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function RuleForm({ book, onDone }: { book: ScoreBook; onDone: () => void }) {
  const [dwShare, setDwShare] = useState(String(book.subjectRule.dwShare));
  const [noExam, setNoExam] = useState(book.subjectRule.noExam);
  const [reportBase, setReportBase] = useState<20 | 100>(book.subjectRule.reportBase);
  const [roundMode, setRoundMode] = useState<RoundMode>(book.subjectRule.roundMode);
  const [roundTo, setRoundTo] = useState<RoundTo>(book.subjectRule.roundTo);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setDwShare(String(book.subjectRule.dwShare));
    setNoExam(book.subjectRule.noExam);
    setReportBase(book.subjectRule.reportBase);
    setRoundMode(book.subjectRule.roundMode);
    setRoundTo(book.subjectRule.roundTo);
  }, [book.subjectId, book.subjectRule.dwShare, book.subjectRule.noExam, book.subjectRule.reportBase, book.subjectRule.roundMode, book.subjectRule.roundTo]);
  return (
    <form className="mt-2 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-3" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      saveScoreRule({ data: { subjectId: book.subjectId, dwShare: Number(dwShare), noExam, reportBase, roundMode, roundTo } })
        .then(onDone)
        .catch((caught) => setError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <Input label="Dagelijks werk (%)" value={dwShare} onChange={(event) => setDwShare(event.target.value)} hint="De rest is het examen. 40 betekent 40/60. Dit geldt voor elke klas van dit vak, tenzij een klas een eigen regel heeft." />
      <label className="flex items-center gap-2 pt-6 text-sm">
        <input type="checkbox" checked={noExam} onChange={(event) => setNoExam(event.target.checked)} />
        Geen examen, enkel permanente evaluatie
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">Rapport op
        <select value={reportBase} onChange={(event) => setReportBase(event.target.value === "100" ? 100 : 20)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
          <option value="20">20</option>
          <option value="100">100</option>
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">Afronden
        <select value={roundMode} onChange={(event) => setRoundMode(event.target.value as RoundMode)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
          <option value="math">Wiskundig</option>
          <option value="up">Altijd naar boven</option>
          <option value="down">Altijd naar beneden</option>
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">Op
        <select value={roundTo} onChange={(event) => setRoundTo(event.target.value as RoundTo)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
          <option value="tenth">1 decimaal</option>
          <option value="whole">een geheel getal</option>
        </select>
      </label>
      <div className="flex items-end"><Button type="submit" loading={busy}>Regels bewaren</Button></div>
      {book.ruleScope === "klas" ? <p className="text-sm text-muted sm:col-span-2">Deze klas volgt een eigen rekenregel. Die wijzig je bij Administratie, onder Puntenboeken. Opslaan hier past alleen de standaard van het vak aan.</p> : null}
      {error ? <p className="text-sm text-ihh-orange sm:col-span-2">{error}</p> : null}
    </form>
  );
}
