import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { PlatformShell } from "@/features/platform/shell";
import {
  deleteLessonNote,
  getLessonNotes,
  getOwnPlan,
  getPlannerFile,
  getPlannerWeek,
  importUntis,
  removeOwnPlan,
  saveAssessment,
  updateAssessment,
  deleteAssessment,
  saveExtraLesson,
  saveLesson,
  saveLessonNote,
  saveMeeting,
  saveOwnPlan,
  savePupilPlan,
  saveSubjectColor,
  searchPlanner,
  searchPlannerPupils,
  updateOwnPlan,
} from "@/features/planner/api";
import type {
  ImportReport,
  OwnPlan,
  PlanCell,
  PlanDayItem,
  PlanFilter,
  PlanMark,
  PlanScale,
  PlannerWeek,
  SubjectColor,
} from "@/features/planner/types";
import { subjectKey, subjectPalette } from "@/features/planner/types";
import { RosterBoard } from "@/features/planner/roster-board";
import { bells, pauseBefore } from "@/features/planner/bells";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SignInGate } from "@/lib/auth/gates";
import { rememberedChild, rememberChild } from "@/features/profile/child";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { CopyDialog, GoalPicker, LessonPack } from "@/features/lessons/panel";
import { HeadingMark } from "@/components/ui/heading";
import { LookSwitch, useLook } from "@/features/platform/look";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  FolderOpen,
  GraduationCap,
  LayoutGrid,
  MessageSquare,
  Paperclip,
  Pencil,
  Target,
  X,
} from "lucide-react";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n"))
    return error.message;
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
      {isPending ? (
        <div className="h-64 animate-pulse bg-chip" />
      ) : (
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
      <HeadingMark icon={CalendarDays}>Planner</HeadingMark>
      <p className="text-sm text-muted">
        Meld je aan om het rooster, de taken en de toetsen te zien.
      </p>
      <OutlookSignIn callbackURL="/planner" />
    </section>
  );
}

type PlanChoice = "todo" | "remind" | "lesson" | "meeting" | "pupils";

