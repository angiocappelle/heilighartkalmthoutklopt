import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { PlatformShell } from "@/features/platform/shell";
import { getReportHome, getReportPrint, saveClassComment, saveCouncilComment, saveSubjectComment } from "@/features/reports/api";
import { ReportSheet } from "@/features/reports/sheet";
import type { ReportHome, ReportLayout, ReportStudent, ReportSubject } from "@/features/reports/types";
import { Button } from "@/components/ui/button";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { SignInGate } from "@/lib/auth/gates";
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
      <h1 className="text-2xl font-semibold tracking-tight">Rapporten</h1>
      <p className="text-sm text-muted">Meld je aan om een rapport te zien of commentaar te schrijven.</p>
      <OutlookSignIn callbackURL="/rapporten" />
    </section>
  );
}

function Desk({ period }: { period: string }) {
  const [home, setHome] = useState<ReportHome | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState("");
  const [studentId, setStudentId] = useState("");

  function load(next?: { periodId?: string; classId?: string }) {
    getReportHome({ data: { periodId: next?.periodId ?? home?.periodId ?? period, classId: next?.classId ?? home?.classId ?? "" } })
      .then((data) => {
        setHome(data);
        setSubjectId((current) => data.subjects.some((item) => item.id === current) ? current : data.subjects.find((item) => item.canEdit)?.id ?? data.subjects[0]?.id ?? "");
        setStudentId((current) => data.students.some((item) => item.id === current) ? current : data.students[0]?.id ?? "");
      })
      .catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => {
    load({ periodId: period });
    // enkel bij openen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!home) return <div className="mx-auto max-w-5xl px-4 py-6"><div className="h-64 animate-pulse rounded-2xl bg-chip" /></div>;
  const subject = home.subjects.find((item) => item.id === subjectId) ?? null;
  const student = home.students.find((item) => item.id === studentId) ?? home.students[0] ?? null;
  const tutors = home.classes.find((item) => item.id === home.classId)?.tutorNames ?? "";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:px-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ihh-blue">Rapporten</p>
          <h1 className="text-2xl font-semibold tracking-tight">{home.role === "student" || home.role === "parent" ? "Mijn rapport" : "Commentaar en voorbeeld"}</h1>
        </div>
        {home.role === "admin" || home.role === "teacher" ? (
          <Link to="/rapporten" search={{ period: home.periodId, classes: home.classId, afdruk: "1" }} className="inline-flex h-10 items-center rounded-xl border border-line bg-surface px-3 text-sm font-semibold">
            Deze klas afdrukken
          </Link>
        ) : null}
      </header>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {home.locked ? <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">Dit rapport is nog niet gepubliceerd.</p> : null}
      {home.role !== "student" && home.role !== "parent" ? (
        <div className="flex flex-wrap gap-2">
          <select value={home.periodId} onChange={(event) => load({ periodId: event.target.value })} className="h-10 rounded-xl border border-line bg-surface px-2 text-sm">
            {home.periods.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select value={home.classId} onChange={(event) => load({ classId: event.target.value })} className="h-10 rounded-xl border border-line bg-surface px-2 text-sm">
            {home.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
      ) : null}
      {home.role === "admin" || home.role === "teacher" ? (
        <section className="rounded-2xl border border-ihh-orange/40 bg-ihh-orange-soft p-4">
          <h2 className="font-semibold">Klassenraad</h2>
          {home.canCouncil ? (
            <>
              <p className="mt-1 text-sm text-muted">Alleen de titularissen van deze klas zien en schrijven dit. Vakleerkrachten zien het niet.</p>
              <ul className="mt-3 flex flex-col gap-2">
                {home.students.map((item) => (
                  <CommentRow key={item.id} label={item.name} value={item.council} onSave={(body) => saveCouncilComment({ data: { periodId: home.periodId, classId: home.classId, studentId: item.id, body } })} />
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-1 text-sm text-muted">Dit blok is voor de titularissen van {home.classes.find((item) => item.id === home.classId)?.name ?? "deze klas"}. Jij schrijft het vakcommentaar hieronder.</p>
          )}
        </section>
      ) : null}
      {home.subjects.some((item) => item.canEdit) ? (
        <section className="rounded-2xl border border-line bg-surface p-4">
          <h2 className="font-semibold">Vakcommentaar</h2>
          <p className="mt-1 text-sm text-muted">Dit komt naast jouw vak op het rapport van elke leerling.</p>
          <div className="mt-3 flex flex-wrap gap-1">
            {home.subjects.filter((item) => item.canEdit).map((item) => (
              <button key={item.id} type="button" onClick={() => setSubjectId(item.id)} className={`h-8 rounded-full px-3 text-xs font-medium ${subjectId === item.id ? "bg-ihh-blue text-on-primary" : "border border-line"}`}>{item.name}</button>
            ))}
          </div>
          {subject?.canEdit ? <ClassFill periodId={home.periodId} classId={home.classId} subjectId={subject.id} onDone={() => load()} onError={setError} /> : null}
          <ul className="mt-3 flex flex-col gap-2">
            {home.students.map((item) => (
              <CommentRow key={item.id} label={item.name} value={item.scores.find((score) => score.subjectId === subjectId)?.comment ?? ""} onSave={(body) => saveSubjectComment({ data: { periodId: home.periodId, classId: home.classId, subjectId, studentId: item.id, body } })} />
            ))}
          </ul>
        </section>
      ) : null}
      {student ? (
        <div>
          {home.students.length > 1 ? (
            <label className="mb-2 flex max-w-xs flex-col gap-1 text-sm font-medium">Voorbeeld
              <select value={student.id} onChange={(event) => setStudentId(event.target.value)} className="h-10 rounded-xl border border-line bg-surface px-2 font-normal">
                {home.students.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
          ) : null}
          <ReportSheet layout={home.layout} student={student} subjects={home.subjects} tutors={tutors} />
        </div>
      ) : !home.locked ? <p className="text-sm text-muted">Voor deze keuze staat er nog geen rapport.</p> : null}
    </div>
  );
}

function ClassFill({ periodId, classId, subjectId, onDone, onError }: { periodId: string; classId: string; subjectId: string; onDone: () => void; onError: (value: string) => void }) {
  const [body, setBody] = useState("");
  return (
    <div className="mt-3 flex flex-col gap-2 rounded-xl bg-page p-3 sm:flex-row sm:items-end">
      <label className="flex flex-1 flex-col gap-1 text-sm font-medium">Zelfde tekst voor de hele klas
        <textarea value={body} onChange={(event) => setBody(event.target.value)} className="min-h-16 rounded-xl border border-line bg-surface px-3 py-2 font-normal" />
      </label>
      <Button type="button" variant="outline" onClick={() => saveClassComment({ data: { periodId, classId, subjectId, body } }).then(onDone).catch((caught) => onError(errorText(caught)))}>Voor iedereen zetten</Button>
    </div>
  );
}

function CommentRow({ label, value, onSave }: { label: string; value: string; onSave: (body: string) => Promise<unknown> }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <li>
      <label className="flex flex-col gap-1 text-sm font-medium">{label}
        <textarea value={text} onChange={(event) => setText(event.target.value)} onBlur={() => { if (text !== value) void onSave(text); }} className="min-h-16 rounded-xl border border-line bg-page px-3 py-2 font-normal" />
      </label>
    </li>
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
