import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, ClipboardCheck, ClipboardList, MessageCircle, Star, Users } from "lucide-react";
import { getTodayBoard, type TodayBoard, type TodayChild } from "@/features/start/today-api";
import { rememberChild, rememberedChild } from "@/features/profile/child";

function nice(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [year, month, day] = iso.split("-");
  return `${day}/${month}`;
}

export function TodayBoard({ fresh = false }: { fresh?: boolean }) {
  const [board, setBoard] = useState<TodayBoard | null>(null);
  useEffect(() => {
    getTodayBoard().then(setBoard).catch(() => setBoard(null));
  }, []);
  if (!board || board.role === "member") return null;
  if (fresh && board.role === "student") return <StudentFresh board={board} />;
  if (fresh && board.role === "teacher") return <TeacherFresh board={board} />;
  if (fresh && board.role === "parent") return <ParentFresh board={board} />;
  if (fresh && board.role === "admin") return <AdminFresh board={board} />;
  if (board.role === "admin") {
    return (
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
        <p className="text-sm font-medium text-ihh-blue">Vandaag</p>
        <h2 className="text-lg font-semibold">Secretariaat</h2>
        <p className="mt-1 text-sm text-muted">{board.unread} ongelezen {board.unread === 1 ? "bericht" : "berichten"}. De schoolpagina hieronder blijft voor iedereen zichtbaar.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/berichten" className="inline-flex h-10 items-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary">Berichten</Link>
          <Link to="/admin/$tab" params={{ tab: "leerlingen" }} className="inline-flex h-10 items-center rounded-xl border border-line px-3 text-sm font-semibold">Administratie</Link>
        </div>
      </section>
    );
  }
  if (board.role === "student") return <StudentToday board={board} />;
  if (board.role === "teacher") return <TeacherToday board={board} />;
  return <ParentToday board={board} />;
}

function StudentToday({ board }: { board: Extract<TodayBoard, { role: "student" }> }) {
  return (
    <section>
      <p className="px-1 text-sm font-semibold text-ink">Vandaag · {board.name}</p>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible xl:grid-cols-4">
        <article className="w-44 shrink-0 rounded-2xl bg-ihh-blue p-3 text-on-primary shadow-soft sm:w-auto">
          <h2 className="text-sm font-semibold text-white/80">Volgende les</h2>
          {board.next ? (
            <>
              <p className="mt-1 text-base font-semibold">{board.next.subject}</p>
              <p className="text-sm text-white/80">Uur {board.next.period}{board.next.room ? ` · lokaal ${board.next.room}` : ""}</p>
            </>
          ) : <p className="mt-1 text-sm text-white/80">Geen les meer op het rooster.</p>}
          <Link to="/planner" className="mt-2 inline-block text-sm font-semibold text-white">Agenda</Link>
        </article>
        <article className="w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto">
          <h2 className="text-sm font-semibold">Taken en toetsen</h2>
          {board.tasks.length === 0 ? <p className="mt-1 text-sm text-muted">Niets meer deze week.</p> : (
            <ul className="mt-1 flex flex-col gap-1 text-sm">
              {board.tasks.slice(0, 4).map((task) => (
                <li key={`${task.date}-${task.title}`}><span className={task.kind === "test" ? "font-semibold text-danger" : "font-semibold text-ihh-orange-ink"}>{task.kind === "test" ? "Toets" : "Taak"}</span> {task.title} <span className="text-muted">{nice(task.date)}</span></li>
              ))}
            </ul>
          )}
        </article>
        <article className="w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto">
          <h2 className="text-sm font-semibold">Nieuwe punten</h2>
          {board.grades.length === 0 ? <p className="mt-1 text-sm text-muted">Nog niets zichtbaar.</p> : (
            <ul className="mt-1 flex flex-col gap-1 text-sm">
              {board.grades.slice(0, 3).map((grade) => <li key={`${grade.subject}-${grade.date}`}>{grade.subject} · {grade.score}/{grade.max}</li>)}
            </ul>
          )}
          <Link to="/punten" search={{ klas: "", vak: "" }} className="mt-2 inline-block text-sm font-semibold text-ihh-blue">Punten</Link>
        </article>
        <article className="w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto">
          <h2 className="text-sm font-semibold">Berichten</h2>
          <p className="mt-1 text-2xl font-semibold">{board.unread}</p>
          <p className="text-sm text-muted">ongelezen</p>
          <Link to="/berichten" className="mt-2 inline-block text-sm font-semibold text-ihh-blue">Openen</Link>
        </article>
      </div>
    </section>
  );
}

