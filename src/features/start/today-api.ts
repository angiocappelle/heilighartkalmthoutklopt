import { createServerFn } from "@tanstack/react-start";
import { mailOwners, ownerSets } from "@/features/messages/api";
import { readLens } from "@/features/preview/lens";
import { ensureSchoolSchema } from "@/features/profile/schema";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

export type TodayLesson = {
  slotId: string;
  period: number;
  subject: string;
  className: string;
  room: string;
  date: string;
};

export type TodayTask = { title: string; kind: "task" | "test"; date: string; subject: string };
export type TodayGrade = { subject: string; score: string; max: string; date: string };
export type TodayExtra = { title: string; detail: string };
export type TodayChild = { id: string; name: string; className: string | null };

export type TodayBoard =
  | { role: "student"; name: string; next: TodayLesson | null; tasks: TodayTask[]; grades: TodayGrade[]; unread: number }
  | { role: "teacher"; name: string; date: string; lessons: TodayLesson[]; extras: TodayExtra[]; unread: number }
  | { role: "parent"; name: string; children: TodayChild[]; grades: (TodayGrade & { childId: string })[]; unread: number }
  | { role: "admin"; name: string; unread: number }
  | { role: "member"; name: string };

function brusselsToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function brusselsHour(): number {
  const hour = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Brussels", hour: "2-digit", hourCycle: "h23" }).format(new Date());
  return Number(hour);
}

function weekday(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  const value = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return value === 0 ? 7 : value;
}

function mondayOf(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const week = date.getUTCDay();
  if (week === 6) date.setUTCDate(date.getUTCDate() + 2);
  else if (week === 0) date.setUTCDate(date.getUTCDate() + 1);
  else date.setUTCDate(date.getUTCDate() + (1 - week));
  return date.toISOString().slice(0, 10);
}

function addDays(isoDate: string, count: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + count)).toISOString().slice(0, 10);
}

function dayText(value: string | Date | null): string {
  if (!value) return "";
  return String(value).slice(0, 10);
}

async function unreadOf(sql: Sql, userId: string): Promise<number> {
  const owners = await mailOwners(sql, userId);
  const sets = ownerSets(owners);
  const rows = await sql<{ n: number | string }>`
    select count(*) as n from mailbox
    where folder = 'inbox' and read_at is null
      and owner_in(owner_kind, owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
  `;
  return Number(rows[0]?.n ?? 0);
}

async function lessonsFor(sql: Sql, where: { classId?: string; teacherId?: string }, date: string, fromPeriod: number): Promise<TodayLesson[]> {
  const day = weekday(date);
  const rows = where.classId
    ? await sql<{ id: string; subject_label: string; room: string; period: number; class_name: string }>`
        select s.id, s.subject_label, s.room, s.period, c.name as class_name
        from schedule_slots s join school_classes c on c.id = s.class_id
        where s.class_id = ${where.classId} and s.day_of_week = ${day} and s.period >= ${fromPeriod}
        order by s.period
      `
    : await sql<{ id: string; subject_label: string; room: string; period: number; class_name: string }>`
        select s.id, s.subject_label, s.room, s.period, c.name as class_name
        from schedule_slots s join school_classes c on c.id = s.class_id
        where s.teacher_id = ${where.teacherId ?? ""} and s.day_of_week = ${day}
        order by s.period
      `;
  return rows.map((row) => ({
    slotId: row.id,
    period: Number(row.period),
    subject: row.subject_label,
    className: row.class_name,
    room: row.room,
    date,
  }));
}

async function tasksFor(sql: Sql, classId: string, start: string, end: string): Promise<TodayTask[]> {
  const rows = await sql<{ title: string; kind: string; occurs_on: string | Date; subject_label: string | null }>`
    select p.title, p.kind, p.occurs_on, s.subject_label
    from planner_items p
    left join schedule_slots s on s.id = p.slot_id
    where p.class_id = ${classId} and p.occurs_on between ${start} and ${end} and p.kind in ('task', 'test')
    order by p.occurs_on, p.period
    limit 8
  `;
  return rows.map((row) => ({
    title: row.title,
    kind: row.kind === "test" ? "test" : "task",
    date: dayText(row.occurs_on),
    subject: row.subject_label ?? "",
  }));
}

async function gradesFor(sql: Sql, studentIds: string[]): Promise<(TodayGrade & { childId: string })[]> {
  if (studentIds.length === 0) return [];
  const rows = await sql<{ student_id: string; subject: string; score: number | string; max_score: number | string; assessed_on: string | Date }>`
    select e.student_id, sub.name as subject, e.score, a.max_score, a.assessed_on
    from score_entries e
    join assessments a on a.id = e.assessment_id
    join subjects sub on sub.id = a.subject_id
    where e.student_id = any(${studentIds}::text[]) and e.score is not null
      and (a.visible_on is null or a.visible_on <= current_date)
    order by a.assessed_on desc
    limit 8
  `;
  return rows.map((row) => ({
    childId: row.student_id,
    subject: row.subject,
    score: String(row.score),
    max: String(row.max_score),
    date: dayText(row.assessed_on),
  }));
}