function Board() {
  const [weekStart, setWeekStart] = useState("");
  const [classId, setClassId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [childId, setChildId] = useState("");
  const [filter, setFilter] = useState<PlanFilter>("all");
  const [sheet, setSheet] = useState<"agenda" | "klas" | "lokaal">("agenda");
  const [week, setWeek] = useState<PlannerWeek | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PlanCell | null>(null);
  const [query, setQuery] = useState("");
  const [look, setLook] = useLook();
  const [hits, setHits] = useState<Awaited<ReturnType<typeof searchPlanner>> | null>(null);
  const [plan, setPlan] = useState<{ date: string; period: number; mode: PlanChoice } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [spot, setSpot] = useState<{ date: string; period: number; x: number; y: number } | null>(
    null,
  );

  function paint(slotId: string, map: (cell: PlanCell) => PlanCell) {
    setWeek((current) =>
      current
        ? {
            ...current,
            cells: current.cells.map((cell) => (cell.slotId === slotId ? map(cell) : cell)),
          }
        : current,
    );
    setSelected((current) => (current?.slotId === slotId ? map(current) : current));
  }

  async function load(next?: {
    weekStart?: string;
    classId?: string;
    teacherId?: string;
    childId?: string;
    keep?: string;
  }) {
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
    setSelected(next?.keep ? (data.cells.find((cell) => cell.slotId === next.keep) ?? null) : null);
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
      searchPlanner({ data: needle })
        .then(setHits)
        .catch(() => setHits(null));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query, week?.role]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-4">
      <section className={`flex flex-col gap-3 ${look === "nieuw" ? "" : "rounded-2xl border border-line bg-surface p-3 shadow-card sm:p-4"}`}>
        <div className={`flex flex-wrap items-start justify-between gap-3 ${look === "nieuw" ? "order-2" : ""}`}>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-ihh-blue uppercase">Agenda</p>
            <HeadingMark icon={CalendarDays} className="text-xl sm:text-2xl">
              <span className="truncate">
              {week?.viewName
                ? week.viewName
                : week?.ownsLessons && !classId
                  ? "Mijn lessen"
                  : week?.role === "parent"
                    ? "Agenda van je kind"
                    : "Klassenrooster"}
              </span>
            </HeadingMark>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {week && week.children.length > 0 && week.role === "parent" ? (
              <select
                aria-label="Kind"
                value={childId}
                onChange={(event) => {
                  rememberChild(event.target.value);
                  setChildId(event.target.value);
                  void load({ childId: event.target.value });
                }}
                className="h-10 max-w-full rounded-xl border border-line bg-page px-3 text-sm"
              >
                {week.children.map((child) => (
                  <option key={child.id} value={child.id}>
                    {child.name}
                  </option>
                ))}
              </select>
            ) : null}
            {week && (week.role === "admin" || week.role === "teacher") ? (
              <select
                aria-label="Klas"
                value={classId}
                onChange={(event) => {
                  const value = event.target.value;
                  setClassId(value);
                  setTeacherId("");
                  void load({ classId: value, teacherId: "" });
                }}
                className="h-10 max-w-[16rem] rounded-xl border border-line bg-page px-3 text-sm"
              >
                <option value="">{week.ownsLessons ? "Mijn lessen" : "Kies een klas"}</option>
                {week.classes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            ) : null}
            {teacherId ? (
              <button
                type="button"
                className="h-10 rounded-full bg-ihh-blue-soft px-3 text-sm font-semibold text-ihh-blue"
                onClick={() => {
                  setTeacherId("");
                  void load({ teacherId: "", classId: "" });
                }}
              >
                {week?.viewName || "Collega"} · terug
              </button>
            ) : null}
          </div>
        </div>
        <div className={`flex flex-wrap items-center justify-between gap-2 ${look === "nieuw" ? "order-1" : "mt-3"}`}>
          <div className={`flex items-center gap-1 ${look === "nieuw" ? "" : "rounded-xl border border-line bg-page p-1"}`}>
            <button
              type="button"
              aria-label="Vorige week"
              className="flex size-10 items-center justify-center rounded-lg text-lg font-semibold hover:bg-surface"
              onClick={() =>
                load({ weekStart: shiftWeek(weekStart, -1) }).catch((caught) =>
                  setError(errorText(caught)),
                )
              }
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <p className={`px-2 text-center font-semibold ${look === "nieuw" ? "min-w-[11rem] text-base" : "min-w-[9.5rem] text-sm"}`}>
              {weekStart ? `${nlShort(weekStart)} – ${nlShort(addIso(weekStart, 4))}` : "Deze week"}
            </p>
            <button
              type="button"
              aria-label="Volgende week"
              className="flex size-10 items-center justify-center rounded-lg text-lg font-semibold hover:bg-surface"
              onClick={() =>
                load({ weekStart: shiftWeek(weekStart, 1) }).catch((caught) =>
                  setError(errorText(caught)),
                )
              }
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
          <button
            type="button"
            className="h-10 rounded-full border border-line bg-surface px-3 text-sm font-semibold text-ihh-blue"
            onClick={() =>
              load({ weekStart: mondayOf() }).catch((caught) => setError(errorText(caught)))
            }
          >
            Vandaag
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <div className={`flex gap-2 ${look === "nieuw" ? "" : "gap-1 rounded-xl bg-page p-1"}`} role="tablist" aria-label="Filter">
            {(["all", "lessons", "tasks", "tests"] as const).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={filter === item}
                onClick={() => setFilter(item)}
                className={look === "nieuw"
                  ? `inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${filter === item ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`
                  : `inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-semibold ${filter === item ? "bg-surface text-ink shadow-soft" : "text-muted"}`}
              >
                {item === "all" ? <LayoutGrid className="size-3.5" aria-hidden /> : item === "lessons" ? <BookOpen className="size-3.5" aria-hidden /> : item === "tasks" ? <ClipboardList className="size-3.5" aria-hidden /> : <GraduationCap className="size-3.5" aria-hidden />}
                {item === "all"
                  ? "Alles"
                  : item === "lessons"
                    ? "Lessen"
                    : item === "tasks"
                      ? "Taken"
                      : "Toetsen"}
              </button>
            ))}
            </div>
            <LookSwitch look={look} onChange={setLook} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Rooster">
          {([
            ["agenda", "Agenda"],
            ["klas", "Klasrooster"],
            ["lokaal", "Lokaalrooster"],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={sheet === id}
              onClick={() => setSheet(id)}
              className={`inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold ${sheet === id ? "bg-ink text-on-primary" : "border border-line bg-surface text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {week && (week.role === "admin" || week.role === "teacher") ? (
          <div className={`relative ${look === "nieuw" ? "order-3" : "mt-3"}`}>
            <Input
              label="Zoek op naam, klas of vak"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Naam, klas of vak"
            />
            {query.trim().length >= 2 ? (
              <p className="mt-1 text-xs text-muted">
                {hits
                  ? `${hits.students.length + hits.classes.length + hits.teachers.length} resultaten`
                  : "Zoeken…"}
              </p>
            ) : null}
            {hits && hits.students.length + hits.classes.length + hits.teachers.length > 0 ? (
              <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-card">
                {hits.students.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft"
                      onClick={() => {
                        setQuery("");
                        setHits(null);
                        void load({ classId: item.classId, teacherId: "" });
                      }}
                    >
                      {item.name} <span className="text-muted">leerling · {item.className}</span>
                    </button>
                  </li>
                ))}
                {hits.classes.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft"
                      onClick={() => {
                        setQuery("");
                        setHits(null);
                        void load({ classId: item.id, teacherId: "" });
                      }}
                    >
                      {item.name} <span className="text-muted">klas</span>
                    </button>
                  </li>
                ))}
                {hits.teachers.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft"
                      onClick={() => {
                        setQuery("");
                        setHits(null);
                        void load({ teacherId: item.id, classId: "" });
                      }}
                    >
                      {item.name} <span className="text-muted">leerkracht</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </section>

      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}

      {week && sheet !== "agenda" ? (
        <RosterBoard mode={sheet} classId={classId || week.activeClassId} />
      ) : null}

      {week && sheet === "agenda" && week.hours.length > 0 ? (
        <p className="flex flex-wrap gap-1.5 text-xs text-muted">
          {week.hours.map((hour) => (
            <span
              key={`${hour.className}-${hour.subject}`}
              className="rounded-full border border-line bg-surface px-2 py-1"
            >
              {hour.className} · {hour.subject} · {hour.hours}u
            </span>
          ))}
        </p>
      ) : null}

      {!week ? (
        <div className="h-64 animate-pulse rounded-2xl bg-chip" />
      ) : sheet !== "agenda" ? null : (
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
              filter={filter}
              look={look}
              onOpen={setSelected}
              onEdit={setEditing}
              onPlan={(date, period, event) =>
                setSpot({ date, period, x: event.clientX, y: event.clientY })
              }
            />
            {week.role === "student" || week.role === "teacher" || week.role === "admin" ? (
              <div className="rounded-2xl border border-line bg-surface px-3 py-2">
                <ColorBar
                  subjects={[
                    ...new Set(week.cells.map((cell) => cell.subject).filter(Boolean)),
                  ].sort((a, b) => a.localeCompare(b, "nl"))}
                  colors={week.colors}
                  onPick={(subject, color) => {
                    saveSubjectColor({ data: { subject, color } })
                      .then(() => load())
                      .catch((caught) => setError(errorText(caught)));
                  }}
                />
              </div>
            ) : null}
        </div>
      )}

      {selected && week ? (
        <Editor
          cell={selected}
          staff={week.role === "admin" || week.role === "teacher"}
          date={week.days.find((day) => day.day === selected.day)?.date ?? week.weekStart}
          onClose={() => setSelected(null)}
          onLesson={(topic, homework) =>
            paint(selected.slotId, (cell) => ({ ...cell, topic, homework }))
          }
          onMark={(mark, mode) => {
            paint(selected.slotId, (cell) => ({
              ...cell,
              marks:
                mode === "drop"
                  ? cell.marks.filter((item) => item.id !== mark.id)
                  : mode === "replace"
                    ? cell.marks.map((item) => (item.id === mark.id ? mark : item))
                    : [...cell.marks, mark],
            }));
          }}
          onSaved={() =>
            load({ keep: selected.slotId }).catch((caught) => setError(errorText(caught)))
          }
        />
      ) : null}

      {spot && week ? (
        <PlanMenu
          date={spot.date}
          period={spot.period}
          x={spot.x}
          y={spot.y}
          staff={week.role === "admin" || week.role === "teacher"}
          onClose={() => setSpot(null)}
          onPick={(mode) => {
            setPlan({ date: spot.date, period: spot.period, mode });
            setSpot(null);
          }}
        />
      ) : null}

      {plan && week ? (
        <PlanDialog
          date={plan.date}
          period={plan.period}
          mode={plan.mode}
          role={week.role}
          classes={week.classes}
          teachers={week.teachers}
          classId={classId}
          items={week.dayItems.filter(
            (item) => item.date === plan.date && item.period === plan.period,
          )}
          onClose={() => setPlan(null)}
          onEdit={(id) => {
            setPlan(null);
            setEditing(id);
          }}
          onSaved={() => {
            setPlan(null);
            load().catch((caught) => setError(errorText(caught)));
          }}
          onError={setError}
        />
      ) : null}

      {editing ? (
        <EditPlan
          id={editing}
          classes={week?.classes ?? []}
          teachers={week?.teachers ?? []}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load().catch((caught) => setError(errorText(caught)));
          }}
          onError={setError}
        />
      ) : null}

      {week?.role === "admin" ? (
        <UntisImport onDone={() => load().catch((caught) => setError(errorText(caught)))} />
      ) : null}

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

/** Lesuren van de school. Het lesuurnummer uit Untis blijft leidend. */

function addIso(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function mondayOf(now = new Date()): string {
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(now);
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() - (weekday - 1));
  return date.toISOString().slice(0, 10);
}

function nlShort(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("nl-BE", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function shortName(value: string): string {
  const clean = value.trim();
  if (!clean) return "";
  if (!clean.includes(" ") && clean.length <= 4) return clean.toUpperCase();
  return clean
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function focusMatch(cell: PlanCell, filter: PlanFilter): boolean {
  if (filter === "tasks") return cell.marks.some((mark) => mark.kind === "task");
  if (filter === "tests") return cell.marks.some((mark) => mark.kind === "test");
  return true;
}

function WeekGrid({
  week,
  filter,
  look,
  onOpen,
  onEdit,
  onPlan,
}: {
  week: PlannerWeek;
  filter: PlanFilter;
  look: "nieuw" | "klassiek";
  onOpen: (cell: PlanCell) => void;
  onEdit: (id: string) => void;
  onPlan: (date: string, period: number, event: { clientX: number; clientY: number }) => void;
}) {
  const rows = [0, ...week.periods];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(
    new Date(),
  );
  const [dayIndex, setDayIndex] = useState(() =>
    Math.max(
      0,
      week.days.findIndex((day) => day.date === today),
    ),
  );
  useEffect(() => {
    const index = week.days.findIndex((day) => day.date === today);
    if (index >= 0) setDayIndex(index);
  }, [week.weekStart, today, week.days]);
  const chosen = week.days[Math.min(dayIndex, Math.max(week.days.length - 1, 0))];
  const touch = useRef<{ x: number; y: number } | null>(null);
  const fullDay = ["", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag"];
  const fresh = look !== "klassiek";
  const dayClass = fresh ? "rounded-2xl border border-line bg-surface p-4 shadow-card md:hidden" : "rounded-2xl border border-line bg-surface p-3 shadow-card lg:hidden";
  const weekClass = fresh ? "hidden overflow-x-auto rounded-2xl border border-line bg-surface shadow-card md:block" : "hidden overflow-x-auto rounded-2xl border border-line bg-surface shadow-card lg:block";
  return (
    <>
      {chosen ? (
        <div
          className={dayClass}
          onTouchStart={(event) => {
            const point = event.changedTouches[0];
            if (point) touch.current = { x: point.clientX, y: point.clientY };
          }}
          onTouchEnd={(event) => {
            const start = touch.current;
            const point = event.changedTouches[0];
            touch.current = null;
            if (!start || !point) return;
            const dx = point.clientX - start.x;
            const dy = point.clientY - start.y;
            if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy)) return;
            setDayIndex((index) =>
              dx < 0 ? Math.min(week.days.length - 1, index + 1) : Math.max(0, index - 1),
            );
          }}
        >
          <div className="mb-3 grid grid-cols-5 gap-1">
            {week.days.map((day, index) => {
              const isToday = day.date === today;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setDayIndex(index)}
                  className={`flex h-14 flex-col items-center justify-center rounded-xl text-sm ${index === dayIndex ? "bg-ihh-blue font-semibold text-on-primary" : isToday ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : "bg-page text-muted"}`}
                >
                  <span className="text-[11px] uppercase">{day.label}</span>
                  <span className="text-base">{Number(day.date.slice(8))}</span>
                </button>
              );
            })}
          </div>
          <h2 className={`mb-2 font-semibold ${fresh ? "text-3xl" : "text-base"}`}>
            {fullDay[chosen.day] || chosen.label} {nlShort(chosen.date)}
          </h2>
          {fresh ? (
            <div className="mb-3 flex items-center justify-between">
              <button type="button" className="inline-flex h-11 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-ihh-blue" onClick={() => setDayIndex((index) => Math.max(0, index - 1))}>
                <ChevronLeft className="size-4" aria-hidden /> Vorige
              </button>
              <button type="button" className="inline-flex h-11 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-ihh-blue" onClick={() => setDayIndex((index) => Math.min(week.days.length - 1, index + 1))}>
                Volgende <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
          ) : null}
          <div className="flex flex-col">
            {rows.map((period) => (
              <div key={period} className="border-t border-line first:border-t-0">
                {pauseBefore[period] ? (
                  <p className="bg-page px-2 py-1.5 text-[11px] font-semibold tracking-wide text-muted uppercase">
                    {pauseBefore[period]}
                  </p>
                ) : null}
                <PhoneSlot
                  week={week}
                  day={chosen}
                  period={period}
                  filter={filter}
                  roomy={fresh}
                  onOpen={onOpen}
                  onEdit={onEdit}
                  onPlan={onPlan}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
      <div className={weekClass}>
        <table className={`w-full border-collapse text-sm ${fresh ? "min-w-[52rem]" : "min-w-[48rem]"}`}>
          <thead>
            <tr>
              <th className="w-24 border-b border-line bg-page px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-muted uppercase">
                Uur
              </th>
              {week.days.map((day) => {
                const isToday = day.date === today;
                return (
                  <th
                    key={day.date}
                    className={`border-b border-l border-line px-2 py-3 text-center ${isToday ? "bg-ihh-blue-soft" : "bg-surface"}`}
                  >
                    <span
                      className={`block text-[11px] font-semibold tracking-wide uppercase ${isToday ? "text-ihh-blue" : "text-muted"}`}
                    >
                      {day.label}
                    </span>
                    <span className="block text-lg font-semibold leading-tight text-ink">
                      {Number(day.date.slice(8))}
                    </span>
                    {isToday ? (
                      <span className="text-[10px] font-semibold tracking-wide text-ihh-blue uppercase">
                        Vandaag
                      </span>
                    ) : null}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.flatMap((period) => {
              const clock = bells[period];
              const lesson = (
                <tr key={period} className="align-top">
                  <td className="border-t border-line px-3 py-2">
                    <span className="block text-sm font-semibold text-ink">
                      {period === 0 ? "Dag" : period}
                    </span>
                    {clock ? (
                      <span className="block text-[11px] leading-tight text-muted">
                        {clock.start}–{clock.end}
                      </span>
                    ) : (
                      <span className="block text-[11px] text-muted">Hele dag</span>
                    )}
                  </td>
                  {week.days.map((day) => (
                    <td
                      key={day.date}
                      className={`group border-t border-l border-line align-top ${day.date === today ? "bg-ihh-blue-soft/40" : ""} ${fresh ? "p-2" : "p-1"}`}
                    >
                      <Slot
                        week={week}
                        day={day}
                        period={period}
                        filter={filter}
                        onOpen={onOpen}
                        onEdit={onEdit}
                        onPlan={onPlan}
                        compact
                        airy={fresh}
                      />
                    </td>
                  ))}
                </tr>
              );
              const pause = pauseBefore[period];
              if (!pause) return [lesson];
              return [
                <tr key={`break-${period}`}>
                  <td
                    colSpan={6}
                    className="border-t border-line bg-page px-3 py-1.5 text-[11px] font-semibold tracking-wide text-muted uppercase"
                  >
                    {pause}
                  </td>
                </tr>,
                lesson,
              ];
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
  filter,
  roomy,
  onOpen,
  onEdit,
  onPlan,
}: {
  week: PlannerWeek;
  day: { day: number; date: string; label: string };
  period: number;
  filter: PlanFilter;
  roomy?: boolean;
  onOpen: (cell: PlanCell) => void;
  onEdit: (id: string) => void;
  onPlan: (date: string, period: number, event: { clientX: number; clientY: number }) => void;
}) {
  const cell =
    period === 0
      ? undefined
      : week.cells.find((item) => item.day === day.day && item.period === period);
  const chips = week.dayItems.filter((item) => item.date === day.date && item.period === period);
  if (!cell && chips.length === 0 && !week.canPlan) return null;
  const clock = bells[period];
  return (
    <div className={`flex gap-3 ${roomy ? "min-h-16 py-3" : "py-2"}`}>
      <span className={`shrink-0 pt-2 ${roomy ? "w-16 text-sm" : "w-14 text-xs"} text-muted`}>
        <span className="block font-semibold text-ink">{period === 0 ? "Dag" : period}</span>
        {clock ? <span className="block">{clock.start}</span> : null}
      </span>
      <div className="min-w-0 flex-1">
        <Slot
          week={week}
          day={day}
          period={period}
          filter={filter}
          onOpen={onOpen}
          onEdit={onEdit}
          onPlan={onPlan}
          compact={false}
          airy={roomy}
        />
      </div>
    </div>
  );
}

function Slot({
  week,
  day,
  period,
  filter,
  onOpen,
  onEdit,
  onPlan,
  compact,
  airy,
}: {
  week: PlannerWeek;
  day: { day: number; date: string; label: string };
  period: number;
  filter: PlanFilter;
  onOpen: (cell: PlanCell) => void;
  onEdit: (id: string) => void;
  onPlan: (date: string, period: number, event: { clientX: number; clientY: number }) => void;
  compact: boolean;
  airy?: boolean;
}) {
  const cell =
    period === 0
      ? undefined
      : week.cells.find((item) => item.day === day.day && item.period === period);
  const chips = week.dayItems.filter((item) => item.date === day.date && item.period === period);
  const picked = cell ? edgeColor(cell.subject, week.colors) : "";
  const stripe = picked || "#327E9E";
  const quiet = Boolean(
    cell && filter !== "all" && filter !== "lessons" && !focusMatch(cell, filter),
  );
  const shownMarks = cell ? cell.marks.slice(0, compact ? 2 : 4) : [];
  const planLabel =
    period === 0
      ? `Iets inplannen op ${day.label}, hele dag`
      : `Iets inplannen op ${day.label} uur ${period}`;
  return (
    <div className={`flex flex-col gap-1 ${quiet ? "opacity-35" : ""} ${airy ? "min-h-16" : "min-h-14"}`}>
      {cell ? (
        <button
          type="button"
          onClick={() => onOpen(cell)}
          className={`flex w-full gap-2 rounded-xl text-left hover:bg-white ${airy ? "px-2 py-2" : compact ? "px-1 py-1" : "px-1 py-2"}`}
          style={{ background: picked ? `${picked}22` : undefined }}
        >
          <span className="w-1 shrink-0 self-stretch rounded-full" style={{ background: stripe }} />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-1">
              <span
                className={`truncate font-semibold leading-tight ${airy || !compact ? "text-base" : "text-[13px]"}`}
              >
                {cell.subject}
              </span>
              {cell.teacher ? (
                <span className="shrink-0 text-[10px] font-semibold tracking-wide text-muted uppercase">
                  {shortName(cell.teacher)}
                </span>
              ) : null}
            </span>
            <span className="block truncate text-[11px] leading-tight text-muted">
              {[cell.className, cell.room].filter(Boolean).join(" · ")}
            </span>
            {cell.topic ? (
              <span className="mt-0.5 block truncate text-xs leading-tight">{cell.topic}</span>
            ) : null}
            {shownMarks.map((mark) => (
              <span
                key={mark.id}
                className={`mt-0.5 inline-block max-w-full truncate rounded px-1 py-0.5 text-[10px] font-semibold leading-tight ${markBar(mark)}`}
              >
                {markLabel(mark.scale, mark.kind)} · {mark.title}
              </span>
            ))}
            {cell.marks.length > shownMarks.length ? (
              <span className="block text-[11px] text-muted">
                +{cell.marks.length - shownMarks.length}
              </span>
            ) : null}
          </span>
        </button>
      ) : null}
      {chips.map((item) => (
        <DayChip key={item.id} item={item} onEdit={item.mine ? () => onEdit(item.id) : undefined} />
      ))}
      {week.canPlan || week.role === "student" ? (
        <button
          type="button"
          aria-label={planLabel}
          onClick={(event) => onPlan(day.date, period, event)}
          className={`w-full rounded-lg text-muted hover:bg-ihh-blue-soft hover:text-ihh-blue ${compact ? "h-6 text-xs opacity-0 group-hover:opacity-100 focus:opacity-100" : "flex h-9 items-center justify-center border border-dashed border-line text-sm"}`}
        >
          +
        </button>
      ) : null}
    </div>
  );
}

function DayChip({ item, onEdit }: { item: PlanDayItem; onEdit?: () => void }) {
  const tone =
    item.tone === "meeting" || item.tone === "pupil"
      ? "bg-ihh-blue text-on-primary"
      : item.tone === "extra"
        ? "bg-ihh-blue-soft text-ihh-blue"
        : item.tone === "remind"
          ? "bg-ihh-orange-soft text-ihh-orange-ink"
          : "bg-chip text-ink";
  const label =
    item.tone === "meeting"
      ? "Vergadering"
      : item.tone === "pupil"
        ? "Leerlingen"
        : item.tone === "extra"
          ? "Extra les"
          : item.tone === "remind"
            ? "Niet vergeten"
            : "To do";
  const body = (
    <>
      <span className="font-semibold">{label}</span> {item.title}
      {item.detail ? <span className="mt-0.5 block opacity-80">{item.detail}</span> : null}
    </>
  );
  if (!onEdit) return <span className={`block rounded-lg px-2 py-1 text-left text-xs ${tone}`}>{body}</span>;
  return (
    <button type="button" onClick={onEdit} className={`block w-full rounded-lg px-2 py-1 text-left text-xs ${tone}`} aria-label={`${label} wijzigen: ${item.title}`}>
      {body}
    </button>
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
            <button
              type="button"
              onClick={() => setOpen((current) => (current === subject ? null : subject))}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-xs font-medium"
            >
              <span className="size-2.5 rounded-full" style={{ background: color }} />
              {subject}
            </button>
            {open === subject ? (
              <span className="absolute left-0 z-20 mt-1 flex items-center gap-1 rounded-xl border border-line bg-surface p-2 shadow-card">
                {subjectPalette.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    aria-label={`Kleur ${swatch}`}
                    className="size-6 rounded-full border border-line"
                    style={{ background: swatch }}
                    onClick={() => {
                      onPick(subject, swatch);
                      setOpen(null);
                    }}
                  />
                ))}
                <button
                  type="button"
                  className="px-1 text-xs font-medium text-muted"
                  onClick={() => {
                    onPick(subject, "");
                    setOpen(null);
                  }}
                >
                  Geen
                </button>
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

function PlanMenu({
  date,
  period,
  x,
  y,
  staff,
  onPick,
  onClose,
}: {
  date: string;
  period: number;
  x: number;
  y: number;
  staff: boolean;
  onPick: (mode: PlanChoice) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const choices: { id: PlanChoice; label: string; hint: string }[] = [
    { id: "todo", label: "To do", hint: "Alleen in jouw agenda" },
    { id: "remind", label: "Niet vergeten", hint: "Een herinnering op dit uur" },
  ];
  if (staff) {
    choices.push(
      {
        id: "lesson",
        label: "Les",
        hint: period > 0 ? "Een extra les op dit uur" : "Komt op het eerste uur",
      },
      { id: "meeting", label: "Vergadering", hint: "Met één of meer collega's" },
      { id: "pupils", label: "Leerlingen", hint: "Alleen voor de leerlingen die je kiest" },
    );
  }
  const phone = typeof window !== "undefined" && window.innerWidth < 640;
  const clock = bells[period];
  const list = (
    <>
      <p className="px-2 py-1 text-xs text-muted">
        {period > 0 ? `Uur ${period}` : "Hele dag"}
        {clock ? ` · ${clock.start}` : ""} · {date}
      </p>
      {choices.map((item) => (
        <button
          key={item.id}
          type="button"
          role="menuitem"
          className={`flex w-full flex-col rounded-xl px-3 text-left hover:bg-ihh-blue-soft ${phone ? "py-3" : "px-2 py-1.5"}`}
          onClick={() => onPick(item.id)}
        >
          <span className="text-base font-semibold">{item.label}</span>
          <span className="text-xs text-muted">{item.hint}</span>
        </button>
      ))}
    </>
  );
  if (phone) {
    return overlay(
      <div className="fixed inset-0 z-[80] flex items-end bg-ink/30" onMouseDown={onClose}>
        <div
          role="menu"
          aria-label="Inplannen"
          className="w-full rounded-t-3xl bg-surface p-2 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-soft"
          onMouseDown={(event) => event.stopPropagation()}
        >
          {list}
        </div>
      </div>,
    );
  }
  const width = typeof window === "undefined" ? 800 : window.innerWidth;
  const height = typeof window === "undefined" ? 700 : window.innerHeight;
  const left = Math.max(8, Math.min(x, width - 248));
  const top = Math.max(8, Math.min(y, height - (choices.length * 52 + 40)));
  return overlay(
    <div className="fixed inset-0 z-[80]" onMouseDown={onClose}>
      <div
        role="menu"
        aria-label="Inplannen"
        className="absolute w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-soft"
        style={{ left, top }}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {list}
      </div>
    </div>,
  );
}

function PlanDialog({
  date,
  period,
  mode: initial,
  role,
  classes,
  teachers,
  classId,
  items,
  onClose,
  onEdit,
  onSaved,
  onError,
}: {
  date: string;
  period: number;
  mode: PlanChoice;
  role: PlannerWeek["role"];
  classes: { id: string; name: string }[];
  teachers: { id: string; name: string }[];
  classId: string;
  items: PlanDayItem[];
  onClose: () => void;
  onEdit: (id: string) => void;
  onSaved: () => void;
  onError: (value: string) => void;
}) {
  const canStaff = role === "teacher" || role === "admin";
  const [mode, setMode] = useState<"todo" | "lesson" | "meeting" | "pupils">(
    initial === "lesson" || initial === "meeting" || initial === "pupils" ? initial : "todo",
  );
  const [title, setTitle] = useState("");
  const [remind, setRemind] = useState(initial === "remind");
  const [lessonClass, setLessonClass] = useState(classId);
  const [topic, setTopic] = useState("");
  const [homework, setHomework] = useState("");
  const [meetTime, setMeetTime] = useState(timeForPeriod(period));
  const [meetTitle, setMeetTitle] = useState("");
  const [meetNote, setMeetNote] = useState("");
  const [meetIds, setMeetIds] = useState<string[]>([]);
  const [pupilIds, setPupilIds] = useState<string[]>([]);
  const [pupilNames, setPupilNames] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const modes = [
    { id: "todo" as const, label: "To do" },
    ...(canStaff
      ? [
          { id: "lesson" as const, label: "Extra les" },
          { id: "meeting" as const, label: "Vergadering" },
          { id: "pupils" as const, label: "Leerlingen" },
        ]
      : []),
  ];

  function run(action: Promise<unknown>) {
    setBusy(true);
    setLocalError(null);
    action
      .then(onSaved)
      .catch((caught) => {
        const message = errorText(caught);
        setLocalError(message);
        onError(message);
      })
      .finally(() => setBusy(false));
  }

  return overlay(
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/30 sm:items-center sm:p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Inplannen"
    >
      <div className="max-h-[100dvh] w-full overflow-y-auto rounded-t-3xl bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-soft sm:max-h-[90vh] sm:max-w-lg sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">
              {date}
              {period > 0 ? ` · uur ${period}` : " · hele dag"}
            </p>
            <h2 className="text-lg font-semibold">Iets inplannen</h2>
          </div>
          <button type="button" className="text-sm font-medium text-ihh-blue" onClick={onClose}>
            Sluiten
          </button>
        </div>
        {localError ? <p className="mt-2 text-sm text-ihh-orange">{localError}</p> : null}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`h-8 rounded-full px-3 text-xs font-medium ${mode === item.id ? "bg-ihh-blue text-on-primary" : "border border-line bg-page"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        {items.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-1">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 text-sm">
                <span>{item.title}</span>
                {item.mine ? (
                  <span className="flex shrink-0 gap-2">
                    <button type="button" className="text-xs font-semibold text-ihh-blue" onClick={() => onEdit(item.id)}>
                      Wijzig
                    </button>
                    <button
                      type="button"
                      className="text-xs font-semibold text-danger"
                      onClick={() => run(removeOwnPlan({ data: item.id }))}
                    >
                      Weg
                    </button>
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        {mode === "todo" ? (
          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              run(saveOwnPlan({ data: { date, title, remind, period } }));
            }}
          >
            <Input
              label={remind ? "Niet vergeten" : "To do"}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Boek meebrengen"
              required
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={remind}
                onChange={(event) => setRemind(event.target.checked)}
              />{" "}
              Niet vergeten
            </label>
            <Button type="submit" loading={busy}>
              In de agenda zetten
            </Button>
          </form>
        ) : null}
        {mode === "lesson" && canStaff ? (
          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              run(
                saveExtraLesson({
                  data: {
                    date,
                    period: Math.max(period, 1),
                    classId: lessonClass,
                    topic,
                    homework,
                  },
                }),
              );
            }}
          >
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Klas
              <select
                value={lessonClass}
                onChange={(event) => setLessonClass(event.target.value)}
                required
                className="h-11 rounded-xl border border-line bg-surface px-2 font-normal"
              >
                <option value="">Kies een klas</option>
                {classes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <Input
              label="Lesonderwerp"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              required
            />
            {period < 1 ? (
              <p className="text-xs text-muted">Een les hangt aan een uur. Deze komt op uur 1.</p>
            ) : null}
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Huistaak of notitie
              <textarea
                value={homework}
                onChange={(event) => setHomework(event.target.value)}
                className="min-h-16 rounded-xl border border-line bg-surface px-3 py-2 font-normal"
              />
            </label>
            <Button type="submit" loading={busy}>
              Extra les inplannen
            </Button>
          </form>
        ) : null}
        {mode === "meeting" && canStaff ? (
          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              run(
                saveMeeting({
                  data: {
                    date,
                    time: meetTime,
                    title: meetTitle,
                    note: meetNote,
                    teacherIds: meetIds,
                    period,
                  },
                }),
              );
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Uur"
                type="time"
                value={meetTime}
                onChange={(event) => setMeetTime(event.target.value)}
                required
              />
              <Input
                label="Onderwerp"
                value={meetTitle}
                onChange={(event) => setMeetTitle(event.target.value)}
                required
              />
            </div>
            <Input
              label="Korte notitie"
              value={meetNote}
              onChange={(event) => setMeetNote(event.target.value)}
            />
            <ColleagueField teachers={teachers} picked={meetIds} onChange={setMeetIds} />
            <Button type="submit" loading={busy}>
              Vergadering plannen
            </Button>
          </form>
        ) : null}
        {mode === "pupils" && canStaff ? (
          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              run(
                savePupilPlan({
                  data: {
                    date,
                    time: meetTime,
                    title: meetTitle,
                    note: meetNote,
                    studentIds: pupilIds,
                    period,
                  },
                }),
              );
            }}
          >
            <p className="text-xs text-muted">Alleen de gekozen leerlingen zien dit. De rest van de klas niet.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Uur" type="time" value={meetTime} onChange={(event) => setMeetTime(event.target.value)} required />
              <Input label="Onderwerp" value={meetTitle} onChange={(event) => setMeetTitle(event.target.value)} required />
            </div>
            <Input label="Korte notitie" value={meetNote} onChange={(event) => setMeetNote(event.target.value)} />
            <PupilField
              picked={pupilIds}
              names={pupilNames}
              onChange={(ids, names) => {
                setPupilIds(ids);
                setPupilNames(names);
              }}
            />
            <Button type="submit" loading={busy}>In de agenda zetten</Button>
          </form>
        ) : null}
      </div>
    </div>,
  );
}

function timeForPeriod(period: number): string {
  return bells[period]?.start ?? "12:30";
}

function EditPlan({
  id,
  classes,
  teachers,
  onClose,
  onSaved,
  onError,
}: {
  id: string;
  classes: { id: string; name: string }[];
  teachers: { id: string; name: string }[];
  onClose: () => void;
  onSaved: () => void;
  onError: (value: string) => void;
}) {
  const [plan, setPlan] = useState<OwnPlan | null>(null);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("12:30");
  const [remind, setRemind] = useState(false);
  const [lessonClass, setLessonClass] = useState("");
  const [pupilIds, setPupilIds] = useState<string[]>([]);
  const [pupilNames, setPupilNames] = useState<Record<string, string>>({});
  const [meetIds, setMeetIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    getOwnPlan({ data: id })
      .then((next) => {
        setPlan(next);
        setTitle(next.title);
        setNote(next.note);
        setDate(next.date);
        setTime(next.time || "12:30");
        setRemind(next.remind);
        setLessonClass(next.classId);
        setPupilIds(next.students.map((item) => item.id));
        setPupilNames(Object.fromEntries(next.students.map((item) => [item.id, item.name])));
        setMeetIds(next.teachers.map((item) => item.id));
      })
      .catch((caught) => setLocalError(errorText(caught)));
  }, [id]);

  function run(action: Promise<unknown>) {
    setBusy(true);
    setLocalError(null);
    action
      .then(onSaved)
      .catch((caught) => {
        const message = errorText(caught);
        setLocalError(message);
        onError(message);
      })
      .finally(() => setBusy(false));
  }

  const label =
    plan?.kind === "pupils" ? "Leerlingen" : plan?.kind === "meeting" ? "Vergadering" : plan?.kind === "extra" ? "Extra les" : plan?.remind || remind ? "Niet vergeten" : "To do";

  return overlay(
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/30 sm:items-center sm:p-3" role="dialog" aria-modal="true" aria-label="Wijzigen">
      <div className="max-h-[100dvh] w-full overflow-y-auto rounded-t-3xl bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-soft sm:max-h-[90vh] sm:max-w-lg sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{label}</p>
            <h2 className="text-lg font-semibold">Wijzigen of verwijderen</h2>
          </div>
          <button type="button" className="text-sm font-medium text-ihh-blue" onClick={onClose}>Sluiten</button>
        </div>
        {localError ? <p className="mt-2 text-sm text-ihh-orange">{localError}</p> : null}
        {!plan ? <div className="mt-4 h-24 animate-pulse rounded-xl bg-chip" /> : (
          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              run(updateOwnPlan({
                data: {
                  id,
                  title,
                  note,
                  date,
                  time,
                  period: plan.period,
                  remind,
                  classId: lessonClass,
                  studentIds: pupilIds,
                  teacherIds: meetIds,
                },
              }));
            }}
          >
            <Input label="Datum" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
            <Input label={plan.kind === "extra" ? "Lesonderwerp" : "Naam"} value={title} onChange={(event) => setTitle(event.target.value)} required />
            {plan.kind === "personal" ? (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={remind} onChange={(event) => setRemind(event.target.checked)} /> Niet vergeten
              </label>
            ) : null}
            {plan.kind === "meeting" || plan.kind === "pupils" ? (
              <Input label="Uur" type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
            ) : null}
            {plan.kind !== "personal" ? (
              <Input label={plan.kind === "extra" ? "Huistaak of notitie" : "Korte notitie"} value={note} onChange={(event) => setNote(event.target.value)} />
            ) : null}
            {plan.kind === "extra" ? (
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Klas
                <select value={lessonClass} onChange={(event) => setLessonClass(event.target.value)} required className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
                  <option value="">Kies een klas</option>
                  {classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
            ) : null}
            {plan.kind === "meeting" ? <ColleagueField teachers={teachers} picked={meetIds} onChange={setMeetIds} /> : null}
            {plan.kind === "pupils" ? (
              <PupilField
                picked={pupilIds}
                names={pupilNames}
                onChange={(ids, names) => {
                  setPupilIds(ids);
                  setPupilNames(names);
                }}
              />
            ) : null}
            <Button type="submit" loading={busy}>Bewaren</Button>
            {confirm ? (
              <div className="rounded-xl bg-danger-soft p-3">
                <p className="text-sm">Dit verdwijnt uit de agenda, ook bij de leerlingen of collega's die je koos.</p>
                <div className="mt-2 flex gap-2">
                  <Button type="button" variant="secondary" loading={busy} onClick={() => run(removeOwnPlan({ data: id }))}>Ja, verwijderen</Button>
                  <button type="button" className="text-sm font-medium" onClick={() => setConfirm(false)}>Annuleren</button>
                </div>
              </div>
            ) : (
              <button type="button" className="self-start text-sm font-semibold text-danger" onClick={() => setConfirm(true)}>Verwijderen</button>
            )}
          </form>
        )}
      </div>
    </div>,
  );
}