function TeacherToday({ board }: { board: Extract<TodayBoard, { role: "teacher" }> }) {
  return (
    <section>
      <p className="px-1 text-sm font-semibold text-ink">Vandaag · {board.name}</p>
      <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,1fr)]">
        <div>
          <h2 className="text-sm font-semibold">Mijn lessen</h2>
          {board.lessons.length === 0 ? <p className="mt-1 text-sm text-muted">Geen les op dit rooster vandaag.</p> : (
            <ul className="mt-2 flex flex-col gap-2">
              {board.lessons.map((lesson) => (
                <li key={lesson.slotId} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface px-3 py-3 shadow-soft sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-sm"><span className="font-semibold">Uur {lesson.period}</span> {lesson.subject} · {lesson.className}{lesson.room ? ` · ${lesson.room}` : ""}</span>
                  <Link to="/afwezigheden" search={{ slot: lesson.slotId, date: lesson.date }} className="inline-flex h-11 items-center justify-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary">Aanwezigheden opnemen</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className="text-sm font-semibold">Vervangingen en toezichten</h2>
          <p className="mt-1 text-xs text-muted">Vergaderingen en extra uren van vandaag. Een losse vervanging zet je als extra les in de agenda.</p>
          {board.extras.length === 0 ? <p className="mt-2 text-sm text-muted">Niets extra vandaag.</p> : (
            <ul className="mt-2 flex flex-col gap-1 text-sm">
              {board.extras.map((item) => <li key={item.detail}><span className="font-semibold">{item.title}</span> {item.detail}</li>)}
            </ul>
          )}
          <a href="#weekkalender" className="mt-2 inline-block text-sm font-semibold text-ihh-blue">Weekkalender van het personeel</a>
        </div>
      </div>
    </section>
  );
}

function ParentToday({ board }: { board: Extract<TodayBoard, { role: "parent" }> }) {
  const [childId, setChildId] = useState(board.children[0]?.id ?? "");
  useEffect(() => {
    const stored = rememberedChild();
    if (stored && board.children.some((item) => item.id === stored)) setChildId(stored);
  }, [board.children]);
  const child = board.children.find((item) => item.id === childId) ?? board.children[0] ?? null;
  const grades = board.grades.filter((item) => item.childId === child?.id).slice(0, 3);
  return (
    <section>
      <p className="px-1 text-sm font-semibold text-ink">Vandaag · {board.name}</p>
      {board.children.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {board.children.map((item) => (
            <button key={item.id} type="button" onClick={() => { setChildId(item.id); rememberChild(item.id); }} className={`h-9 rounded-full px-3 text-sm font-semibold ${item.id === child?.id ? "bg-ihh-blue text-on-primary" : "border border-line bg-page"}`}>{item.name}</button>
          ))}
        </div>
      ) : null}
      {child ? <ChildCards child={child} grades={grades} unread={board.unread} /> : <p className="mt-2 text-sm text-muted">Nog geen kind gekoppeld.</p>}
    </section>
  );
}

function ChildCards({ child, grades, unread }: { child: TodayChild; grades: { subject: string; score: string; max: string }[]; unread: number }) {
  return (
    <div className="mt-3 flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible">
      <article className="w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto">
        <h2 className="text-sm font-semibold">Recente punten</h2>
        <p className="text-xs text-muted">{child.name}{child.className ? ` · ${child.className}` : ""}</p>
        {grades.length === 0 ? <p className="mt-1 text-sm text-muted">Nog niets zichtbaar.</p> : (
          <ul className="mt-1 text-sm">{grades.map((grade) => <li key={grade.subject}>{grade.subject} · {grade.score}/{grade.max}</li>)}</ul>
        )}
        <Link to="/punten" search={{ klas: "", vak: "" }} className="mt-2 inline-block text-sm font-semibold text-ihh-blue">Alle punten</Link>
      </article>
      <article className="w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto">
        <h2 className="text-sm font-semibold">Afwezigheden</h2>
        <p className="mt-1 text-sm text-muted">Een attest of een melding voor {child.name.split(" ")[0]}.</p>
        <Link to="/afwezigheden" search={{ slot: "", date: "" }} className="mt-2 inline-block text-sm font-semibold text-ihh-blue">Melden</Link>
      </article>
      <article className="w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto">
        <h2 className="text-sm font-semibold">Berichten</h2>
        <p className="mt-1 text-2xl font-semibold">{unread}</p>
        <Link to="/berichten" className="mt-2 inline-block text-sm font-semibold text-ihh-blue">Openen</Link>
      </article>
    </div>
  );
}

function Tile({
  href,
  label,
  value,
  hint,
  icon: Icon,
  search,
}: {
  href: "/planner" | "/punten" | "/berichten" | "/afwezigheden" | "/admin";
  label: string;
  value: string;
  hint?: string;
  icon: typeof Star;
  search?: { slot: string; date: string };
}) {
  const className = "flex min-h-24 items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-soft";
  const body = (
    <>
      <span className="min-w-0">
        <span className="block text-sm text-muted">{label}</span>
        <span className="mt-1 block truncate text-2xl font-semibold leading-tight">{value}</span>
        {hint ? <span className="block truncate text-sm text-muted">{hint}</span> : null}
      </span>
      <Icon className="size-8 shrink-0 text-ihh-blue" strokeWidth={1.75} aria-hidden />
    </>
  );
  if (href === "/punten") return <Link to="/punten" search={{ klas: "", vak: "" }} className={className}>{body}</Link>;
  if (href === "/berichten") return <Link to="/berichten" className={className}>{body}</Link>;
  if (href === "/afwezigheden") return <Link to="/afwezigheden" search={search ?? { slot: "", date: "" }} className={className}>{body}</Link>;
  if (href === "/admin") return <Link to="/admin/$tab" params={{ tab: "leerlingen" }} className={className}>{body}</Link>;
  return <Link to="/planner" className={className}>{body}</Link>;
}

function StudentFresh({ board }: { board: Extract<TodayBoard, { role: "student" }> }) {
  const grade = board.grades[0];
  const next = board.next;
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Tile href="/planner" label="Agenda" value={next?.subject ?? "Geen les"} hint={next ? `uur ${next.period}${next.room ? ` · lokaal ${next.room}` : ""}` : "niets meer vandaag"} icon={CalendarDays} />
      <Tile href="/planner" label="Taken" value={String(board.tasks.length)} hint={board.tasks[0]?.title ?? "deze week"} icon={ClipboardList} />
      <Tile href="/punten" label="Punten" value={grade ? `${grade.score}/${grade.max}` : "–"} hint={grade?.subject ?? "nog niets"} icon={Star} />
      <Tile href="/berichten" label="Berichten" value={String(board.unread)} hint="ongelezen" icon={MessageCircle} />
    </section>
  );
}

function TeacherFresh({ board }: { board: Extract<TodayBoard, { role: "teacher" }> }) {
  const next = board.lessons[0];
  return (
    <section className="flex flex-col gap-2">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <Tile href="/planner" label="Agenda" value={next?.subject ?? "Geen les"} hint={next ? `uur ${next.period} · ${next.className}` : "niets meer vandaag"} icon={CalendarDays} />
        <Tile href="/berichten" label="Berichten" value={String(board.unread)} hint="ongelezen" icon={MessageCircle} />
        <Tile href="/afwezigheden" search={next ? { slot: next.slotId, date: next.date } : { slot: "", date: "" }} label="Aanwezig" value={String(board.lessons.length)} hint="lessen vandaag" icon={ClipboardCheck} />
      </div>
      {board.lessons.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {board.lessons.map((lesson) => (
            <li key={lesson.slotId} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface px-4 py-3 shadow-soft sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-2 text-sm"><CalendarDays className="size-4 shrink-0 text-ihh-blue" aria-hidden /><span><span className="font-semibold">{lesson.subject}</span> · uur {lesson.period} · {lesson.className}{lesson.room ? ` · lokaal ${lesson.room}` : ""}</span></span>
              <Link to="/afwezigheden" search={{ slot: lesson.slotId, date: lesson.date }} className="inline-flex h-11 items-center justify-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary">Aanwezig</Link>
            </li>
          ))}
        </ul>
      ) : null}
      {board.extras.length > 0 ? (
        <ul className="text-sm text-muted">
          {board.extras.map((item) => <li key={item.detail}><span className="font-semibold text-ink">{item.title}</span> {item.detail}</li>)}
        </ul>
      ) : null}
    </section>
  );
}

