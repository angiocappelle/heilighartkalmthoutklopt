import { FileText, Printer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
import { Link } from "@tanstack/react-router";
import { PlatformShell } from "@/features/platform/shell";
import { deleteReportPhrase, getReportHome, getReportPrint, listReportPhrases, saveClassComment, saveCouncilComment, saveReportPhrase, saveSubjectComment } from "@/features/reports/api";
import { ReportSheet, classTotal } from "@/features/reports/sheet";
import { Deliberation } from "@/features/reports/deliberation";
import { ReportRelease } from "@/features/reports/release";
import type { ReportHome, ReportLayout, ReportStudent, ReportSubject } from "@/features/reports/types";
import { Button } from "@/components/ui/button";
import { HelpNote } from "@/components/ui/help-note";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { SignInGate } from "@/lib/auth/gates";
import { rememberedChild } from "@/features/profile/child";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function ReportsPage({ period, classes, print }: { period: string; classes: string; print: boolean }) {
  const { isPending } = useCurrentUserState();
  if (print) {
    return isPending ? null : (
      <SignInGate fallback={<SignedOut />}>
        <PrintDesk period={period} classes={classes} />
      </SignInGate>
    );
  }
  return (
    <PlatformShell>
      {isPending ? <div className="h-64 animate-pulse bg-chip" /> : (
        <SignInGate fallback={<SignedOut />}>
          <Desk period={period} />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function SignedOut() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <HeadingMark icon={FileText}>Rapporten</HeadingMark>
      <p className="text-sm text-muted">Meld je aan om een rapport te zien of commentaar te schrijven.</p>
      <OutlookSignIn callbackURL="/rapporten" />
    </section>
  );
}

function Desk({ period }: { period: string }) {
  const [home, setHome] = useState<ReportHome | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [studentId, setStudentId] = useState("");

  function load(next?: { periodId?: string; classId?: string; childId?: string }) {
    getReportHome({ data: { periodId: next?.periodId ?? home?.periodId ?? period, classId: next?.classId ?? home?.classId ?? "", childId: next?.childId ?? rememberedChild() } })
      .then((data) => {
        setHome(data);
        setStudentId((current) => data.students.some((item) => item.id === current) ? current : data.students[0]?.id ?? "");
      })
      .catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => {
    load({ periodId: period });
    // enkel bij openen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function patchReport(studentId: string, subjectId: string, body: string) {
    setHome((current) => {
      if (!current) return current;
      return {
        ...current,
        students: current.students.map((item) => {
          if (item.id !== studentId) return item;
          if (!subjectId) return { ...item, council: body };
          const scores = item.scores.some((score) => score.subjectId === subjectId)
            ? item.scores.map((score) => score.subjectId === subjectId ? { ...score, comment: body } : score)
            : [...item.scores, { subjectId, value: null, comment: body }];
          return { ...item, scores };
        }),
      };
    });
  }

  if (!home) return <div className="mx-auto max-w-5xl px-4 py-6"><div className="h-64 animate-pulse rounded-2xl bg-chip" /></div>;
  const student = home.students.find((item) => item.id === studentId) ?? home.students[0] ?? null;
  const tutors = home.classes.find((item) => item.id === home.classId)?.tutorNames ?? "";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:px-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ihh-blue">Rapporten</p>
          <HeadingMark icon={FileText}>{home.role === "student" || home.role === "parent" ? "Mijn rapport" : "Commentaar en voorbeeld"}</HeadingMark>
        </div>
        {home.role === "admin" || home.role === "teacher" ? (
          <Link to="/rapporten" search={{ period: home.periodId, classes: home.classId, afdruk: "1" }} className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold">
            <Printer className="size-4" aria-hidden />
            Deze klas afdrukken
          </Link>
        ) : null}
      </header>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {home.role === "admin" ? <ReportRelease /> : null}
      {home.locked ? <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">Er is nog geen rapport vrijgegeven. Je ziet het hier zodra de school het publiceert.</p> : null}
      {home.role === "student" || home.role === "parent" ? (
        home.periods.length > 0 ? (
          <select value={home.periodId} onChange={(event) => load({ periodId: event.target.value })} className="h-10 w-fit rounded-xl border border-line bg-surface px-2 text-sm">
            {home.periods.map((item) => <option key={item.id} value={item.id}>{item.name}{item.year_label ? ` · ${item.year_label}` : ""}</option>)}
          </select>
        ) : null
      ) : (
        <div className="flex flex-wrap gap-2">
          <select value={home.periodId} onChange={(event) => load({ periodId: event.target.value })} className="h-10 rounded-xl border border-line bg-surface px-2 text-sm">
            {home.periods.map((item) => <option key={item.id} value={item.id}>{item.name}{item.year_label ? ` · ${item.year_label}` : ""}{item.published ? "" : " · nog niet vrij"}</option>)}
          </select>
          <select value={home.classId} onChange={(event) => load({ classId: event.target.value })} className="h-10 rounded-xl border border-line bg-surface px-2 text-sm">
            {home.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
      )}
      {home.role === "admin" || home.role === "teacher" ? (
        <Overview home={home} student={student} tutors={tutors} onStudent={setStudentId} onPatched={patchReport} onReload={() => load()} onError={setError} />
      ) : null}
      {!home.locked && home.classId && home.periodId ? <Deliberation classId={home.classId} periodId={home.periodId} /> : null}
      {home.role !== "admin" && home.role !== "teacher" && student ? (
        <div>
          <ReportSheet layout={home.layout} student={student} subjects={home.subjects} tutors={tutors} />
        </div>
      ) : home.role !== "admin" && home.role !== "teacher" && !home.locked ? <p className="text-sm text-muted">Voor deze keuze staat er nog geen rapport.</p> : null}
    </div>
  );
}

function Overview({
  home,
  student,
  tutors,
  onStudent,
  onPatched,
  onReload,
  onError,
}: {
  home: ReportHome;
  student: ReportStudent | null;
  tutors: string;
  onStudent: (id: string) => void;
  onPatched: (studentId: string, subjectId: string, body: string) => void;
  onReload: () => void;
  onError: (value: string) => void;
}) {
  const mine = home.subjects.filter((item) => item.canEdit);
  const [phrases, setPhrases] = useState<{ id: string; body: string; shared: boolean; mine: boolean }[]>([]);
  const [share, setShare] = useState(false);
  const [open, setOpen] = useState(false);
  const scroller = useRef<HTMLElement>(null);
  function loadPhrases() {
    listReportPhrases().then(setPhrases).catch(() => setPhrases([]));
  }
  useEffect(() => { loadPhrases(); }, []);
  useEffect(() => { scroller.current?.scrollTo(0, 0); }, [student?.id]);
  function remember(body: string) {
    saveReportPhrase({ data: { body, shared: share && home.role === "admin" } }).then(loadPhrases).catch(onError);
  }
  function openStudent(id: string) {
    onStudent(id);
    setOpen(true);
  }
  const index = student ? home.students.findIndex((item) => item.id === student.id) : -1;
  const previous = index > 0 ? home.students[index - 1] : null;
  const next = index >= 0 && index < home.students.length - 1 ? home.students[index + 1] : null;
  const total = student ? classTotal(student, home.subjects, home.layout) : null;
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Punten per leerling</h2>
        <HelpNote>
          <p>Klik een leerling. Bovenaan zie je meteen alle punten. Feedback bewaart zichzelf wanneer je het vak verlaat, en het voorbeeld eronder past zich meteen aan. Vorige en volgende blijven bovenaan staan.</p>
        </HelpNote>
      </div>
      {home.role === "admin" ? (
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={share} onChange={(event) => setShare(event.target.checked)} />
          Nieuwe standaardzinnen gelden voor alle leerkrachten
        </label>
      ) : null}
      <ul className="mt-3 flex flex-col gap-2 lg:hidden">
        {home.students.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => openStudent(item.id)} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-line bg-page px-3 text-left">
              <span className="font-semibold">{item.name}</span>
              <span className="text-sm font-medium text-ihh-blue">Openen</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-3 hidden max-h-[70vh] overflow-auto rounded-xl border border-line lg:block">
        <table className="w-full min-w-[36rem] border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-ihh-blue text-on-primary">
            <tr>
              <th className="sticky left-0 z-20 bg-ihh-blue px-3 py-2 text-left font-semibold">Leerling</th>
              {home.subjects.map((subject) => (
                <th key={subject.id} className="px-2 py-2 text-left font-semibold">
                  <span className="block max-w-28 truncate">{subject.name}</span>
                  {subject.canEdit ? <span className="block text-xs font-normal text-on-primary/80">jouw vak</span> : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {home.students.map((item, row) => {
              const rowBg = open && item.id === student?.id ? "bg-ihh-blue-soft" : row % 2 ? "bg-page" : "bg-surface";
              return (
              <tr key={item.id} className={rowBg}>
                <th className={`sticky left-0 z-10 px-3 py-1.5 text-left font-medium ${rowBg}`}>
                  <button type="button" className="text-left" onClick={() => openStudent(item.id)}>{item.name}</button>
                </th>
                {home.subjects.map((subject) => {
                  const score = item.scores.find((entry) => entry.subjectId === subject.id);
                  const low = score?.value !== null && score?.value !== undefined && score.value < home.layout.failBelow;
                  return (
                    <td key={subject.id} className="px-2 py-1.5">
                      <button type="button" onClick={() => openStudent(item.id)} className={low ? "font-semibold text-danger" : "font-medium"}>
                        {score?.value === null || score?.value === undefined ? "—" : score.value}
                      </button>
                    </td>
                  );
                })}
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {mine.length > 0 ? (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold text-ihh-blue">Zelfde feedback voor de hele klas</summary>
          <div className="mt-2 flex flex-col gap-2">
            {mine.map((subject) => (
              <ClassFill key={subject.id} periodId={home.periodId} classId={home.classId} subjectId={subject.id} subjectName={subject.name} onDone={onReload} onError={onError} />
            ))}
          </div>
        </details>
      ) : null}
      {home.students.length === 0 ? <p className="mt-3 text-sm text-muted">Deze klas heeft nog geen leerlingen.</p> : null}
      {open && student ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/30 sm:items-stretch sm:justify-end" role="presentation" onClick={() => setOpen(false)}>
          <aside ref={scroller} role="dialog" aria-label={`Rapport van ${student.name}`} className="flex max-h-[92dvh] w-full max-w-xl flex-col gap-3 overflow-y-auto rounded-t-3xl bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-card sm:h-full sm:max-h-none sm:rounded-none" onClick={(event) => event.stopPropagation()}>
            <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-2 border-b border-line bg-surface px-4 pb-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold">{student.name}</h3>
                  <p className="text-sm text-muted">{index + 1} van {home.students.length}{total === null ? "" : ` · totaal ${total}${home.layout.asPercent ? " %" : ""}`}</p>
                </div>
                <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => setOpen(false)}>Sluiten</button>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" disabled={!previous} onClick={() => previous && openStudent(previous.id)}>Vorige leerling</Button>
                <Button type="button" disabled={!next} onClick={() => next && openStudent(next.id)}>Volgende leerling</Button>
              </div>
            </div>
            <ul className="grid grid-cols-2 gap-1">
              {home.subjects.map((subject) => {
                const score = student.scores.find((entry) => entry.subjectId === subject.id);
                const low = score?.value !== null && score?.value !== undefined && score.value < home.layout.failBelow;
                return (
                  <li key={subject.id} className="flex items-baseline justify-between gap-2 rounded-lg bg-page px-2 py-1.5 text-sm">
                    <span className="truncate">{subject.name}</span>
                    <span className={low ? "font-semibold text-danger" : "font-semibold"}>{score?.value === null || score?.value === undefined ? "—" : score.value}</span>
                  </li>
                );
              })}
            </ul>
            {mine.length === 0 && !home.canCouncil ? <p className="text-sm text-muted">Je geeft in deze klas geen vak. De punten kun je wel bekijken.</p> : null}
            {mine.map((subject) => {
              const score = student.scores.find((entry) => entry.subjectId === subject.id);
              return (
                <div key={`${student.id}-${subject.id}`} className="rounded-xl border border-line p-3">
                  <p className="text-sm font-semibold">{subject.name}</p>
                  <CommentRow
                    label="Feedback voor dit vak"
                    value={score?.comment ?? ""}
                    phrases={phrases}
                    onRemember={remember}
                    onForget={(id) => deleteReportPhrase({ data: id }).then(loadPhrases).catch(onError)}
                    onSave={(body) => {
                      onPatched(student.id, subject.id, body);
                      return saveSubjectComment({ data: { periodId: home.periodId, classId: home.classId, subjectId: subject.id, studentId: student.id, body } })
                        .catch((caught) => onError(errorText(caught)));
                    }}
                  />
                </div>
              );
            })}
            {home.canCouncil ? (
              <div key={`${student.id}-council`} className="rounded-xl bg-ihh-orange-soft p-3">
                <CommentRow
                  label="Algemene feedback, als titularis"
                  value={student.council}
                  phrases={phrases}
                  onRemember={remember}
                  onForget={(id) => deleteReportPhrase({ data: id }).then(loadPhrases).catch(onError)}
                  onSave={(body) => {
                    onPatched(student.id, "", body);
                    return saveCouncilComment({ data: { periodId: home.periodId, classId: home.classId, studentId: student.id, body } })
                      .catch((caught) => onError(errorText(caught)));
                  }}
                />
              </div>
            ) : null}
            <ReportSheet layout={home.layout} student={student} subjects={home.subjects} tutors={tutors} />
          </aside>
        </div>
      ) : null}
    </section>
  );
}

function ClassFill({ periodId, classId, subjectId, subjectName, onDone, onError }: { periodId: string; classId: string; subjectId: string; subjectName: string; onDone: () => void; onError: (value: string) => void }) {
  const [body, setBody] = useState("");
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-page p-3 sm:flex-row sm:items-end">
      <label className="flex flex-1 flex-col gap-1 text-sm font-medium">Zelfde feedback voor {subjectName}, hele klas
        <textarea value={body} onChange={(event) => setBody(event.target.value)} className="min-h-16 rounded-xl border border-line bg-surface px-3 py-2 font-normal" />
      </label>
      <Button type="button" variant="outline" onClick={() => saveClassComment({ data: { periodId, classId, subjectId, body } }).then(onDone).catch((caught) => onError(errorText(caught)))}>Voor iedereen zetten</Button>
    </div>
  );
}

function CommentRow({
  label,
  value,
  onSave,
  phrases,
  onRemember,
  onForget,
}: {
  label: string;
  value: string;
  onSave: (body: string) => Promise<unknown>;
  phrases?: { id: string; body: string; shared: boolean; mine: boolean }[];
  onRemember?: (body: string) => void;
  onForget?: (id: string) => void;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div>
      <label className="flex flex-col gap-1 text-sm font-medium">{label}
        <textarea value={text} onChange={(event) => setText(event.target.value)} onBlur={() => { if (text !== value) void onSave(text); }} className="min-h-16 rounded-xl border border-line bg-page px-3 py-2 font-normal" />
      </label>
      {phrases ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <select
            value=""
            onChange={(event) => {
              const next = event.target.value;
              if (!next) return;
              setText(next);
              if (next !== value) void onSave(next);
            }}
            className="h-9 max-w-full rounded-xl border border-line bg-surface px-2 text-sm"
          >
            <option value="">Standaardzin kiezen</option>
            {phrases.map((phrase) => <option key={phrase.id} value={phrase.body}>{phrase.shared ? "School · " : ""}{phrase.body}</option>)}
          </select>
          <button type="button" className="text-sm font-medium text-ihh-blue" onClick={() => onRemember?.(text)}>Deze zin bewaren</button>
          {phrases.some((phrase) => phrase.mine && phrase.body === text) ? (
            <button type="button" className="text-sm text-ihh-orange" onClick={() => {
              const own = phrases.find((phrase) => phrase.mine && phrase.body === text);
              if (own) onForget?.(own.id);
            }}>Deze zin schrappen</button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function PrintDesk({ period, classes }: { period: string; classes: string }) {
  const [pack, setPack] = useState<{ layout: ReportLayout; periodName: string; sheets: { student: ReportStudent; subjects: ReportSubject[]; tutors: string }[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    getReportPrint({ data: { periodId: period, classIds: classes } }).then(setPack).catch((caught) => setError(errorText(caught)));
  }, [period, classes]);
  return (
    <div className="bg-page px-3 py-4 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-4 flex max-w-[820px] items-center justify-between gap-3">
        <Link to="/rapporten" search={{ period, classes, afdruk: "" }} className="text-sm font-medium text-ihh-blue">Terug</Link>
        <button type="button" className="h-10 rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary" onClick={() => window.print()}>Afdrukken of opslaan als PDF</button>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {!pack ? <div className="mx-auto h-64 max-w-[820px] animate-pulse rounded-2xl bg-chip" /> : pack.sheets.length === 0 ? (
        <p className="mx-auto max-w-[820px] text-sm text-muted">Geen rapporten voor deze keuze. Maak ze eerst aan, of het rapport is nog niet gepubliceerd.</p>
      ) : (
        <div className="flex flex-col gap-8 print:gap-0">
          {pack.sheets.map((sheet) => <ReportSheet key={sheet.student.id} layout={pack.layout} student={sheet.student} subjects={sheet.subjects} tutors={sheet.tutors} />)}
        </div>
      )}
      <style>{`@media print { .no-print { display: none !important; } .sheet { break-after: page; box-shadow: none; } }`}</style>
    </div>
  );
}