function PupilField({
  picked,
  names,
  onChange,
}: {
  picked: string[];
  names: Record<string, string>;
  onChange: (ids: string[], names: Record<string, string>) => void;
}) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<{ id: string; name: string; className: string }[]>([]);
  useEffect(() => {
    const needle = query.trim();
    if (needle.length < 2) {
      setHits([]);
      return;
    }
    const handle = window.setTimeout(() => {
      searchPlannerPupils({ data: { query: needle } })
        .then((rows) => setHits(rows.filter((row) => !picked.includes(row.id))))
        .catch(() => setHits([]));
    }, 200);
    return () => window.clearTimeout(handle);
  }, [query, picked]);
  return (
    <div className="flex flex-col gap-2">
      {picked.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {picked.map((id) => (
            <button
              key={id}
              type="button"
              className="rounded-full bg-ihh-blue-soft px-2 py-1 text-xs font-medium text-ihh-blue"
              onClick={() => onChange(picked.filter((item) => item !== id), names)}
            >
              {names[id] ?? "Leerling"} · weg
            </button>
          ))}
        </div>
      ) : null}
      <Input label="Zoek een leerling" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Naam" />
      <p className="text-xs text-muted">{query.trim().length < 2 ? "Typ minstens twee letters. Je ziet alleen leerlingen uit je klassen." : hits.length === 0 ? "Geen leerling gevonden." : `${hits.length} resultaten`}</p>
      {hits.length > 0 ? (
        <ul className="max-h-48 overflow-y-auto rounded-xl border border-line bg-page p-1">
          {hits.map((pupil) => (
            <li key={pupil.id}>
              <button
                type="button"
                className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft"
                onClick={() => {
                  onChange([...picked, pupil.id], { ...names, [pupil.id]: pupil.className ? `${pupil.name} · ${pupil.className}` : pupil.name });
                  setQuery("");
                }}
              >
                {pupil.name}{pupil.className ? <span className="text-muted"> · {pupil.className}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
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
  const found =
    needle.length < 1
      ? []
      : teachers.filter(
          (teacher) => !picked.includes(teacher.id) && teacher.name.toLowerCase().includes(needle),
        );
  const hits = found.slice(0, 8);
  const names = new Map(teachers.map((teacher) => [teacher.id, teacher.name]));
  return (
    <div className="flex flex-col gap-2">
      {picked.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {picked.map((id) => (
            <button
              key={id}
              type="button"
              className="rounded-full bg-ihh-blue-soft px-2 py-1 text-xs font-medium text-ihh-blue"
              onClick={() => onChange(picked.filter((item) => item !== id))}
            >
              {names.get(id) ?? "Collega"} · weg
            </button>
          ))}
        </div>
      ) : null}
      <Input
        label="Zoek een collega"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Naam"
      />
      {needle.length >= 1 ? (
        <p className="text-xs text-muted">{found.length} resultaten</p>
      ) : (
        <p className="text-xs text-muted">Zoek op naam.</p>
      )}
      {hits.length > 0 ? (
        <ul className="max-h-48 overflow-y-auto rounded-xl border border-line bg-page p-1">
          {hits.map((teacher) => (
            <li key={teacher.id}>
              <button
                type="button"
                className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft"
                onClick={() => {
                  onChange([...picked, teacher.id]);
                  setQuery("");
                }}
              >
                {teacher.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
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
      <p className="mt-1 text-sm text-muted">
        Laad GPU001.TXT (dag 1 = maandag), een CSV met koppen klas, leerkracht, vak, lokaal, dag en
        lesuur, of XML met lesson-regels. De leerkrachtencode, bijvoorbeeld ACC, moet bij de
        leerkracht staan. Opnieuw laden houdt de lesonderwerpen en taken bij de uren die blijven.
      </p>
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
            file
              .text()
              .then((text) => importUntis({ data: text }))
              .then((next) => {
                setReport(next);
                onDone();
              })
              .catch((caught) => setError(errorText(caught)))
              .finally(() => setBusy(false));
          }}
        />
      </label>
      {busy ? <p className="mt-2 text-sm text-muted">Bezig met controleren…</p> : null}
      {error ? <p className="mt-2 text-sm text-ihh-orange">{error}</p> : null}
      {report ? (
        <div className="mt-3 text-sm">
          <p>
            {report.imported} lesuren in {report.classes} klassen. {report.kept} uren hielden hun
            lesonderwerp en taken.
          </p>
          {report.unmatchedClasses.length > 0 ? (
            <p className="text-ihh-orange">
              Klassen niet gevonden: {report.unmatchedClasses.join(", ")}
            </p>
          ) : null}
          {report.unmatchedTeachers.length > 0 ? (
            <p className="text-ihh-orange">
              Leerkrachtencode niet gekoppeld: {report.unmatchedTeachers.join(", ")}. Zet die code
              bij de leerkracht.
            </p>
          ) : null}
          {report.conflicts.slice(0, 8).map((line) => (
            <p key={line} className="text-ihh-orange">
              {line}
            </p>
          ))}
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
  return (
    sorts.find((item) => item.scale === scale && item.kind === kind)?.label ??
    (kind === "test" ? "Toets" : "Taak")
  );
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

function Editor({
  cell,
  staff,
  date,
  onClose,
  onLesson,
  onMark,
  onSaved,
}: {
  cell: PlanCell;
  staff: boolean;
  date: string;
  onClose: () => void;
  onLesson: (topic: string, homework: string) => void;
  onMark: (mark: PlanMark, mode?: "add" | "replace" | "drop") => void;
  onSaved: () => void;
}) {
  const [topic, setTopic] = useState(cell.topic);
  const [homework, setHomework] = useState(cell.homework);
  const [linkUrl] = useState(cell.linkUrl);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [sort, setSort] = useState(sorts[0].id);
  const [goalIds, setGoalIds] = useState<string[]>([]);
  const [file, setFile] = useState<{
    fileName: string;
    fileMime: string;
    fileBase64: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lessonBusy, setLessonBusy] = useState(false);
  const [markBusy, setMarkBusy] = useState(false);
  const [markId, setMarkId] = useState("");
  const [copyOpen, setCopyOpen] = useState(false);
  const [pane, setPane] = useState<"les" | "toets" | "inhoud" | "klas">("les");
  const chosen = sorts.find((item) => item.id === sort) ?? sorts[0];

  async function readFile(list: FileList | null) {
    const picked = list?.[0];
    if (!picked) return;
    const dataUrl = await picked.arrayBuffer();
    const bytes = new Uint8Array(dataUrl);
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    setFile({
      fileName: picked.name,
      fileMime: picked.type || "application/octet-stream",
      fileBase64: btoa(binary),
    });
  }

  const courseId = cell.subjectId ? `${cell.classId}~${cell.subjectId}` : "";
  const tool = "inline-flex h-8 items-center gap-1 rounded-full border border-line bg-page px-2.5 text-xs font-semibold text-ihh-blue";
  const solid = "inline-flex h-8 items-center gap-1 rounded-full bg-ihh-blue px-2.5 text-xs font-semibold text-on-primary";
  function tabClass(on: boolean) {
    return `inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${on ? "bg-ihh-blue text-on-primary" : "bg-chip text-ink"}`;
  }

  return overlay(
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/30 sm:items-center sm:p-3" role="dialog" aria-modal="true" aria-label="Lesuur">
      <div className="flex h-[100dvh] max-h-[100dvh] w-full flex-col overflow-hidden bg-surface sm:h-auto sm:max-h-[88vh] sm:max-w-xl sm:rounded-2xl sm:shadow-soft">
        <div className="border-b border-line px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold">{cell.subject} · {cell.className}</h2>
              <p className="truncate text-xs text-muted">{date} · uur {cell.period}{cell.room ? ` · ${cell.room}` : ""}{cell.teacher ? ` · ${cell.teacher}` : ""}</p>
            </div>
            <button type="button" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-chip" onClick={onClose} aria-label="Sluiten">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {staff ? <Link to="/afwezigheden" search={{ slot: cell.slotId, date }} className={solid}><Check className="h-3.5 w-3.5" />Aanwezig</Link> : null}
            {staff && cell.canEdit ? <button type="button" className={tool} onClick={() => setCopyOpen(true)}><Copy className="h-3.5 w-3.5" />Kopieer</button> : null}
            {courseId ? <Link to="/vak/$courseId" params={{ courseId }} className={tool}><FolderOpen className="h-3.5 w-3.5" />Vak</Link> : null}
            {staff && cell.subjectId ? <Link to="/punten" search={{ klas: cell.classId, vak: cell.subjectId }} className={tool}><BarChart3 className="h-3.5 w-3.5" />Punten</Link> : null}
            {staff ? <Link to="/leerplandoelen" className={tool}><Target className="h-3.5 w-3.5" />Doelen</Link> : null}
          </div>
          <div className="mt-2 flex flex-wrap gap-1" role="tablist">
            <button type="button" role="tab" aria-selected={pane === "les"} className={tabClass(pane === "les")} onClick={() => setPane("les")}><Pencil className="h-3.5 w-3.5" />Les</button>
            <button type="button" role="tab" aria-selected={pane === "toets"} className={tabClass(pane === "toets")} onClick={() => setPane("toets")}><ClipboardList className="h-3.5 w-3.5" />Toets</button>
            <button type="button" role="tab" aria-selected={pane === "inhoud"} className={tabClass(pane === "inhoud")} onClick={() => setPane("inhoud")}><BookOpen className="h-3.5 w-3.5" />Inhoud</button>
            <button type="button" role="tab" aria-selected={pane === "klas"} className={tabClass(pane === "klas")} onClick={() => setPane("klas")}><MessageSquare className="h-3.5 w-3.5" />Opmerking</button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
          {error ? <p className="mb-2 text-sm text-ihh-orange">{error}</p> : null}
          <div className={pane === "les" ? "" : "hidden"}>
            {!cell.canEdit ? (
              <section>
                {cell.topic ? <p className="text-sm">{cell.topic}</p> : <p className="text-sm text-muted">Nog geen lesonderwerp.</p>}
                {cell.homework ? <p className="mt-2 whitespace-pre-wrap text-sm">{cell.homework}</p> : null}
              </section>
            ) : (
              <form className="flex flex-col gap-2" onSubmit={(event) => {
                event.preventDefault();
                setLessonBusy(true);
                saveLesson({ data: { slotId: cell.slotId, occursOn: date, topic, homework, linkUrl, ...file } })
                  .then(() => { if (file) onSaved(); else onLesson(topic, homework); })
                  .catch((caught) => setError(errorText(caught)))
                  .finally(() => setLessonBusy(false));
              }}>
                <Input label="Lesonderwerp" value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Kort op het rooster" />
                <label className="flex flex-col gap-1 text-sm font-medium">
                  Leerstof of huistaak
                  <textarea value={homework} onChange={(event) => setHomework(event.target.value)} className="min-h-16 rounded-xl border border-line bg-surface px-3 py-2 font-normal" />
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-line bg-page px-2.5 text-xs font-semibold text-ihh-blue">
                    <Paperclip className="h-3.5 w-3.5" />Bijlage
                    <input type="file" className="sr-only" onChange={(event) => void readFile(event.target.files)} />
                  </label>
                  <span className="min-w-0 truncate text-xs text-muted">{file?.fileName ?? "geen bestand"}</span>
                  <Button type="submit" loading={lessonBusy} className="ml-auto h-8 px-3 text-xs">Bewaren</Button>
                </div>
              </form>
            )}
            <FileLinks cell={cell} />
          </div>
          <div className={pane === "toets" ? "" : "hidden"}>
            {!cell.canEdit ? (
              <section>
                {cell.marks.length === 0 ? <p className="text-sm text-muted">Niets aangekondigd.</p> : cell.marks.map((mark) => (
                  <p key={mark.id} className="mt-2 text-sm">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${markTone(mark.scale, mark.kind)}`}>{markLabel(mark.scale, mark.kind)}</span> {mark.title}
                  </p>
                ))}
              </section>
            ) : (
              <form className="flex flex-col gap-2" onSubmit={(event) => {
                event.preventDefault();
                setMarkBusy(true);
                const markTitle = title;
                const markNote = note;
                const markKind = chosen.kind;
                const markScale = chosen.scale;
                const save = markId
                  ? updateAssessment({ data: { id: markId, slotId: cell.slotId, occursOn: date, kind: markKind, scale: markScale, title: markTitle, body: markNote, linkUrl } })
                  : saveAssessment({ data: { slotId: cell.slotId, occursOn: date, kind: markKind, scale: markScale, title: markTitle, body: markNote, linkUrl, goalIds, ...file } });
                save
                  .then((saved) => {
                    const next = { id: saved.id, kind: markKind, scale: markScale, title: markTitle, body: markNote, linkUrl, fileName: file?.fileName ?? null };
                    onMark(next, markId ? "replace" : "add");
                    setMarkId("");
                    setTitle("");
                    setNote("");
                    setGoalIds([]);
                  })
                  .catch((caught) => setError(errorText(caught)))
                  .finally(() => setMarkBusy(false));
              }}>
                <div className="flex flex-wrap gap-1">
                  {sorts.map((item) => (
                    <button key={item.id} type="button" onClick={() => setSort(item.id)} className={`h-8 rounded-full px-2.5 text-xs font-medium ${sort === item.id ? markTone(item.scale, item.kind) : "border border-line bg-surface"}`}>{item.label}</button>
                  ))}
                </div>
                <Input label="Naam" value={title} onChange={(event) => setTitle(event.target.value)} required />
                <GoalPicker selected={goalIds} onChange={setGoalIds} subject={cell.subject} slotId={cell.slotId} />
                <label className="flex flex-col gap-1 text-sm font-medium">
                  Korte uitleg
                  <textarea value={note} onChange={(event) => setNote(event.target.value)} className="min-h-14 rounded-xl border border-line bg-surface px-3 py-2 font-normal" />
                </label>
                <Button type="submit" variant="secondary" loading={markBusy} className="h-8 self-start px-3 text-xs">{markId ? "Wijziging bewaren" : "In de agenda"}</Button>
                {markId ? <button type="button" className="self-start text-xs font-semibold text-muted" onClick={() => { setMarkId(""); setTitle(""); setNote(""); }}>Nieuwe taak</button> : null}
                {cell.marks.length > 0 ? (
                  <ul className="flex flex-col gap-1 text-sm">
                    {cell.marks.map((mark) => (
                      <li key={mark.id} className="flex items-center justify-between gap-2">
                        <span className="min-w-0"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${markTone(mark.scale, mark.kind)}`}>{markLabel(mark.scale, mark.kind)}</span> {mark.title}</span>
                        <span className="flex shrink-0 gap-2">
                          <button type="button" className="text-xs font-semibold text-ihh-blue" onClick={() => { setMarkId(mark.id); setTitle(mark.title); setNote(mark.body); setSort(sorts.find((item) => item.kind === mark.kind && item.scale === mark.scale)?.id ?? "task"); }}>Wijzig</button>
                          <button type="button" className="text-xs font-semibold text-danger" onClick={() => { if (!window.confirm("Deze taak of toets verdwijnt uit de agenda.")) return; deleteAssessment({ data: { id: mark.id, slotId: cell.slotId } }).then(() => onMark(mark, "drop")).catch((caught) => setError(errorText(caught))); }}>Weg</button>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </form>
            )}
          </div>
          <div className={pane === "inhoud" ? "" : "hidden"}>
            <LessonPack slotId={cell.slotId} date={date} subject={cell.subject} marks={cell.marks.map((mark) => ({ id: mark.id, title: mark.title }))} onSaved={onSaved} />
          </div>
          <div className={pane === "klas" ? "" : "hidden"}>
            <LessonNotes slotId={cell.slotId} date={date} />
          </div>
        </div>
      </div>
      {copyOpen ? <CopyDialog slotId={cell.slotId} date={date} onClose={() => setCopyOpen(false)} /> : null}
    </div>,
  );
}

function RemarkFold({ slotId, date }: { slotId: string; date: string }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        type="button"
        className="mt-4 text-sm font-semibold text-ihh-blue"
        onClick={() => setOpen(true)}
      >
        Opmerking bij een leerling
      </button>
    );
  }
  return <LessonNotes slotId={slotId} date={date} />;
}

function LessonNotes({ slotId, date }: { slotId: string; date: string }) {
  const [desk, setDesk] = useState<{
    canWrite: boolean;
    students: { id: string; name: string }[];
    notes: { id: string; name: string; body: string }[];
  } | null>(null);
  const [studentId, setStudentId] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);

  function load() {
    getLessonNotes({ data: { slotId, occursOn: date } })
      .then((next) => {
        setDesk(next);
        setStudentId((current) => current || next.students[0]?.id || "");
      })
      .catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => {
    load();
  }, [slotId, date]);

  if (!desk) return error ? <p className="mt-3 text-sm text-ihh-orange">{error}</p> : null;
  if (!desk.canWrite && desk.notes.length === 0) return null;
  return (
    <section className="mt-4 rounded-2xl bg-page p-3">
      <h3 className="font-semibold">Opmerking bij dit uur</h3>
      <p className="mt-1 text-sm text-muted">
        Eén regel voor deze leerling. De leerling en de ouder zien ze. Dit is geen zorgfiche.
      </p>
      {error ? <p className="mt-2 text-sm text-ihh-orange">{error}</p> : null}
      {desk.notes.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Nog geen opmerking.</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1">
          {desk.notes.map((note) => (
            <li key={note.id} className="flex items-start justify-between gap-2 text-sm">
              <span>
                <span className="font-medium">{note.name}.</span> {note.body}
              </span>
              {desk.canWrite ? (
                <button
                  type="button"
                  className="shrink-0 text-xs font-medium text-ihh-blue"
                  onClick={() =>
                    deleteLessonNote({ data: note.id })
                      .then(load)
                      .catch((caught) => setError(errorText(caught)))
                  }
                >
                  Weg
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {desk.canWrite ? (
        <form
          className="mt-3 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            saveLessonNote({ data: { slotId, occursOn: date, studentId, body } })
              .then(() => {
                setBody("");
                load();
              })
              .catch((caught) => setError(errorText(caught)));
          }}
        >
          <select
            value={studentId}
            onChange={(event) => setStudentId(event.target.value)}
            className="h-11 rounded-xl border border-line bg-surface px-2 text-sm"
          >
            {desk.students.map((pupil) => (
              <option key={pupil.id} value={pupil.id}>
                {pupil.name}
              </option>
            ))}
          </select>
          <input
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Boek vergeten"
            maxLength={160}
            className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-sm"
          />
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
        <button
          key={item.id}
          type="button"
          className="text-left text-sm font-medium text-ihh-blue"
          onClick={() => {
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
          }}
        >
          {item.name}
        </button>
      ))}
    </div>
  );
}