function ParentFresh({ board }: { board: Extract<TodayBoard, { role: "parent" }> }) {
  const [childId, setChildId] = useState(board.children[0]?.id ?? "");
  useEffect(() => {
    const stored = rememberedChild();
    if (stored && board.children.some((item) => item.id === stored)) setChildId(stored);
  }, [board.children]);
  const child = board.children.find((item) => item.id === childId) ?? board.children[0] ?? null;
  const grade = board.grades.find((item) => item.childId === child?.id);
  if (!child) return <p className="text-sm text-muted">Nog geen kind gekoppeld.</p>;
  return (
    <section className="flex flex-col gap-3">
      {board.children.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {board.children.map((item) => (
            <button key={item.id} type="button" onClick={() => { setChildId(item.id); rememberChild(item.id); }} className={`h-10 rounded-full px-3 text-sm font-semibold ${item.id === child.id ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`}>{item.name}</button>
          ))}
        </div>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Tile href="/planner" label="Agenda" value={child.name.split(" ")[0]} hint={child.className || "rooster"} icon={CalendarDays} />
        <Tile href="/berichten" label="Berichten" value={String(board.unread)} hint="ongelezen" icon={MessageCircle} />
        <Tile href="/punten" label="Punten" value={grade ? `${grade.score}/${grade.max}` : "–"} hint={grade?.subject ?? "nog niets"} icon={Star} />
        <Tile href="/afwezigheden" label="Afwezig" value="Melden" hint={child.name.split(" ")[0]} icon={ClipboardCheck} />
      </div>
    </section>
  );
}

function AdminFresh({ board }: { board: Extract<TodayBoard, { role: "admin" }> }) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <Tile href="/planner" label="Agenda" value="Openen" hint="rooster van de school" icon={CalendarDays} />
      <Tile href="/berichten" label="Berichten" value={String(board.unread)} hint="ongelezen" icon={MessageCircle} />
      <Tile href="/admin" label="Administratie" value="Leerlingen" hint="klassen en accounts" icon={Users} />
    </section>
  );
}
