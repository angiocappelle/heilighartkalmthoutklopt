import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { PlatformShell } from "@/features/platform/shell";
import { deleteLessonNote, getLessonNotes, getPlannerFile, getPlannerTodos, getPlannerWeek, importUntis, removeOwnPlan, saveAssessment, saveExtraLesson, saveLesson, saveLessonNote, saveMeeting, saveOwnPlan, saveSubjectColor, searchPlanner } from "@/features/planner/api";
import type { ImportReport, PlanCell, PlanDayItem, PlanFilter, PlanScale, PlanTodo, PlannerWeek, SubjectColor } from "@/features/planner/types";
import { subjectKey, subjectPalette } from "@/features/planner/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SignInGate } from "@/lib/auth/gates";
import { rememberedChild, rememberChild } from "@/features/profile/child";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

function overlay(node: ReactNode) {
  if (typeof document === "undefined") return null;
  return createPortal(node, document.body);
}

function shiftWeek(iso: string, weeks: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + weeks * 7)).toISOString().slice(0, 10);
}

export function PlannerPage() {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="h-64 animate-pulse bg-chip" /> : (
        <SignInGate fallback={<SignedOut />}>
          <Board />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function SignedOut() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Planner</h1>
      <p className="text-sm text-muted">Meld je aan om het rooster, de taken en de toetsen te zien.</p>
      <OutlookSignIn callbackURL="/planner" />
    </section>
  );
}

