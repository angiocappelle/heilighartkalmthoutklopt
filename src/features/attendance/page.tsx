import { ClipboardCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
import { PlatformShell } from "@/features/platform/shell";
import { confirmRoll, exportAttendance, exportEnrolments, getAttendance, saveAbsenceNotice, saveAttendance } from "@/features/attendance/api";
import type { AttendanceHome, AttendanceRoll, AttendanceStatus, OfficeRow, RollStudent } from "@/features/attendance/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { SignInGate } from "@/lib/auth/gates";
import { rememberedChild, rememberChild } from "@/features/profile/child";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

const labels: Record<AttendanceStatus, string> = {
  present: "Aanwezig",
  late: "Te laat",
  absent: "Afwezig",
  excused: "Gewettigd",
};

function tone(status: AttendanceStatus): string {
  if (status === "present") return "bg-ok-soft text-ok";
  if (status === "late") return "bg-ihh-orange-soft text-ihh-orange-ink";
  if (status === "absent") return "bg-danger-soft text-danger";
  return "bg-ihh-blue-soft text-ihh-blue";
}

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function AttendancePage({ slotId, date }: { slotId: string; date: string }) {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="h-64 animate-pulse bg-chip" /> : (
        <SignInGate fallback={<SignedOut />}>
          <Desk initialSlot={slotId} initialDate={date} />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function SignedOut() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <HeadingMark icon={ClipboardCheck}>Afwezigheden</HeadingMark>
      <p className="text-sm text-muted">Meld je aan om de klaslijst of je overzicht te zien.</p>
      <OutlookSignIn callbackURL="/afwezigheden" />
    </section>
  );
}

function Desk({ initialSlot, initialDate }: { initialSlot: string; initialDate: string }) {
  const [home, setHome] = useState<AttendanceHome | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState(initialDate);
  const [slotId, setSlotId] = useState(initialSlot);
  const [childId, setChildId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  async function load(next?: { date?: string; slotId?: string; childId?: string; from?: string; to?: string; classId?: string; period?: number }) {
    const data = await getAttendance({
      data: {
        date: next?.date ?? date,
        slotId: next?.slotId ?? slotId,
        childId: next?.childId ?? childId,
        from: next?.from ?? from,
        to: next?.to ?? to,
        classId: next?.classId ?? "",
        period: next?.period ?? 0,
      },
    });
    setHome(data);
    setDate(data.date);
    if (data.childId) setChildId(data.childId);
  }

  useEffect(() => {
    load({ childId: rememberedChild() }).catch((caught) => setError(errorText(caught)));
    // enkel bij openen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:px-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ihh-blue">Klasboek</p>
          <HeadingMark icon={ClipboardCheck}>Afwezigheden</HeadingMark>
        </div>
        {home && home.role !== "student" && home.role !== "parent" ? (
          <Input label="Datum" type="date" value={date} onChange={(event) => { setDate(event.target.value); setSlotId(""); void load({ date: event.target.value, slotId: "" }); }} />
        ) : null}
      </header>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {!home ? <div className="h-64 animate-pulse rounded-2xl bg-chip" /> : home.role === "member" ? (
        <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Dit account hangt nog niet aan een klas of een kind.</p>
      ) : home.role === "student" || home.role === "parent" ? (
        <Family home={home} from={from} to={to} onRange={(nextFrom, nextTo) => { setFrom(nextFrom); setTo(nextTo); void load({ from: nextFrom, to: nextTo }); }} onChild={(id) => { setChildId(id); void load({ childId: id }); }} onSent={() => load().catch((caught) => setError(errorText(caught)))} />
      ) : (
        <>
          {home.role === "admin" ? <Office home={home} onChanged={() => load().catch((caught) => setError(errorText(caught)))} onOpenClass={(classId, period) => load({ classId, period, slotId: "" }).catch((caught) => setError(errorText(caught)))} /> : null}
          {home.lessons.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {home.lessons.map((lesson) => (
                <button key={lesson.slotId} type="button" onClick={() => { setSlotId(lesson.slotId); void load({ slotId: lesson.slotId }); }} className={`rounded-2xl border px-3 py-2 text-left text-sm ${slotId === lesson.slotId ? "border-ihh-blue bg-ihh-blue-soft" : "border-line bg-surface"}`}>
                  <span className="block font-semibold">{lesson.period}e uur · {lesson.className}</span>
                  <span className="text-xs text-muted">{lesson.subject}{lesson.confirmed ? " · bevestigd" : ""}</span>
                </button>
              ))}
            </div>
          ) : home.role === "teacher" ? <p className="text-sm text-muted">Vandaag staan er geen lessen van jou op het rooster. Open een lesuur vanuit de agenda.</p> : null}
          {home.roll ? <RollCard roll={home.roll} onChanged={() => load().catch((caught) => setError(errorText(caught)))} /> : null}
        </>
      )}
    </div>
  );
}

function RollCard({ roll, onChanged }: { roll: AttendanceRoll; onChanged: () => void }) {
  const [students, setStudents] = useState(roll.students);
  const [picked, setPicked] = useState(roll.students[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setStudents(roll.students);
    setPicked((current) => roll.students.some((student) => student.id === current) ? current : roll.students[0]?.id ?? "");
  }, [roll]);

  function patch(studentId: string, next: Partial<RollStudent>) {
    setStudents((current) => current.map((student) => student.id === studentId ? { ...student, ...next } : student));
  }

  function save(student: RollStudent, next: Partial<RollStudent>) {
    const merged = { ...student, ...next };
    let code = merged.code;
    if (merged.status === "absent") code = "O";
    else if (merged.status === "excused") code = code === "Z" || code === "B" || code === "R" ? code : "B";
    else code = "";
    patch(student.id, { ...next, code });
    saveAttendance({ data: { rollId: roll.id, studentId: student.id, status: merged.status, code, minutesLate: merged.minutesLate, note: merged.note } })
      .catch((caught) => setError(errorText(caught)));
  }

  const order: AttendanceStatus[] = ["present", "late", "absent", "excused"];
  const counts = {
    present: students.filter((student) => student.status === "present").length,
    late: students.filter((student) => student.status === "late").length,
    absent: students.filter((student) => student.status === "absent").length,
    excused: students.filter((student) => student.status === "excused").length,
  };
  const focus = students.find((student) => student.id === picked) ?? null;

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">{roll.className} · {roll.period}e uur{roll.subject ? ` · ${roll.subject}` : ""}</h2>
        <p className="text-sm text-muted">{counts.present} aanwezig · {counts.late} te laat · {counts.absent} afwezig · {counts.excused} gewettigd</p>
      </div>
      <p className="mt-1 text-xs text-muted">Tik een leerling om de status te wisselen. Vijf per rij. Groen is aanwezig, oranje te laat, rood afwezig, blauw gewettigd.</p>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      <ul className="mt-3 grid grid-cols-2 gap-2 min-[520px]:grid-cols-3 md:grid-cols-5">
        {students.map((student) => {
          const initials = student.name.split(" ").map((part) => part[0] ?? "").join("").slice(0, 2);
          return (
            <li key={student.id}>
              <button
                type="button"
                onClick={() => {
                  const next = order[(order.indexOf(student.status) + 1) % order.length];
                  setPicked(student.id);
                  save(student, { status: next, minutesLate: next === "late" ? student.minutesLate ?? 5 : null });
                }}
                className={`flex w-full flex-col overflow-hidden rounded-2xl border-2 text-left ${picked === student.id ? "ring-2 ring-ihh-blue ring-offset-2" : ""} ${tileTone(student.status)}`}
              >
                <span className="relative block aspect-square bg-chip">
                  {student.photo ? <img src={student.photo} alt="" className="size-full object-cover" /> : <span className="flex size-full items-center justify-center text-2xl font-semibold text-ihh-blue">{initials}</span>}
                  <span className={`absolute inset-x-0 bottom-0 px-1 py-1 text-center text-[11px] font-semibold ${tone(student.status)}`}>{labels[student.status]}{student.status === "late" && student.minutesLate ? ` · ${student.minutesLate}'` : ""}</span>
                </span>
                <span className="truncate px-2 py-1.5 text-center text-xs font-semibold">{student.alert ? "● " : ""}{student.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {focus ? (
        <div className="mt-3 rounded-xl bg-page p-3">
          <p className="text-sm font-medium">{focus.name}</p>
          {focus.notice ? <p className="mt-1 text-xs text-ihh-orange-ink">Melding van thuis: {focus.notice}</p> : null}
          {focus.alert ? <p className="mt-1 text-xs font-medium text-ihh-orange-ink">Afspraken: {focus.alert}</p> : null}
          {(focus.status === "absent" || focus.status === "excused") ? (
            <div className="mt-2 flex flex-wrap gap-1">
              {(focus.status === "absent" ? ["O"] : ["Z", "B", "R"]).map((code) => (
                <button key={code} type="button" onClick={() => save(focus, { code })} className={`h-8 rounded-full px-2.5 text-xs font-medium ${focus.code === code ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`}>
                  {code === "O" ? "O ongewettigd" : code === "Z" ? "Z ziekte" : code === "B" ? "B bewijs" : "R van rechtswege"}
                </button>
              ))}
            </div>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-1">
            {order.map((status) => (
              <button key={status} type="button" onClick={() => save(focus, { status, minutesLate: status === "late" ? focus.minutesLate ?? 5 : null })} className={`h-8 rounded-full px-2.5 text-xs font-medium ${focus.status === status ? tone(status) : "border border-line bg-surface"}`}>
                {labels[status]}
              </button>
            ))}
          </div>
          {focus.status === "late" ? (
            <label className="mt-2 flex items-center gap-2 text-xs text-muted">
              Minuten
              <input type="number" min={1} max={180} value={focus.minutesLate ?? 5} onChange={(event) => patch(focus.id, { minutesLate: Number(event.target.value) })} onBlur={(event) => save(focus, { minutesLate: Number(event.target.value) })} className="h-8 w-20 rounded-lg border border-line px-2" />
            </label>
          ) : null}
          <input value={focus.note} onChange={(event) => patch(focus.id, { note: event.target.value })} onBlur={(event) => save(focus, { note: event.target.value })} placeholder="Korte opmerking, optioneel" className="mt-2 h-9 w-full rounded-lg border border-line bg-surface px-2 text-sm" />
        </div>
      ) : null}
      <Button className="mt-4" loading={busy} onClick={() => { setBusy(true); confirmRoll({ data: roll.id }).then(onChanged).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false)); }}>
        {roll.confirmed ? "Opnieuw bevestigen" : "Bevestig dit lesuur"}
      </Button>
    </section>
  );
}

function tileTone(status: AttendanceStatus): string {
  if (status === "present") return "border-ok bg-ok-soft";
  if (status === "late") return "border-ihh-orange bg-ihh-orange-soft";
  if (status === "absent") return "border-danger bg-danger-soft";
  return "border-ihh-blue bg-ihh-blue-soft";
}

function Office({ home, onChanged, onOpenClass }: { home: AttendanceHome; onChanged: () => void; onOpenClass: (classId: string, period: number) => void }) {
  const [from, setFrom] = useState(home.date.slice(0, 8) + "01");
  const [to, setTo] = useState(home.date);
  const [classId, setClassId] = useState("");
  const [period, setPeriod] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const classes = home.classes;
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Secretariaat</h2>
      {home.openFirstHour.length > 0 ? (
        <p className="text-sm text-ihh-orange-ink">Eerste uur nog niet bevestigd: {home.openFirstHour.map((item) => `${item.className} (${item.subject})`).join(", ")}</p>
      ) : <p className="text-sm text-ok">Het eerste uur is overal bevestigd, of er is vandaag geen les.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <AbsenceCheckpoint title="Na het 1ste lesuur" rows={home.office.filter((row) => row.period === 1 && (row.status === "absent" || row.status === "excused"))} />
        <AbsenceCheckpoint title="Na het 5de lesuur" rows={home.office.filter((row) => row.period === 5 && (row.status === "absent" || row.status === "excused"))} />
      </div>
      {home.office.length === 0 ? <p className="text-sm text-muted">Nog geen afwezigen of telaatkomers op deze dag.</p> : (
        <ul className="flex flex-col gap-2">
          {home.office.map((row) => (
            <li key={`${row.rollId}-${row.studentId}`} className="rounded-xl bg-page px-3 py-2 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone(row.status)}`}>{labels[row.status]}{row.minutesLate ? ` ${row.minutesLate} min` : ""}</span>
                <span className="font-medium">{row.name}</span>
                <span className="text-muted">{row.className} · {row.period}e · {row.subject}</span>
              </div>
              {row.note ? <p className="mt-1 text-muted">{row.note}</p> : null}
              {row.parents ? <p className="mt-1 text-xs text-muted">Ouders: {row.parents}</p> : null}
              {row.status !== "excused" ? (
                <button type="button" className="mt-1 text-xs font-semibold text-ihh-blue" onClick={() => saveAttendance({ data: { rollId: row.rollId, studentId: row.studentId, status: "excused", note: row.note } }).then(onChanged).catch((caught) => setError(errorText(caught)))}>
                  Zet op gewettigd
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {home.notices.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold">Meldingen van thuis</h3>
          <ul className="mt-1 text-sm text-muted">
            {home.notices.map((notice) => <li key={notice.id}>{notice.studentName}: {notice.startsOn} tot {notice.endsOn} — {notice.reason}</li>)}
          </ul>
        </div>
      ) : null}
      <div className="flex flex-wrap items-end gap-2 border-t border-line pt-3">
        <Input label="Uitvoer van" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        <Input label="tot" type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        <Button type="button" variant="outline" onClick={() => {
          exportAttendance({ data: { from, to } }).then((csv) => {
            const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = "afwezigheden.csv";
            anchor.click();
            URL.revokeObjectURL(url);
          }).catch((caught) => setError(errorText(caught)));
        }}>CSV afwezigheden</Button>
        <Button type="button" variant="outline" onClick={() => {
          exportEnrolments().then((csv) => {
            const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = "inschrijvingen.csv";
            anchor.click();
            URL.revokeObjectURL(url);
          }).catch((caught) => setError(errorText(caught)));
        }}>CSV inschrijvingen</Button>
      </div>
      <p className="text-xs text-muted">Dit bestand verzamelt de bevestigde afwezigheden. De school laadt het zelf in Discimus, Informat of Wisa. Er is geen rechtstreekse koppeling met de overheid.</p>
      {classes.length > 0 ? (
        <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); if (classId) onOpenClass(classId, period); }}>
          <label className="text-sm">Klas openen
            <select value={classId} onChange={(event) => setClassId(event.target.value)} className="mt-1 block h-10 rounded-xl border border-line px-2">
              <option value="">Kies</option>
              {classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <Input label="Uur" type="number" min={1} max={12} value={String(period)} onChange={(event) => setPeriod(Number(event.target.value))} />
          <Button type="submit" variant="outline">Open</Button>
        </form>
      ) : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </section>
  );
}

function AbsenceCheckpoint({ title, rows }: { title: string; rows: OfficeRow[] }) {
  return (
    <div className="rounded-xl bg-page p-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {rows.length === 0 ? <p className="mt-1 text-sm text-muted">Geen afwezigen.</p> : (
        <ul className="mt-2 flex flex-col gap-1">
          {rows.map((row) => (
            <li key={`${row.rollId}-${row.studentId}`} className="text-sm">
              <span className="font-medium">{row.name}</span>
              <span className="text-muted"> · {row.className} · {row.subject}</span>
              {row.status === "excused" ? <span className="text-ihh-blue"> · gewettigd</span> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Family({
  home,
  from,
  to,
  onRange,
  onChild,
  onSent,
}: {
  home: AttendanceHome;
  from: string;
  to: string;
  onRange: (from: string, to: string) => void;
  onChild: (id: string) => void;
  onSent: () => void;
}) {
  const summary = home.summary ?? { present: 0, late: 0, absent: 0, excused: 0 };
  const [startsOn, setStartsOn] = useState("");
  const [endsOn, setEndsOn] = useState("");
  const [reason, setReason] = useState("");
  const [file, setFile] = useState<{ fileName: string; fileMime: string; fileBase64: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const studentId = home.role === "parent" ? home.childId : home.childId || "";
  return (
    <div className="flex flex-col gap-4">
      {home.role === "parent" ? (
        <select value={home.childId} onChange={(event) => { rememberChild(event.target.value); onChild(event.target.value); }} className="h-10 w-fit rounded-xl border border-line bg-surface px-3 text-sm">
          {home.children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}
        </select>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {home.periods.map((period) => (
          <button key={period.id} type="button" className="h-8 rounded-full border border-line bg-surface px-3 text-xs font-medium" onClick={() => onRange(period.startsOn, period.endsOn)}>{period.name}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Aanwezig" value={summary.present} className="text-ok" />
        <Stat label="Te laat" value={summary.late} className="text-ihh-orange-ink" />
        <Stat label="Afwezig" value={summary.absent} className="text-danger" />
        <Stat label="Gewettigd" value={summary.excused} className="text-ihh-blue" />
      </div>
      <ul className="flex flex-col gap-2">
        {home.history.length === 0 ? <li className="text-sm text-muted">Geen afwezigheden of telaatkomingen in deze periode.</li> : home.history.map((item, index) => (
          <li key={`${item.date}-${item.period}-${index}`} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm">
            <span>{item.date} · {item.period}e · {item.subject}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone(item.status)}`}>{labels[item.status]}{item.minutesLate ? ` ${item.minutesLate} min` : ""}</span>
          </li>
        ))}
      </ul>
      <form className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
        event.preventDefault();
        const id = home.role === "student" ? studentId : home.childId;
        saveAbsenceNotice({ data: { studentId: id, startsOn, endsOn, reason, ...file } })
          .then(() => { setReason(""); onSent(); })
          .catch((caught) => setError(errorText(caught)));
      }}>
        <h2 className="font-semibold">Afwezigheid melden</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Van" type="date" value={startsOn || from} onChange={(event) => setStartsOn(event.target.value)} required />
          <Input label="Tot" type="date" value={endsOn || to} onChange={(event) => setEndsOn(event.target.value)} required />
        </div>
        <Input label="Reden" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Doktersbezoek" required />
        <input type="file" className="text-sm" onChange={(event) => {
          const picked = event.target.files?.[0];
          if (!picked) return;
          void picked.arrayBuffer().then((buffer) => {
            const bytes = new Uint8Array(buffer);
            let binary = "";
            bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
            setFile({ fileName: picked.name, fileMime: picked.type || "application/octet-stream", fileBase64: btoa(binary) });
          });
        }} />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button type="submit">Melding sturen</Button>
        <p className="text-xs text-muted">Het secretariaat ziet de melding en zet de afwezigheid op gewettigd zodra het attest in orde is.</p>
      </form>
    </div>
  );
}

function Stat({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-3 py-2">
      <p className={`text-2xl font-semibold ${className}`}>{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