export const getTodayBoard = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<TodayBoard> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const users = await sql<{ name: string }>`select name from "user" where id = ${context.userId} limit 1`;
    const ownName = users[0]?.name ?? "";
    const today = brusselsToday();
    const weekStart = mondayOf(today);
    const weekEnd = addDays(weekStart, 4);
    const periodNow = Math.min(9, Math.max(1, brusselsHour() - 7));
    const lens = await readLens(sql, context.userId);
    const unread = await unreadOf(sql, context.userId);

    if (lens?.kind === "student" || (!lens && (await sql<{ id: string }>`select id from students where user_id = ${context.userId} limit 1`)[0])) {
      const studentId = lens?.kind === "student" ? lens.personId : (await sql<{ id: string }>`select id from students where user_id = ${context.userId} limit 1`)[0]?.id ?? "";
      const pupil = await sql<{ first_name: string; last_name: string; class_id: string | null }>`
        select first_name, last_name, class_id from students where id = ${studentId} limit 1
      `;
      const classId = pupil[0]?.class_id ?? "";
      let next: TodayLesson | null = null;
      if (classId) {
        for (let offset = 0; offset < 8 && !next; offset += 1) {
          const date = addDays(today, offset);
          if (weekday(date) > 5) continue;
          const from = offset === 0 ? periodNow : 1;
          next = (await lessonsFor(sql, { classId }, date, from))[0] ?? null;
        }
      }
      const grades = await gradesFor(sql, studentId ? [studentId] : []);
      return {
        role: "student",
        name: pupil[0] ? `${pupil[0].first_name} ${pupil[0].last_name}` : lens?.name ?? ownName,
        next,
        tasks: classId ? await tasksFor(sql, classId, weekStart, weekEnd) : [],
        grades,
        unread,
      };
    }

    if (lens?.kind === "parent") {
      const child = lens.studentId
        ? await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
            select s.id, s.first_name, s.last_name, c.name as class_name
            from students s left join school_classes c on c.id = s.class_id
            where s.id = ${lens.studentId} limit 1
          `
        : [];
      const children: TodayChild[] = child[0] ? [{ id: child[0].id, name: `${child[0].first_name} ${child[0].last_name}`, className: child[0].class_name }] : [];
      return { role: "parent", name: lens.name, children, grades: await gradesFor(sql, children.map((item) => item.id)), unread };
    }

    let teacherId = "";
    let teacherName = "";
    if (lens?.kind === "teacher") {
      teacherId = lens.personId;
      teacherName = lens.name;
    } else if (!lens) {
      const row = (await sql<{ id: string; first_name: string; last_name: string }>`select id, first_name, last_name from teachers where user_id = ${context.userId} limit 1`)[0];
      if (row) {
        teacherId = row.id;
        teacherName = `${row.first_name} ${row.last_name}`;
      }
    }
    if (teacherId) {
      const lessons = await lessonsFor(sql, { teacherId }, today, 0);
      const extras = await sql<{ title: string; kind: string; period: number; class_name: string | null }>`
            select p.title, p.kind, p.period, c.name as class_name
            from planner_items p
            left join school_classes c on c.id = p.class_id
            where p.occurs_on = ${today} and p.kind in ('meeting', 'extra')
              and (p.teacher_id = ${teacherId} or exists (select 1 from planner_meeting_members m where m.item_id = p.id and m.teacher_id = ${teacherId}))
            order by p.period
            limit 8
          `;
      return {
        role: "teacher",
        name: teacherName,
        date: today,
        lessons,
        extras: extras.map((row) => ({
          title: row.kind === "meeting" ? "Vergadering" : "Extra",
          detail: `${row.title}${row.class_name ? ` · ${row.class_name}` : ""}${row.period ? ` · uur ${row.period}` : ""}`,
        })),
        unread,
      };
    }

    const kids = await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
      select distinct s.id, s.first_name, s.last_name, c.name as class_name
      from guardians g
      join students s on s.id = g.student_id
      left join school_classes c on c.id = s.class_id
      where g.user_id = ${context.userId}
      order by s.last_name
    `;
    if (kids.length > 0) {
      const children = kids.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}`, className: row.class_name }));
      return { role: "parent", name: ownName, children, grades: await gradesFor(sql, children.map((item) => item.id)), unread };
    }

    const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
    if (admin[0]) return { role: "admin", name: ownName, unread };
    return { role: "member", name: ownName };
  });