function Board() {
  const [weekStart, setWeekStart] = useState("");
  const [classId, setClassId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [childId, setChildId] = useState("");
  const [filter, setFilter] = useState<PlanFilter>("all");
  const [week, setWeek] = useState<PlannerWeek | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PlanCell | null>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Awaited<ReturnType<typeof searchPlanner>> | null>(null);
  const [todoTick, setTodoTick] = useState(0);
  const [plan, setPlan] = useState<{ date: string; period: number } | null>(null);

  async function load(next?: { weekStart?: string; classId?: string; teacherId?: string; childId?: string; keep?: string }) {
    const data = await getPlannerWeek({
      data: {
        weekStart: next?.weekStart ?? weekStart,
        classId: next?.classId ?? classId,
        teacherId: next?.teacherId ?? teacherId,
        childId: next?.childId ?? childId,
      },
    });
    setWeek(data);
    setWeekStart(data.weekStart);
    setClassId(data.activeClassId);
    setTeacherId(data.activeTeacherId);
    setChildId(data.activeChildId);
    setSelected(next?.keep ? data.cells.find((cell) => cell.slotId === next.keep) ?? null : null);
  }

  useEffect(() => {
    load({ childId: rememberedChild() }).catch((caught) => setError(errorText(caught)));
    // enkel bij openen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const needle = query.trim();
    if (needle.length < 2 || (week?.role !== "teacher" && week?.role !== "admin")) {
      setHits(null);
      return;
    }
    const timer = window.setTimeout(() => {
      searchPlanner({ data: needle }).then(setHits).catch(() => setHits(null));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query, week?.role]);

  const visible = (week?.cells ?? []).filter((cell) => {
    if (filter === "lessons") return true;
    if (filter === "tasks") return cell.marks.some((mark) => mark.kind === "task");
    if (filter === "tests") return cell.marks.some((mark) => mark.kind === "test");
    return true;
  });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ihh-blue">Planner</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {week?.viewName ? week.viewName : week?.ownsLessons && !classId ? "Mijn lessen" : week?.role === "parent" ? "Agenda van je kind" : "Klassenrooster"}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={() => load({ weekStart: shiftWeek(weekStart, -1) }).catch((caught) => setError(errorText(caught)))}>Vorige</Button>
          <Button type="button" variant="outline" onClick={() => load({ weekStart: shiftWeek(weekStart, 1) }).catch((caught) => setError(errorText(caught)))}>Volgende</Button>
        </div>
      </header>

      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}

      <div className="flex flex-wrap items-center gap-2">
        {(["all", "lessons", "tasks", "tests"] as const).map((item) => (
          <button key={item} type="button" onClick={() => setFilter(item)} className={`h-9 rounded-full px-3 text-sm font-medium ${filter === item ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`}>
            {item === "all" ? "Alles" : item === "lessons" ? "Lessen" : item === "tasks" ? "Taken" : "Toetsen"}
          </button>
        ))}
        {week && week.children.length > 0 && week.role === "parent" ? (
          <select value={childId} onChange={(event) => { rememberChild(event.target.value); setChildId(event.target.value); void load({ childId: event.target.value }); }} className="h-9 rounded-xl border border-line bg-surface px-2 text-sm">
            {week.children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}
          </select>
        ) : null}
        {week && (week.role === "admin" || week.role === "teacher") ? (
          <>
            <select value={classId} onChange={(event) => { const value = event.target.value; setClassId(value); setTeacherId(""); void load({ classId: value, teacherId: "" }); }} className="h-9 rounded-xl border border-line bg-surface px-2 text-sm">
              <option value="">{week.ownsLessons ? "Mijn lessen" : "Kies een klas"}</option>
              {week.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            {teacherId ? (
              <button type="button" className="h-9 rounded-full border border-line bg-surface px-3 text-sm" onClick={() => { setTeacherId(""); void load({ teacherId: "", classId: "" }); }}>
                {week.viewName || "Collega"} · terug
              </button>
            ) : null}
            <div className="relative min-w-48 flex-1">
              <Input label="Zoek leerling, klas of collega" value={query} onChange={(event) => setQuery(event.target.value)} />
              {hits && (hits.students.length + hits.classes.length + hits.teachers.length > 0) ? (
                <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-card">
                  {hits.students.map((item) => (
                    <li key={item.id}><button type="button" className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft" onClick={() => { setQuery(""); setHits(null); void load({ classId: item.classId, teacherId: "" }); }}>{item.name} <span className="text-muted">leerling · {item.className}</span></button></li>
                  ))}
                  {hits.classes.map((item) => (
                    <li key={item.id}><button type="button" className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft" onClick={() => { setQuery(""); setHits(null); void load({ classId: item.id, teacherId: "" }); }}>{item.name} <span className="text-muted">klas</span></button></li>
                  ))}
                  {hits.teachers.map((item) => (
                    <li key={item.id}><button type="button" className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft" onClick={() => { setQuery(""); setHits(null); void load({ teacherId: item.id, classId: "" }); }}>{item.name} <span className="text-muted">leerkracht</span></button></li>
                  ))}
                </ul>
              ) : null}
            </div>
          </>
        ) : null}
      </div>

      {week && week.hours.length > 0 ? (
        <p className="text-sm text-muted">
          Uren per week: {week.hours.map((hour) => `${hour.className} ${hour.subject} ${hour.hours}u`).join(" · ")}
        </p>
      ) : null}

      {!week ? <div className="h-64 animate-pulse rounded-2xl bg-chip" /> : (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-3">
            {week.cells.length === 0 ? (
              <p className="text-sm text-muted">
                {week.role === "admin"
                  ? "Nog geen rooster. Laad een Untis-bestand onderaan, of klik een uur om iets te plannen."
                  : week.role === "member"
                    ? "Dit account hangt nog niet aan een klas, een leerkracht of een kind."
                    : "Voor deze keuze staat er nog geen rooster. Klik een uur om iets te plannen."}
              </p>
            ) : null}
            <WeekGrid
              week={week}
              visible={visible}
              onOpen={setSelected}
              onPlan={(date, period) => setPlan({ date, period })}
            />
            {week.role === "student" || week.role === "teacher" || week.role === "admin" ? (
              <ColorBar
                subjects={[...new Set(week.cells.map((cell) => cell.subject).filter(Boolean))].sort((a, b) => a.localeCompare(b, "nl"))}
                colors={week.colors}
                onPick={(subject, color) => {
                  saveSubjectColor({ data: { subject, color } })
                    .then(() => load())
                    .catch((caught) => setError(errorText(caught)));
                }}
              />
            ) : null}
          </div>
          {week.role !== "member" ? (
            <TodoCard
              role={week.role}
              teachers={week.teachers}
              childId={childId}
              classId={classId}
              tick={todoTick}
              onChanged={() => {
                setTodoTick((value) => value + 1);
                load().catch((caught) => setError(errorText(caught)));
              }}
              onError={setError}
            />
          ) : null}
        </div>
      )}

      {selected && week ? (
        <Editor
          cell={selected}
          staff={week.role === "admin" || week.role === "teacher"}
          date={week.days.find((day) => day.day === selected.day)?.date ?? week.weekStart}
          onClose={() => setSelected(null)}
          onSaved={() => load({ keep: selected.slotId }).catch((caught) => setError(errorText(caught)))}
        />
      ) : null}

      {plan && week ? (
        <PlanDialog
          date={plan.date}
          period={plan.period}
          role={week.role}
          classes={week.classes}
          teachers={week.teachers}
          classId={classId}
          items={week.dayItems.filter((item) => item.date === plan.date && item.period === plan.period)}
          onClose={() => setPlan(null)}
          onSaved={() => {
            setTodoTick((value) => value + 1);
            setPlan(null);
            load().catch((caught) => setError(errorText(caught)));
          }}
          onError={setError}
        />
      ) : null}

      {week?.role === "admin" ? <UntisImport onDone={() => load().catch((caught) => setError(errorText(caught)))} /> : null}

      {week?.feedPath ? (
        <p className="text-sm text-muted">
          Agenda-koppeling (iCal): <span className="break-all text-ink">{week.feedPath}</span>
        </p>
      ) : null}
    </div>
  );
}

function edgeColor(subject: string, colors: SubjectColor[]): string {
  return colors.find((item) => item.subject === subjectKey(subject))?.color ?? "";
}

function WeekGrid({
  week,
  visible,
  onOpen,
  onPlan,
}: {
  week: PlannerWeek;
  visible: PlanCell[];
  onOpen: (cell: PlanCell) => void;
  onPlan: (date: string, period: number) => void;
}) {
  const rows = [0, ...week.periods];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(new Date());
  const [dayIndex, setDayIndex] = useState(() => Math.max(0, week.days.findIndex((day) => day.date === today)));
  useEffect(() => {
    const index = week.days.findIndex((day) => day.date === today);
    if (index >= 0) setDayIndex(index);
  }, [week.weekStart, today, week.days]);
  const chosen = week.days[Math.min(dayIndex, Math.max(week.days.length - 1, 0))];
  return (
    <>
      {chosen ? (
        <div className="lg:hidden">
          <div className="mb-2 grid grid-cols-5 gap-1">
            {week.days.map((day, index) => (
              <button key={day.date} type="button" onClick={() => setDayIndex(index)} className={`flex h-14 flex-col items-center justify-center rounded-xl text-sm ${index === dayIndex ? "bg-ihh-blue font-semibold text-on-primary" : "border border-line bg-surface"}`}>
                <span className="text-[11px] uppercase">{day.label.slice(0, 2)}</span>
                <span>{Number(day.date.slice(8))}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            {rows.map((period) => {
              const pause = period === 3 || period === 5;
              return (
                <div key={period}>
                  {pause ? <p className="px-1 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">{period === 3 ? "Na de speeltijd" : "Na de middag"}</p> : null}
                  <PhoneSlot week={week} day={chosen} period={period} visible={visible} onOpen={onOpen} onPlan={onPlan} />
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-surface lg:block">
        <table className="w-full min-w-[46rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs text-muted">
              <th className="w-12 px-1.5 py-1 font-medium">Uur</th>
              {week.days.map((day) => <th key={day.date} className="px-1.5 py-1 font-medium">{day.label} {day.date.slice(8)}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((period) => {
              const pause = period === 3 || period === 5;
              return (
                <tr key={period} className={`align-top ${pause ? "border-t-2 border-ihh-blue/30" : "border-t border-line"}`}>
                  <td className="px-1.5 py-1 text-xs text-muted">{period === 0 ? "Dag" : period}</td>
                  {week.days.map((day) => (
                    <td key={day.date} className="px-0.5 py-0.5">
                      <Slot week={week} day={day} period={period} visible={visible} onOpen={onOpen} onPlan={onPlan} compact />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function PhoneSlot({
  week,
  day,
  period,
  visible,
  onOpen,
  onPlan,
}: {
  week: PlannerWeek;
  day: { day: number; date: string; label: string };
  period: number;
  visible: PlanCell[];
  onOpen: (cell: PlanCell) => void;
  onPlan: (date: string, period: number) => void;
}) {
  const cell = period === 0 ? undefined : visible.find((item) => item.day === day.day && item.period === period);
  const hidden = period > 0 && week.cells.some((item) => item.day === day.day && item.period === period) && !cell;
  const chips = week.dayItems.filter((item) => item.date === day.date && item.period === period);
  if ((!cell || hidden) && chips.length === 0 && !week.canPlan) return null;
  return (
    <div className="flex gap-2">
      <span className="w-8 shrink-0 pt-3 text-xs font-semibold text-muted">{period === 0 ? "Dag" : period}</span>
      <div className="min-w-0 flex-1">
        <Slot week={week} day={day} period={period} visible={visible} onOpen={onOpen} onPlan={onPlan} compact={false} />
      </div>
    </div>
  );
}

function Slot({
  week,
  day,
  period,
  visible,
  onOpen,
  onPlan,
  compact,
}: {
  week: PlannerWeek;
  day: { day: number; date: string; label: string };
  period: number;
  visible: PlanCell[];
  onOpen: (cell: PlanCell) => void;
  onPlan: (date: string, period: number) => void;
  compact: boolean;
}) {
  const cell = period === 0 ? undefined : visible.find((item) => item.day === day.day && item.period === period);
  const hidden = period > 0 && week.cells.some((item) => item.day === day.day && item.period === period) && !cell;
  const chips = week.dayItems.filter((item) => item.date === day.date && item.period === period);
  const color = cell ? edgeColor(cell.subject, week.colors) : "";
  return (
    <div className="flex flex-col gap-1">
      {cell && !hidden ? (
        <button type="button" onClick={() => onOpen(cell)} style={color ? { borderLeftColor: color } : undefined} className={`flex w-full flex-col gap-0.5 rounded-xl border border-line border-l-4 ${color ? "" : "border-l-ihh-blue"} bg-page text-left hover:bg-ihh-blue-soft ${compact ? "px-1.5 py-1" : "px-3 py-2.5"}`}>
          <span className={`font-semibold leading-tight ${compact ? "text-sm" : "text-base"}`}>{cell.subject}</span>
          <span className="text-xs leading-tight text-muted">{cell.className}{cell.room ? ` · ${cell.room}` : ""}{cell.teacher ? ` · ${cell.teacher}` : ""}</span>
          {cell.topic ? <span className="text-xs leading-tight">{cell.topic}</span> : null}
          {cell.marks.map((mark) => (
            <span key={mark.id} className={`block rounded px-1.5 py-0.5 text-xs font-semibold leading-tight ${markBar(mark)}`}>{markLabel(mark.scale, mark.kind)} · {mark.title}</span>
          ))}
        </button>
      ) : null}
      {chips.map((item) => <DayChip key={item.id} item={item} />)}
      {week.canPlan ? (
        <button type="button" aria-label={period === 0 ? `Iets inplannen op ${day.label}, hele dag` : `Iets inplannen op ${day.label} uur ${period}`} onClick={() => onPlan(day.date, period)} className={`rounded-xl text-left text-muted hover:bg-ihh-blue-soft ${cell ? "px-2 py-1 text-xs" : compact ? "flex min-h-7 items-center justify-center border border-dashed border-line px-1 text-[11px]" : "flex h-11 items-center justify-center border border-dashed border-line text-sm"}`}>
          {cell || compact ? "+" : `Uur ${period === 0 ? "hele dag" : period} · iets plannen`}
        </button>
      ) : !cell && chips.length === 0 && compact ? <span className="block h-6" /> : null}
    </div>
  );
}

function DayChip({ item }: { item: PlanDayItem }) {
  const tone = item.tone === "meeting"
    ? "bg-ihh-blue text-on-primary"
    : item.tone === "extra"
      ? "bg-ihh-blue-soft text-ihh-blue"
      : item.tone === "remind"
        ? "bg-ihh-orange-soft text-ihh-orange-ink"
        : "bg-chip text-ink";
  const label = item.tone === "meeting" ? "Vergadering" : item.tone === "extra" ? "Extra les" : item.tone === "remind" ? "Niet vergeten" : "To do";
  return (
    <span className={`block rounded-lg px-2 py-1 text-xs ${tone}`}>
      <span className="font-semibold">{label}</span> {item.title}
      {item.detail ? <span className="mt-0.5 block opacity-80">{item.detail}</span> : null}
    </span>
  );
}

function ColorBar({
  subjects,
  colors,
  onPick,
}: {
  subjects: string[];
  colors: SubjectColor[];
  onPick: (subject: string, color: string) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  if (subjects.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted">Vakkleuren, alleen voor jou</span>
      {subjects.map((subject) => {
        const color = edgeColor(subject, colors) || "#327E9E";
        return (
          <span key={subject} className="relative">
            <button type="button" onClick={() => setOpen((current) => current === subject ? null : subject)} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-xs font-medium">
              <span className="size-2.5 rounded-full" style={{ background: color }} />
              {subject}
            </button>
            {open === subject ? (
              <span className="absolute left-0 z-20 mt-1 flex items-center gap-1 rounded-xl border border-line bg-surface p-2 shadow-card">
                {subjectPalette.map((swatch) => (
                  <button key={swatch} type="button" aria-label={`Kleur ${swatch}`} className="size-6 rounded-full border border-line" style={{ background: swatch }} onClick={() => { onPick(subject, swatch); setOpen(null); }} />
                ))}
                <button type="button" className="px-1 text-xs font-medium text-muted" onClick={() => { onPick(subject, ""); setOpen(null); }}>Geen</button>
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

function PlanDialog({
  date,
  period,
  role,
  classes,
  teachers,
  classId,
  items,
  onClose,
  onSaved,
  onError,
}: {
  date: string;
  period: number;
  role: PlannerWeek["role"];
  classes: { id: string; name: string }[];
  teachers: { id: string; name: string }[];
  classId: string;
  items: PlanDayItem[];
  onClose: () => void;
  onSaved: () => void;
  onError: (value: string) => void;
}) {
  const canStaff = role === "teacher" || role === "admin";
  const [mode, setMode] = useState<"todo" | "lesson" | "meeting">(canStaff && period > 0 ? "lesson" : "todo");
  const [title, setTitle] = useState("");
  const [remind, setRemind] = useState(false);
  const [lessonClass, setLessonClass] = useState(classId);
  const [topic, setTopic] = useState("");
  const [homework, setHomework] = useState("");
  const [meetTime, setMeetTime] = useState(timeForPeriod(period));
  const [meetTitle, setMeetTitle] = useState("");
  const [meetNote, setMeetNote] = useState("");
  const [meetIds, setMeetIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const modes = [
    { id: "todo" as const, label: "To do" },
    ...(canStaff ? [{ id: "lesson" as const, label: "Extra les" }, { id: "meeting" as const, label: "Vergadering" }] : []),
  ];

  function run(action: Promise<unknown>) {
    setBusy(true);
    setLocalError(null);
    action.then(onSaved).catch((caught) => {
      const message = errorText(caught);
      setLocalError(message);
      onError(message);
    }).finally(() => setBusy(false));
  }

  return overlay(
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/30 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Inplannen">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface p-4 shadow-soft">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{date}{period > 0 ? ` · uur ${period}` : " · hele dag"}</p>
            <h2 className="text-lg font-semibold">Iets inplannen</h2>
          </div>
          <button type="button" className="text-sm font-medium text-ihh-blue" onClick={onClose}>Sluiten</button>
        </div>
        {localError ? <p className="mt-2 text-sm text-ihh-orange">{localError}</p> : null}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {modes.map((item) => (
            <button key={item.id} type="button" onClick={() => setMode(item.id)} className={`h-8 rounded-full px-3 text-xs font-medium ${mode === item.id ? "bg-ihh-blue text-on-primary" : "border border-line bg-page"}`}>{item.label}</button>
          ))}
        </div>
        {items.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-1">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 text-sm">
                <span>{item.title}</span>
                {item.mine ? <button type="button" className="text-xs font-semibold text-danger" onClick={() => run(removeOwnPlan({ data: item.id }))}>Weg</button> : null}
              </li>
            ))}
          </ul>
        ) : null}
        {mode === "todo" ? (
          <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => {
            event.preventDefault();
            run(saveOwnPlan({ data: { date, title, remind, period } }));
          }}>
            <Input label={remind ? "Niet vergeten" : "To do"} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Boek meebrengen" required />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={remind} onChange={(event) => setRemind(event.target.checked)} /> Niet vergeten</label>
            <Button type="submit" loading={busy}>In de agenda zetten</Button>
          </form>
        ) : null}
        {mode === "lesson" && canStaff ? (
          <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => {
            event.preventDefault();
            run(saveExtraLesson({ data: { date, period: Math.max(period, 1), classId: lessonClass, topic, homework } }));
          }}>
            <label className="flex flex-col gap-1.5 text-sm font-medium">Klas
              <select value={lessonClass} onChange={(event) => setLessonClass(event.target.value)} required className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
                <option value="">Kies een klas</option>
                {classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <Input label="Lesonderwerp" value={topic} onChange={(event) => setTopic(event.target.value)} required />
            {period < 1 ? <p className="text-xs text-muted">Een les hangt aan een uur. Deze komt op uur 1.</p> : null}
            <label className="flex flex-col gap-1.5 text-sm font-medium">Huistaak of notitie
              <textarea value={homework} onChange={(event) => setHomework(event.target.value)} className="min-h-16 rounded-xl border border-line bg-surface px-3 py-2 font-normal" />
            </label>
            <Button type="submit" loading={busy}>Extra les inplannen</Button>
          </form>
        ) : null}
        {mode === "meeting" && canStaff ? (
          <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => {
            event.preventDefault();
            run(saveMeeting({ data: { date, time: meetTime, title: meetTitle, note: meetNote, teacherIds: meetIds, period } }));
          }}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Uur" type="time" value={meetTime} onChange={(event) => setMeetTime(event.target.value)} required />
              <Input label="Onderwerp" value={meetTitle} onChange={(event) => setMeetTitle(event.target.value)} required />
            </div>
            <Input label="Korte notitie" value={meetNote} onChange={(event) => setMeetNote(event.target.value)} />
            <ColleagueField teachers={teachers} picked={meetIds} onChange={setMeetIds} />
            <Button type="submit" loading={busy}>Vergadering plannen</Button>
          </form>
        ) : null}
      </div>
    </div>
  );
}

function timeForPeriod(period: number): string {
  if (period < 1) return "12:30";
  const hour = Math.min(18, 7 + period);
  return `${String(hour).padStart(2, "0")}:30`;
}

function ColleagueField({
  teachers,
  picked,
  onChange,
}: {
  teachers: { id: string; name: string }[];
  picked: string[];
  onChange: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const hits = needle.length < 1
    ? []
    : teachers.filter((teacher) => !picked.includes(teacher.id) && teacher.name.toLowerCase().includes(needle)).slice(0, 8);
  const names = new Map(teachers.map((teacher) => [teacher.id, teacher.name]));
  return (
    <div className="flex flex-col gap-2">
      {picked.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {picked.map((id) => (
            <button key={id} type="button" className="rounded-full bg-ihh-blue-soft px-2 py-1 text-xs font-medium text-ihh-blue" onClick={() => onChange(picked.filter((item) => item !== id))}>
              {names.get(id) ?? "Collega"} · weg
            </button>
          ))}
        </div>
      ) : null}
      <Input label="Zoek een collega" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Typ een naam" />
      {hits.length > 0 ? (
        <ul className="max-h-48 overflow-y-auto rounded-xl border border-line bg-page p-1">
          {hits.map((teacher) => (
            <li key={teacher.id}>
              <button type="button" className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft" onClick={() => { onChange([...picked, teacher.id]); setQuery(""); }}>
                {teacher.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {needle.length >= 1 && hits.length === 0 ? <p className="text-xs text-muted">Geen collega met die naam.</p> : <p className="text-xs text-muted">Typ om een collega te zoeken. Je hoeft niet door de hele lijst.</p>}
    </div>
  );
}

function UntisImport({ onDone }: { onDone: () => void }) {
  const [report, setReport] = useState<ImportReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Untis-rooster</h2>
      <p className="mt-1 text-sm text-muted">Laad GPU001.TXT (dag 1 = maandag), een CSV met koppen klas, leerkracht, vak, lokaal, dag en lesuur, of XML met lesson-regels. De leerkrachtencode, bijvoorbeeld ACC, moet bij de leerkracht staan. Opnieuw laden houdt de lesonderwerpen en taken bij de uren die blijven.</p>
      <label className="mt-3 inline-flex h-10 cursor-pointer items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary">
        Bestand kiezen
        <input
          type="file"
          accept=".txt,.csv,.xml,text/plain"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            setBusy(true);
            setError(null);
            file.text()
              .then((text) => importUntis({ data: text }))
              .then((next) => { setReport(next); onDone(); })
              .catch((caught) => setError(errorText(caught)))
              .finally(() => setBusy(false));
          }}
        />
      </label>
      {busy ? <p className="mt-2 text-sm text-muted">Bezig met controleren…</p> : null}
      {error ? <p className="mt-2 text-sm text-ihh-orange">{error}</p> : null}
      {report ? (
        <div className="mt-3 text-sm">
          <p>{report.imported} lesuren in {report.classes} klassen. {report.kept} uren hielden hun lesonderwerp en taken.</p>
          {report.unmatchedClasses.length > 0 ? <p className="text-ihh-orange">Klassen niet gevonden: {report.unmatchedClasses.join(", ")}</p> : null}
          {report.unmatchedTeachers.length > 0 ? <p className="text-ihh-orange">Leerkrachtencode niet gekoppeld: {report.unmatchedTeachers.join(", ")}. Zet die code bij de leerkracht.</p> : null}
          {report.conflicts.slice(0, 8).map((line) => <p key={line} className="text-ihh-orange">{line}</p>)}
        </div>
      ) : null}
    </section>
  );
}

const sorts: { id: string; kind: "task" | "test"; scale: PlanScale; label: string }[] = [
  { id: "task", kind: "task", scale: "", label: "Taak" },
  { id: "small", kind: "test", scale: "small", label: "Kleine toets" },
  { id: "large", kind: "test", scale: "large", label: "Grote toets" },
  { id: "exam", kind: "test", scale: "exam", label: "Examen" },
  { id: "material", kind: "task", scale: "material", label: "Niet vergeten" },
];

function markLabel(scale: PlanScale, kind: "task" | "test"): string {
  return sorts.find((item) => item.scale === scale && item.kind === kind)?.label ?? (kind === "test" ? "Toets" : "Taak");
}

function markTone(scale: PlanScale, kind: "task" | "test"): string {
  if (scale === "exam") return "bg-danger-soft text-danger";
  if (scale === "large") return "bg-ihh-orange text-white";
  if (scale === "small" || kind === "test") return "bg-ihh-orange-soft text-ihh-orange-ink";
  if (scale === "material") return "bg-chip text-ink";
  return "bg-ihh-blue-soft text-ihh-blue";
}

function markBar(mark: { kind: "task" | "test"; scale: PlanScale }): string {
  if (mark.kind === "task" && mark.scale !== "material") return "bg-ihh-orange text-white";
  if (mark.scale === "large" || mark.scale === "exam") return "bg-danger text-white";
  if (mark.kind === "test") return "bg-ihh-blue text-on-primary";
  return "bg-chip text-ink";
}

function Editor({ cell, staff, date, onClose, onSaved }: { cell: PlanCell; staff: boolean; date: string; onClose: () => void; onSaved: () => void }) {
  const [topic, setTopic] = useState(cell.topic);
  const [homework, setHomework] = useState(cell.homework);
  const [linkUrl, setLinkUrl] = useState(cell.linkUrl);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [sort, setSort] = useState(sorts[0].id);
  const [file, setFile] = useState<{ fileName: string; fileMime: string; fileBase64: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const chosen = sorts.find((item) => item.id === sort) ?? sorts[0];

  async function readFile(list: FileList | null) {
    const picked = list?.[0];
    if (!picked) return;
    const dataUrl = await picked.arrayBuffer();
    const bytes = new Uint8Array(dataUrl);
    let binary = "";
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    setFile({ fileName: picked.name, fileMime: picked.type || "application/octet-stream", fileBase64: btoa(binary) });
  }

  const courseId = cell.subjectId ? `${cell.classId}~${cell.subjectId}` : "";
  const jump = "inline-flex h-11 items-center rounded-full border border-line bg-page px-3 text-sm font-semibold text-ihh-blue";

  return overlay(
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/30 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Lesuur">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-soft">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{date} · uur {cell.period}{cell.room ? ` · ${cell.room}` : ""}</p>
            <h2 className="text-lg font-semibold">{cell.subject} · {cell.className}</h2>
            {cell.teacher ? <p className="text-sm text-muted">{cell.teacher}</p> : null}
          </div>
          <button type="button" className="text-sm font-medium text-ihh-blue" onClick={onClose}>Sluiten</button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {courseId ? <Link to="/vak/$courseId" params={{ courseId }} className={jump}>Naar het vak</Link> : null}
          {staff && cell.subjectId ? <Link to="/punten" search={{ klas: cell.classId, vak: cell.subjectId }} className={jump}>Puntenboek</Link> : null}
          {staff ? <Link to="/afwezigheden" search={{ slot: cell.slotId, date }} className={jump}>Aanwezigheden van dit uur</Link> : null}
        </div>
        {error ? <p className="mt-2 text-sm text-ihh-orange">{error}</p> : null}
        {!cell.canEdit ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <section>
              <h3 className="font-semibold">Les</h3>
              {cell.topic ? <p className="mt-2 text-sm">{cell.topic}</p> : <p className="mt-2 text-sm text-muted">Nog geen lesonderwerp.</p>}
              {cell.homework ? <p className="mt-2 whitespace-pre-wrap text-sm">{cell.homework}</p> : null}
            </section>
            <section>
              <h3 className="font-semibold">Taken en toetsen</h3>
              {cell.marks.length === 0 ? <p className="mt-2 text-sm text-muted">Niets aangekondigd.</p> : cell.marks.map((mark) => (
                <p key={mark.id} className="mt-2 text-sm"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${markTone(mark.scale, mark.kind)}`}>{markLabel(mark.scale, mark.kind)}</span> {mark.title}</p>
              ))}
            </section>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <form className="flex flex-col gap-3 rounded-2xl bg-page p-3" onSubmit={(event) => {
              event.preventDefault();
              setBusy(true);
              saveLesson({ data: { slotId: cell.slotId, occursOn: date, topic, homework, linkUrl, ...file } })
                .then(onSaved)
                .catch((caught) => setError(errorText(caught)))
                .finally(() => setBusy(false));
            }}>
              <h3 className="font-semibold">Deze les</h3>
              <Input label="Lesonderwerp" value={topic} onChange={(event) => setTopic(event.target.value)} />
              <label className="flex flex-col gap-1.5 text-sm font-medium">Leerstof of huistaak
                <textarea value={homework} onChange={(event) => setHomework(event.target.value)} className="min-h-24 rounded-xl border border-line bg-surface px-3 py-2 font-normal" />
              </label>
              <Input label="Link" value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="https://" />
              <input type="file" onChange={(event) => void readFile(event.target.files)} className="text-sm" />
              <Button type="submit" loading={busy}>Les bewaren</Button>
            </form>
            <form className="flex flex-col gap-3 rounded-2xl bg-page p-3" onSubmit={(event) => {
              event.preventDefault();
              setBusy(true);
              saveAssessment({ data: { slotId: cell.slotId, occursOn: date, kind: chosen.kind, scale: chosen.scale, title, body: note, linkUrl, ...file } })
                .then(() => { setTitle(""); setNote(""); onSaved(); })
                .catch((caught) => setError(errorText(caught)))
                .finally(() => setBusy(false));
            }}>
              <h3 className="font-semibold">Taak of toets</h3>
              <div className="flex flex-wrap gap-1.5">
                {sorts.map((item) => (
                  <button key={item.id} type="button" onClick={() => setSort(item.id)} className={`h-8 rounded-full px-3 text-xs font-medium ${sort === item.id ? markTone(item.scale, item.kind) : "border border-line bg-surface"}`}>{item.label}</button>
                ))}
              </div>
              <Input label="Naam" value={title} onChange={(event) => setTitle(event.target.value)} required />
              <label className="flex flex-col gap-1.5 text-sm font-medium">Korte uitleg
                <textarea value={note} onChange={(event) => setNote(event.target.value)} className="min-h-16 rounded-xl border border-line bg-surface px-3 py-2 font-normal" />
              </label>
              <Button type="submit" variant="secondary" loading={busy}>In de agenda zetten</Button>
              {cell.marks.length > 0 ? (
                <ul className="flex flex-col gap-1 text-sm">
                  {cell.marks.map((mark) => <li key={mark.id}><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${markTone(mark.scale, mark.kind)}`}>{markLabel(mark.scale, mark.kind)}</span> {mark.title}</li>)}
                </ul>
              ) : null}
            </form>
          </div>
        )}
        <LessonNotes slotId={cell.slotId} date={date} />
        <FileLinks cell={cell} />
      </div>
    </div>
  );
}

function LessonNotes({ slotId, date }: { slotId: string; date: string }) {
  const [desk, setDesk] = useState<{ canWrite: boolean; students: { id: string; name: string }[]; notes: { id: string; name: string; body: string }[] } | null>(null);
  const [studentId, setStudentId] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);

  function load() {
    getLessonNotes({ data: { slotId, occursOn: date } }).then((next) => {
      setDesk(next);
      setStudentId((current) => current || next.students[0]?.id || "");
    }).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { load(); }, [slotId, date]);

  if (!desk) return error ? <p className="mt-3 text-sm text-ihh-orange">{error}</p> : null;
  if (!desk.canWrite && desk.notes.length === 0) return null;
  return (
    <section className="mt-4 rounded-2xl bg-page p-3">
      <h3 className="font-semibold">Opmerking bij dit uur</h3>
      <p className="mt-1 text-sm text-muted">Eén regel voor deze leerling. De leerling en de ouder zien ze. Dit is geen zorgfiche.</p>
      {error ? <p className="mt-2 text-sm text-ihh-orange">{error}</p> : null}
      {desk.notes.length === 0 ? <p className="mt-2 text-sm text-muted">Nog geen opmerking.</p> : (
        <ul className="mt-2 flex flex-col gap-1">
          {desk.notes.map((note) => (
            <li key={note.id} className="flex items-start justify-between gap-2 text-sm">
              <span><span className="font-medium">{note.name}.</span> {note.body}</span>
              {desk.canWrite ? <button type="button" className="shrink-0 text-xs font-medium text-ihh-blue" onClick={() => deleteLessonNote({ data: note.id }).then(load).catch((caught) => setError(errorText(caught)))}>Weg</button> : null}
            </li>
          ))}
        </ul>
      )}
      {desk.canWrite ? (
        <form className="mt-3 flex flex-col gap-2 sm:flex-row" onSubmit={(event) => {
          event.preventDefault();
          saveLessonNote({ data: { slotId, occursOn: date, studentId, body } })
            .then(() => { setBody(""); load(); })
            .catch((caught) => setError(errorText(caught)));
        }}>
          <select value={studentId} onChange={(event) => setStudentId(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-2 text-sm">
            {desk.students.map((pupil) => <option key={pupil.id} value={pupil.id}>{pupil.name}</option>)}
          </select>
          <input value={body} onChange={(event) => setBody(event.target.value)} placeholder="Boek vergeten" maxLength={160} className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-sm" />
          <Button type="submit">Zetten</Button>
        </form>
      ) : null}
    </section>
  );
}

function FileLinks({ cell }: { cell: PlanCell }) {
  const ids = [
    cell.lessonId ? { id: cell.lessonId, name: cell.fileName } : null,
    ...cell.marks.map((mark) => ({ id: mark.id, name: mark.fileName })),
  ].filter((item): item is { id: string; name: string | null } => Boolean(item?.name));
  if (ids.length === 0) return null;
  return (
    <div className="mt-3 flex flex-col gap-1">
      {ids.map((item) => (
        <button key={item.id} type="button" className="text-left text-sm font-medium text-ihh-blue" onClick={() => {
          void getPlannerFile({ data: item.id }).then((file) => {
            const binary = atob(file.content);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
            const url = URL.createObjectURL(new Blob([bytes], { type: file.mime }));
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = file.name;
            anchor.click();
            URL.revokeObjectURL(url);
          });
        }}>{item.name}</button>
      ))}
    </div>
  );
}

const todoTone: Record<PlanTodo["tone"], string> = {
  test: "bg-danger-soft text-danger",
  task: "bg-ihh-blue-soft text-ihh-blue",
  remind: "bg-ihh-orange-soft text-ihh-orange-ink",
  personal: "bg-chip text-ink",
  meeting: "bg-ihh-blue text-on-primary",
};

const todoLabel: Record<PlanTodo["tone"], string> = {
  test: "Toets",
  task: "Taak",
  remind: "Niet vergeten",
  personal: "To do",
  meeting: "Vergadering",
};

function formatTodoDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("nl-BE", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

function TodoCard({
  role,
  teachers,
  childId,
  classId,
  tick,
  onChanged,
  onError,
}: {
  role: PlannerWeek["role"];
  teachers: { id: string; name: string }[];
  childId: string;
  classId: string;
  tick: number;
  onChanged: () => void;
  onError: (value: string) => void;
}) {
  const [items, setItems] = useState<PlanTodo[]>([]);
  const [date, setDate] = useState("");
  const [title, setTitle] = useState("");
  const [remind, setRemind] = useState(false);
  const [meetDate, setMeetDate] = useState("");
  const [meetTime, setMeetTime] = useState("12:30");
  const [meetTitle, setMeetTitle] = useState("");
  const [meetNote, setMeetNote] = useState("");
  const [meetIds, setMeetIds] = useState<string[]>([]);
  const canWrite = role === "student" || role === "teacher" || role === "admin";
  const canMeet = role === "teacher" || role === "admin";

  useEffect(() => {
    getPlannerTodos({ data: { childId, classId } }).then(setItems).catch((caught) => onError(errorText(caught)));
  }, [childId, classId, tick]);

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Nog te doen en vergaderingen</h2>
      <p className="mt-1 text-sm text-muted">Toetsen, taken, to do's en vergaderingen. Wat je plant komt ook in de agenda.</p>
      {items.length === 0 ? <p className="mt-3 text-sm text-muted">Niets open tot de komende weken.</p> : (
        <ul className="mt-3 flex max-h-72 flex-col gap-2 overflow-y-auto">
          {items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-2 rounded-xl bg-page px-3 py-2">
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${todoTone[item.tone]}`}>{todoLabel[item.tone]}</span>
                  <span className="text-xs text-muted">{formatTodoDate(item.date)}</span>
                </span>
                <span className="mt-1 block text-sm font-medium">{item.title}</span>
                {item.detail ? <span className="block text-xs text-muted">{item.detail}</span> : null}
              </span>
              {item.mine ? (
                <button type="button" className="shrink-0 text-xs font-semibold text-danger" onClick={() => removeOwnPlan({ data: item.id }).then(onChanged).catch((caught) => onError(errorText(caught)))}>Weg</button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {canWrite ? (
        <form className="mt-4 grid gap-3 border-t border-line pt-3 sm:grid-cols-[10rem_1fr_auto]" onSubmit={(event) => {
          event.preventDefault();
          saveOwnPlan({ data: { date, title, remind } }).then(() => { setTitle(""); setRemind(false); onChanged(); }).catch((caught) => onError(errorText(caught)));
        }}>
          <Input label="Datum" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
          <Input label={remind ? "Niet vergeten" : "To do"} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Boek meebrengen" required />
          <div className="flex items-end gap-2 pb-0.5">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={remind} onChange={(event) => setRemind(event.target.checked)} /> Niet vergeten</label>
            <Button type="submit">Zetten</Button>
          </div>
        </form>
      ) : null}
      {canMeet ? (
        <form className="mt-4 flex flex-col gap-3 border-t border-line pt-3" onSubmit={(event) => {
          event.preventDefault();
          saveMeeting({ data: { date: meetDate, time: meetTime, title: meetTitle, note: meetNote, teacherIds: meetIds } })
            .then(() => { setMeetTitle(""); setMeetNote(""); setMeetIds([]); onChanged(); })
            .catch((caught) => onError(errorText(caught)));
        }}>
          <h3 className="text-sm font-semibold">Vergadering met collega's</h3>
          <p className="text-xs text-muted">Die verschijnt in jouw agenda en bij de collega's die je kiest.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input label="Datum" type="date" value={meetDate} onChange={(event) => setMeetDate(event.target.value)} required />
            <Input label="Uur" type="time" value={meetTime} onChange={(event) => setMeetTime(event.target.value)} required />
            <Input label="Onderwerp" value={meetTitle} onChange={(event) => setMeetTitle(event.target.value)} required />
          </div>
          <Input label="Korte notitie" value={meetNote} onChange={(event) => setMeetNote(event.target.value)} />
          <ColleagueField teachers={teachers} picked={meetIds} onChange={setMeetIds} />
          <Button type="submit" variant="outline">Vergadering plannen</Button>
        </form>
      ) : null}
    </section>
  );
}
