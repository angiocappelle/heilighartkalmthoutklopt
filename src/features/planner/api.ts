import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { parseUntis } from "@/features/planner/parse-untis";
import type { ImportReport, OwnPlan, PlanCell, PlanDayItem, PlanHour, PlanMark, PlanTodo, PlannerWeek, SubjectColor, TimetableBoard } from "@/features/planner/types";
import { subjectKey, subjectPalette } from "@/features/planner/types";
import { parentFamily, readLens } from "@/features/preview/lens";
import { rebuildMailGroups } from "@/features/messages/groups-build";
import { ensureSchoolSchema } from "@/features/profile/schema";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { assertSafeUpload } from "@/lib/safe-file";

const dayLabel = ["", "Ma", "Di", "Wo", "Do", "Vr"];

type Viewer = {
  role: PlannerWeek["role"];
  teacherId: string | null;
  isAdmin: boolean;
  classId: string | null;
  className: string | null;
  studentId: string | null;
  children: { id: string; name: string; classId: string | null; className: string | null }[];
};

function iso(value: unknown): string | null {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

function mondayOf(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay();
  if (weekday === 6) {
    date.setUTCDate(date.getUTCDate() + 2);
    return date.toISOString().slice(0, 10);
  }
  if (weekday === 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    return date.toISOString().slice(0, 10);
  }
  const diff = 1 - weekday;
  date.setUTCDate(date.getUTCDate() + diff);
  return date.toISOString().slice(0, 10);
}

function addDays(isoDate: string, count: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + count)).toISOString().slice(0, 10);
}

function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(new Date());
}

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}

function linkOf(value: unknown): string {
  const link = plain(value, 400);
  if (!link) return "";
  if (!/^https?:\/\//i.test(link)) throw new Error("Een bijlage-link begint met http:// of https://.");
  return link;
}

function num(value: number | string | null): number {
  return typeof value === "number" ? value : Number(value ?? 0);
}

const linkedUsers = new Set<string>();

async function linkPeople(sql: Sql, userId: string) {
  if (linkedUsers.has(userId)) return;
  const users = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  const email = users[0]?.email?.toLowerCase() ?? "";
  if (!email) return;
  await sql`update students set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  await sql`update teachers set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  await sql`update guardians set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  linkedUsers.add(userId);
}

async function readViewer(sql: Sql, userId: string): Promise<Viewer> {
  await linkPeople(sql, userId);
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const teachers = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  const students = await sql<{ id: string; class_id: string | null; class_name: string | null }>`
    select s.id, s.class_id, c.name as class_name from students s
    left join school_classes c on c.id = s.class_id
    where s.user_id = ${userId} limit 1
  `;
  const children = await sql<{ id: string; first_name: string; last_name: string; class_id: string | null; class_name: string | null }>`
    select distinct s.id, s.first_name, s.last_name, s.class_id, c.name as class_name
    from guardians g
    join students s on s.id = g.student_id
    left join school_classes c on c.id = s.class_id
    where g.user_id = ${userId}
    order by s.last_name, s.first_name
  `;
  const isAdmin = Boolean(admin[0]);
  const teacherId = teachers[0]?.id ?? null;
  const student = students[0];
  const kids = children.map((row) => ({
    id: row.id,
    name: `${row.first_name} ${row.last_name}`,
    classId: row.class_id,
    className: row.class_name,
  }));
  const role: Viewer["role"] = isAdmin ? "admin" : teacherId ? "teacher" : student ? "student" : kids.length ? "parent" : "member";
  const lens = await readLens(sql, userId);
  if (lens?.kind === "student") {
    const rows = await sql<{ class_id: string | null; class_name: string | null }>`
      select s.class_id, c.name as class_name from students s
      left join school_classes c on c.id = s.class_id
      where s.id = ${lens.personId} limit 1
    `;
    return { role: "student", teacherId: null, isAdmin: false, studentId: lens.personId, classId: rows[0]?.class_id ?? null, className: rows[0]?.class_name ?? null, children: [] };
  }
  if (lens?.kind === "teacher") {
    return { role: "teacher", teacherId: lens.personId, isAdmin: false, studentId: null, classId: null, className: null, children: [] };
  }
  if (lens?.kind === "parent") {
    const rows = await parentFamily(sql, lens);
    return {
      role: "parent",
      teacherId: null,
      isAdmin: false,
      studentId: null,
      classId: null,
      className: null,
      children: rows.map((person) => ({
        id: person.id,
        name: `${person.first_name} ${person.last_name}`,
        classId: person.class_id,
        className: person.class_name,
      })),
    };
  }
  return {
    role,
    teacherId,
    isAdmin,
    studentId: student?.id ?? null,
    classId: student?.class_id ?? null,
    className: student?.class_name ?? null,
    children: kids,
  };
}

async function feedPath(sql: Sql, userId: string): Promise<string> {
  const rows = await sql<{ feed_token: string | null }>`select feed_token from user_settings where user_id = ${userId}`;
  let token = rows[0]?.feed_token ?? "";
  if (!token) {
    token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, "");
    await sql`
      insert into user_settings (user_id, feed_token) values (${userId}, ${token})
      on conflict (user_id) do update set feed_token = coalesce(user_settings.feed_token, excluded.feed_token)
    `;
    const again = await sql<{ feed_token: string }>`select feed_token from user_settings where user_id = ${userId}`;
    token = again[0]?.feed_token ?? token;
  }
  return `/api/planner/${token}`;
}

export const refreshFeed = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, "");
    await sql`
      insert into user_settings (user_id, feed_token) values (${context.userId}, ${token})
      on conflict (user_id) do update set feed_token = excluded.feed_token
    `;
    return `/api/planner/${token}`;
  });

let rosterCache: { at: number; classes: { id: string; name: string }[]; teachers: { id: string; first_name: string; last_name: string }[] } | null = null;

async function staffRoster(sql: Sql) {
  if (rosterCache && Date.now() - rosterCache.at < 60_000) return rosterCache;
  const classes = await sql<{ id: string; name: string }>`select id, name from school_classes where closed_on = '' order by name`;
  const teachers = await sql<{ id: string; first_name: string; last_name: string }>`select id, first_name, last_name from teachers order by last_name, first_name`;
  rosterCache = { at: Date.now(), classes, teachers };
  return rosterCache;
}

export const getPlannerWeek = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { weekStart?: string; childId?: string; classId?: string; teacherId?: string } | undefined) => ({
    weekStart: mondayOf(iso(input?.weekStart) ?? todayIso()),
    childId: typeof input?.childId === "string" ? input.childId : "",
    classId: typeof input?.classId === "string" ? input.classId : "",
    teacherId: typeof input?.teacherId === "string" ? input.teacherId : "",
  }))
  .handler(async ({ context, data }): Promise<PlannerWeek> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const staff = viewer.role === "admin" || viewer.role === "teacher";
    const roster = staff ? await staffRoster(sql) : { classes: [], teachers: [] };
    const classes = roster.classes;
    const teachers = roster.teachers;
    const child = viewer.children.find((item) => item.id === data.childId) ?? viewer.children[0] ?? null;
    let classId = "";
    let browseTeacher = "";
    if (viewer.role === "student") classId = viewer.classId ?? "";
    else if (viewer.role === "parent") classId = child?.classId ?? "";
    else if (data.classId && classes.some((item) => item.id === data.classId)) classId = data.classId;
    else if (data.teacherId && teachers.some((item) => item.id === data.teacherId) && data.teacherId !== viewer.teacherId) browseTeacher = data.teacherId;
    else if (!viewer.teacherId && classes[0]) classId = classes[0].id;
    const showMine = staff && !classId && !browseTeacher && Boolean(viewer.teacherId);
    const slotTeacher = browseTeacher || (showMine ? viewer.teacherId : "");

    const slots = classId
      ? await sql<SlotRow>`
          select s.id, s.class_id, c.name as class_name, s.subject_id, s.subject_label, s.teacher_label, s.teacher_id, s.room, s.day_of_week, s.period
          from schedule_slots s join school_classes c on c.id = s.class_id
          where s.class_id = ${classId}
          order by s.day_of_week, s.period
        `
      : slotTeacher
        ? await sql<SlotRow>`
            select s.id, s.class_id, c.name as class_name, s.subject_id, s.subject_label, s.teacher_label, s.teacher_id, s.room, s.day_of_week, s.period
            from schedule_slots s join school_classes c on c.id = s.class_id
            where s.teacher_id = ${slotTeacher}
            order by s.day_of_week, s.period
          `
        : [];

    const end = addDays(data.weekStart, 4);
    const slotIds = slots.map((slot) => slot.id);
    const items = slotIds.length
      ? await sql<ItemRow>`
          select p.id, p.kind, p.scale, p.slot_id, p.title, p.body, p.topic, p.homework, p.link_url, p.occurs_on::text as occurs_on,
            (select f.name from planner_files f where f.item_id = p.id limit 1) as file_name
          from planner_items p
          where p.occurs_on between ${data.weekStart} and ${end}
            and p.slot_id = any(${slotIds}::text[])
        `
      : [];
    const bySlot = new Map<string, ItemRow[]>();
    for (const item of items) {
      if (!item.slot_id) continue;
      const list = bySlot.get(item.slot_id) ?? [];
      list.push(item);
      bySlot.set(item.slot_id, list);
    }
    const maxPeriod = slots.reduce((max, slot) => Math.max(max, slot.period), 0);
    const cells: PlanCell[] = slots.map((slot) => {
      const mine = (bySlot.get(slot.id) ?? []).filter((item) => {
        const date = addDays(data.weekStart, slot.day_of_week - 1);
        return String(item.occurs_on).slice(0, 10) === date;
      });
      const lesson = mine.find((item) => item.kind === "lesson") ?? null;
      const marks: PlanMark[] = mine
        .filter((item) => item.kind === "task" || item.kind === "test")
        .map((item) => ({
          id: item.id,
          kind: item.kind as "task" | "test",
          scale: scaleOf(item.scale),
          title: item.title,
          body: item.body,
          linkUrl: item.link_url,
          fileName: item.file_name,
        }));
      return {
        slotId: slot.id,
        classId: slot.class_id,
        className: slot.class_name,
        subjectId: slot.subject_id ?? "",
        subject: slot.subject_label,
        teacher: slot.teacher_label,
        room: slot.room,
        day: slot.day_of_week,
        period: slot.period,
        canEdit: (viewer.role === "admin" || viewer.role === "teacher") && (viewer.role === "admin" || slot.teacher_id === viewer.teacherId),
        topic: lesson?.topic || lesson?.title || "",
        homework: lesson?.homework || "",
        linkUrl: lesson?.link_url || "",
        lessonId: lesson?.id ?? null,
        fileName: lesson?.file_name ?? null,
        marks,
      };
    });
    if (slots.length > 0) {
      const briefs = await sql<{ slot_id: string; occurs_on: string; pupil_text: string }>`
        select slot_id, occurs_on::text as occurs_on, pupil_text
        from lesson_briefs
        where occurs_on between ${data.weekStart} and ${end}
          and slot_id = any(${slots.map((slot) => slot.id)})
          and pupil_text <> ''
      `;
      const byBrief = new Map(briefs.map((row) => [`${row.slot_id}|${String(row.occurs_on).slice(0, 10)}`, row.pupil_text]));
      for (const cell of cells) {
        if (cell.topic.trim()) continue;
        const text = byBrief.get(`${cell.slotId}|${addDays(data.weekStart, cell.day - 1)}`);
        const line = text?.split("\n").map((part) => part.trim()).find(Boolean) ?? "";
        if (line) cell.topic = line.slice(0, 200);
      }
    }
    const hourRows = classId
      ? await sql<{ class_name: string; subject_label: string; hours: number | string }>`
          select c.name as class_name, s.subject_label, count(*) as hours
          from schedule_slots s join school_classes c on c.id = s.class_id
          where s.class_id = ${classId}
          group by c.name, s.subject_label
          order by s.subject_label
        `
      : slotTeacher
        ? await sql<{ class_name: string; subject_label: string; hours: number | string }>`
            select c.name as class_name, s.subject_label, count(*) as hours
            from schedule_slots s join school_classes c on c.id = s.class_id
            where s.teacher_id = ${slotTeacher}
            group by c.name, s.subject_label
            order by c.name, s.subject_label
          `
        : [];
    const viewed = teachers.find((item) => item.id === browseTeacher);
    const dayItems = await dayItemsFor(sql, {
      weekStart: data.weekStart,
      end,
      classId,
      browseTeacher,
      focusTeacher: browseTeacher || viewer.teacherId || "",
      userId: context.userId,
      role: viewer.role,
      childId: child?.id ?? "",
      studentId: viewer.role === "parent" ? (child?.id ?? "") : (viewer.studentId ?? ""),
    });
    const colorRows = await sql<{ subject_key: string; color: string }>`
      select subject_key, color from subject_colors where user_id = ${context.userId}
    `;
    const colors: SubjectColor[] = colorRows
      .filter((row) => (subjectPalette as readonly string[]).includes(row.color))
      .map((row) => ({ subject: row.subject_key, color: row.color }));
    const itemPeriod = dayItems.reduce((max, item) => Math.max(max, item.period), 0);

    return {
      role: viewer.role,
      weekStart: data.weekStart,
      days: [1, 2, 3, 4, 5].map((day) => ({
        day,
        date: addDays(data.weekStart, day - 1),
        label: dayLabel[day],
      })),
      periods: Array.from({ length: Math.max(maxPeriod, itemPeriod, 8) }, (_, index) => index + 1),
      cells,
      dayItems,
      colors,
      canPlan: !browseTeacher && (viewer.role === "teacher" || viewer.role === "admin"),
      hours: hourRows.map((row) => ({ className: row.class_name, subject: row.subject_label, hours: num(row.hours) })),
      classes,
      teachers: teachers.map((item) => ({ id: item.id, name: `${item.first_name} ${item.last_name}` })),
      children: viewer.children.map((item) => ({ id: item.id, name: item.name, className: item.className })),
      activeClassId: classId,
      activeTeacherId: browseTeacher,
      viewName: classId ? classes.find((item) => item.id === classId)?.name ?? "" : viewed ? viewed.first_name + " " + viewed.last_name : "",
      activeChildId: child?.id ?? "",
      ownsLessons: Boolean(viewer.teacherId),
      feedPath: await feedPath(sql, context.userId),
    };
  });

function scaleOf(value: string): PlanMark["scale"] {
  if (value === "small" || value === "large" || value === "exam" || value === "material") return value;
  return "";
}

function periodFromTime(value: string): number {
  const match = /^(\d{1,2})/.exec(value.trim());
  if (!match) return 0;
  const hour = Number(match[1]);
  if (hour < 8 || hour > 18) return 0;
  return Math.min(12, hour - 7);
}

function asPeriod(value: number | string | null | undefined): number {
  const period = num(value ?? 0);
  if (!Number.isInteger(period) || period < 0 || period > 12) return 0;
  return period;
}

async function dayItemsFor(
  sql: Sql,
  scope: {
    weekStart: string;
    end: string;
    classId: string;
    browseTeacher: string;
    focusTeacher: string;
    userId: string;
    role: PlannerWeek["role"];
    childId: string;
    studentId: string;
  },
): Promise<PlanDayItem[]> {
  let ownerUserId = scope.userId;
  if (scope.browseTeacher) {
    const linked = await sql<{ user_id: string | null }>`select user_id from teachers where id = ${scope.browseTeacher} limit 1`;
    ownerUserId = linked[0]?.user_id ?? "";
  } else if (scope.role === "parent" && scope.childId) {
    const linked = await sql<{ user_id: string | null }>`select user_id from students where id = ${scope.childId} limit 1`;
    ownerUserId = linked[0]?.user_id ?? "";
  }
  const personal = ownerUserId
    ? await sql<{ id: string; title: string; scale: string; occurs_on: string | null; period: number | string | null }>`
        select id, title, scale, occurs_on::text as occurs_on, period
        from planner_items
        where audience = 'personal' and owner_user_id = ${ownerUserId}
          and occurs_on between ${scope.weekStart} and ${scope.end}
      `
    : [];
  const meetings = scope.focusTeacher
    ? await sql<{ id: string; title: string; body: string; topic: string; occurs_on: string | null; period: number | string | null; created_by: string }>`
        select p.id, p.title, p.body, p.topic, p.occurs_on::text as occurs_on, p.period, p.created_by
        from planner_items p
        join planner_meeting_members m on m.item_id = p.id
        where m.teacher_id = ${scope.focusTeacher}
          and p.occurs_on between ${scope.weekStart} and ${scope.end}
      `
    : !scope.browseTeacher && scope.role === "admin"
      ? await sql<{ id: string; title: string; body: string; topic: string; occurs_on: string | null; period: number | string | null; created_by: string }>`
          select id, title, body, topic, occurs_on::text as occurs_on, period, created_by
          from planner_items
          where audience = 'meeting' and created_by = ${scope.userId}
            and occurs_on between ${scope.weekStart} and ${scope.end}
        `
      : [];
  const pupilId = scope.role === "student" || scope.role === "parent" ? scope.studentId : "";
  const pupils = await sql<{ id: string; title: string; body: string; topic: string; occurs_on: string | null; period: number | string | null; created_by: string; names: string | null }>`
    select p.id, p.title, p.body, p.topic, p.occurs_on::text as occurs_on, p.period, p.created_by,
      case when ${scope.role} in ('teacher', 'admin') then (
        select string_agg(s.first_name || ' ' || s.last_name, ', ' order by s.last_name)
        from planner_pupil_members m
        join students s on s.id = m.student_id
        where m.item_id = p.id
      ) else '' end as names
    from planner_items p
    where p.audience = 'pupils'
      and p.occurs_on between ${scope.weekStart} and ${scope.end}
      and (
        (${scope.role} in ('teacher', 'admin') and ${scope.focusTeacher} <> '' and p.teacher_id = ${scope.focusTeacher})
        or (${scope.role} in ('teacher', 'admin') and ${scope.focusTeacher} = '' and p.created_by = ${scope.userId})
        or (${pupilId} <> '' and exists (
          select 1 from planner_pupil_members m where m.item_id = p.id and m.student_id = ${pupilId}
        ))
      )
  `;
  const extras = await sql<{ id: string; title: string; occurs_on: string | null; period: number | string | null; created_by: string; class_name: string | null }>`
    select p.id, p.title, p.occurs_on::text as occurs_on, p.period, p.created_by, c.name as class_name
    from planner_items p
    left join school_classes c on c.id = p.class_id
    where p.kind = 'extra'
      and p.occurs_on between ${scope.weekStart} and ${scope.end}
      and (
        (${scope.classId} <> '' and p.class_id = ${scope.classId})
        or (${scope.classId} = '' and ${scope.focusTeacher} <> '' and p.teacher_id = ${scope.focusTeacher})
        or (${scope.classId} = '' and ${scope.focusTeacher} = '' and p.created_by = ${scope.userId})
      )
  `;
  const writable = !scope.browseTeacher && scope.role !== "parent";
  const items: PlanDayItem[] = [
    ...personal.map((row) => ({
      id: row.id,
      date: String(row.occurs_on ?? "").slice(0, 10),
      period: asPeriod(row.period),
      title: row.title,
      detail: row.scale === "material" ? "Niet vergeten" : "To do",
      tone: (row.scale === "material" ? "remind" : "personal") as PlanDayItem["tone"],
      mine: writable && ownerUserId === scope.userId,
      subject: "",
    })),
    ...meetings.map((row) => {
      const stored = asPeriod(row.period);
      return {
        id: row.id,
        date: String(row.occurs_on ?? "").slice(0, 10),
        period: stored || periodFromTime(row.topic),
        title: row.title,
        detail: [row.topic, row.body].filter(Boolean).join(" · "),
        tone: "meeting" as const,
        mine: writable && row.created_by === scope.userId,
        subject: "",
      };
    }),
    ...pupils.map((row) => {
      const stored = asPeriod(row.period);
      const names = scope.role === "teacher" || scope.role === "admin" ? row.names ?? "" : "";
      return {
        id: row.id,
        date: String(row.occurs_on ?? "").slice(0, 10),
        period: stored || periodFromTime(row.topic),
        title: row.title,
        detail: names || row.body || "Alleen voor jou",
        tone: "pupil" as const,
        mine: writable && row.created_by === scope.userId,
        subject: "",
      };
    }),
    ...extras.map((row) => ({
      id: row.id,
      date: String(row.occurs_on ?? "").slice(0, 10),
      period: asPeriod(row.period) || 1,
      title: row.title,
      detail: row.class_name ? `Extra les · ${row.class_name}` : "Extra les",
      tone: "extra" as const,
      mine: writable && row.created_by === scope.userId,
      subject: "",
    })),
  ];
  const seen = new Set<string>();
  return items.filter((item) => item.date && !seen.has(item.id) && seen.add(item.id));
}

type SlotRow = {
  id: string;
  class_id: string;
  class_name: string;
  subject_id: string | null;
  subject_label: string;
  teacher_label: string;
  teacher_id: string | null;
  room: string;
  day_of_week: number;
  period: number;
};

type ItemRow = {
  id: string;
  kind: string;
  scale: string;
  slot_id: string | null;
  title: string;
  body: string;
  topic: string;
  homework: string;
  link_url: string;
  occurs_on: string;
  file_name: string | null;
};

export const searchPlanner = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((query: string) => (typeof query === "string" ? query.trim().slice(0, 40) : ""))
  .handler(async ({ context, data }) => {
    const empty = { students: [] as { id: string; name: string; classId: string; className: string }[], classes: [] as { id: string; name: string }[], teachers: [] as { id: string; name: string }[] };
    if (data.length < 2) return empty;
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    if (viewer.role !== "admin" && viewer.role !== "teacher") return empty;
    const like = `%${data}%`;
    const students = await sql<{ id: string; first_name: string; last_name: string; class_id: string | null; class_name: string | null }>`
      select s.id, s.first_name, s.last_name, s.class_id, c.name as class_name
      from students s left join school_classes c on c.id = s.class_id
      where s.first_name || ' ' || s.last_name ilike ${like}
      order by s.last_name limit 8
    `;
    const classes = await sql<{ id: string; name: string }>`
      select id, name from school_classes where closed_on = '' and name ilike ${like} order by name limit 8
    `;
    const teachers = await sql<{ id: string; first_name: string; last_name: string }>`
      select id, first_name, last_name from teachers
      where first_name || ' ' || last_name ilike ${like} or code ilike ${like}
      order by last_name limit 8
    `;
    return {
      students: students.filter((row) => row.class_id).map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}`, classId: row.class_id ?? "", className: row.class_name ?? "" })),
      classes,
      teachers: teachers.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}` })),
    };
  });

export const importUntis = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((text: string) => {
    if (typeof text !== "string" || text.length < 2 || text.length > 500_000) throw new Error("Het roosterbestand is leeg of te groot.");
    return text;
  })
  .handler(async ({ context, data }): Promise<ImportReport> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const parsed = parseUntis(data);
    const classes = await sql<{ id: string; name: string }>`select id, name from school_classes where closed_on = ''`;
    const teachers = await sql<{ id: string; first_name: string; last_name: string; code: string }>`select id, first_name, last_name, code from teachers`;
    const subjects = await sql<{ id: string; name: string }>`select id, name from subjects`;
    const classByName = new Map(classes.map((row) => [fold(row.name), row]));
    const subjectByName = new Map(subjects.map((row) => [fold(row.name), row.id]));
    const conflicts: string[] = [];
    const unmatchedClasses = new Set<string>();
    const unmatchedTeachers = new Set<string>();
    const seenClass = new Set<string>();
    const seenTeacher = new Set<string>();
    const seenRoom = new Set<string>();
    const accepted: { classId: string; subjectId: string; teacherId: string | null; subject: string; teacher: string; room: string; day: number; period: number }[] = [];

    for (const row of parsed.rows) {
      const schoolClass = classByName.get(fold(row.className));
      if (!schoolClass) {
        unmatchedClasses.add(row.className);
        continue;
      }
      const teacher = matchTeacher(teachers, row.teacherCode);
      if (row.teacherCode && !teacher) unmatchedTeachers.add(row.teacherCode);
      const classKey = `${schoolClass.id}|${row.day}|${row.period}`;
      const teacherKey = teacher ? `${teacher.id}|${row.day}|${row.period}` : "";
      const roomKey = row.room ? `${fold(row.room)}|${row.day}|${row.period}` : "";
      if (seenClass.has(classKey) || (teacherKey && seenTeacher.has(teacherKey)) || (roomKey && seenRoom.has(roomKey))) {
        conflicts.push(`${row.className} ${dayLabel[row.day]} uur ${row.period}: ${row.subject} botst met een eerdere les.`);
        continue;
      }
      seenClass.add(classKey);
      if (teacherKey) seenTeacher.add(teacherKey);
      if (roomKey) seenRoom.add(roomKey);
      let subjectId = subjectByName.get(fold(row.subject));
      if (!subjectId) {
        subjectId = crypto.randomUUID();
        await sql`insert into subjects (id, name) values (${subjectId}, ${row.subject})`;
        subjectByName.set(fold(row.subject), subjectId);
      }
      accepted.push({
        classId: schoolClass.id,
        subjectId,
        teacherId: teacher?.id ?? null,
        subject: row.subject,
        teacher: row.teacherCode,
        room: row.room,
        day: row.day,
        period: row.period,
      });
    }

    const classIds = [...new Set(accepted.map((row) => row.classId))];
    const existing = classIds.length === 0 ? [] : await sql<{ id: string; class_id: string; subject_label: string; day_of_week: number; period: number }>`
      select id, class_id, subject_label, day_of_week, period from schedule_slots where class_id = any(${classIds})
    `;
    const pool = existing.map((row) => ({ ...row, used: false }));
    let kept = 0;
    for (const row of accepted) {
      const exact = pool.find((slot) => !slot.used && slot.class_id === row.classId && Number(slot.day_of_week) === row.day && Number(slot.period) === row.period);
      const moved = exact ?? pool.find((slot) => !slot.used && slot.class_id === row.classId && fold(slot.subject_label) === fold(row.subject));
      if (moved) {
        moved.used = true;
        kept += 1;
        await sql`
          update schedule_slots
          set subject_id = ${row.subjectId}, teacher_id = ${row.teacherId}, subject_label = ${row.subject},
              teacher_label = ${row.teacher}, room = ${row.room}, day_of_week = ${row.day}, period = ${row.period}
          where id = ${moved.id}
        `;
      } else {
        await sql`
          insert into schedule_slots (id, class_id, subject_id, teacher_id, subject_label, teacher_label, room, day_of_week, period)
          values (${crypto.randomUUID()}, ${row.classId}, ${row.subjectId}, ${row.teacherId}, ${row.subject}, ${row.teacher}, ${row.room}, ${row.day}, ${row.period})
        `;
      }
      if (row.teacherId) await linkSubject(sql, row.teacherId, row.subjectId, row.classId);
    }
    for (const slot of pool) {
      if (!slot.used) await sql`delete from schedule_slots where id = ${slot.id}`;
    }
    const hours = new Map<string, PlanHour>();
    for (const row of accepted) {
      const key = `${row.classId}|${row.subject}`;
      const current = hours.get(key);
      const className = classes.find((item) => item.id === row.classId)?.name ?? "";
      hours.set(key, { className, subject: row.subject, hours: (current?.hours ?? 0) + 1 });
    }
    await rebuildMailGroups(sql);
    try {
      const { syncRosterRooms } = await import("@/features/reservations/api");
      await syncRosterRooms(sql);
    } catch {
      /* het rooster staat er, ook als een lokaal niet meteen gekoppeld raakt */
    }
    return {
      imported: accepted.length,
      kept,
      classes: classIds.length,
      conflicts: [...conflicts, ...parsed.issues.map((issue) => `Regel ${issue.line}: ${issue.message}`)].slice(0, 30),
      unmatchedClasses: [...unmatchedClasses],
      unmatchedTeachers: [...unmatchedTeachers],
      hours: [...hours.values()].sort((a, b) => a.className.localeCompare(b.className, "nl") || a.subject.localeCompare(b.subject, "nl")),
    };
  });

async function linkSubject(sql: Sql, teacherId: string, subjectId: string, classId: string) {
  const existing = await sql<{ id: string }>`select id from teacher_subjects where teacher_id = ${teacherId} and subject_id = ${subjectId} limit 1`;
  const id = existing[0]?.id ?? crypto.randomUUID();
  if (!existing[0]) await sql`insert into teacher_subjects (id, teacher_id, subject_id) values (${id}, ${teacherId}, ${subjectId})`;
  await sql`
    insert into teacher_subject_classes (teacher_subject_id, class_id) values (${id}, ${classId})
    on conflict (teacher_subject_id, class_id) do nothing
  `;
}

function matchTeacher(teachers: { id: string; first_name: string; last_name: string; code: string }[], code: string) {
  const needle = fold(code);
  if (!needle) return null;
  const byCode = teachers.filter((teacher) => fold(teacher.code) === needle);
  if (byCode.length === 1) return byCode[0];
  const byName = teachers.filter((teacher) => {
    const initials = `${teacher.first_name[0] ?? ""}${teacher.last_name[0] ?? ""}`;
    return fold(teacher.last_name) === needle || fold(`${teacher.first_name} ${teacher.last_name}`) === needle || fold(initials) === needle;
  });
  return byName.length === 1 ? byName[0] : null;
}

function fold(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

async function editableSlot(sql: Sql, userId: string, slotId: string) {
  const viewer = await readViewer(sql, userId);
  const slots = await sql<{ id: string; class_id: string; teacher_id: string | null; subject_label: string }>`
    select id, class_id, teacher_id, subject_label from schedule_slots where id = ${slotId} limit 1
  `;
  const slot = slots[0];
  if (!slot) throw new Error("Dit lesuur bestaat niet.");
  if (!viewer.isAdmin && slot.teacher_id !== viewer.teacherId) throw new Error("Enkel de leerkracht van dit uur kan dit invullen.");
  return { viewer, slot };
}

export const saveLesson = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { slotId: string; occursOn: string; topic: string; homework: string; linkUrl: string; fileName?: string; fileMime?: string; fileBase64?: string }) => ({
    slotId: input.slotId,
    occursOn: iso(input.occursOn) ?? "",
    topic: plain(input.topic, 200),
    homework: plain(input.homework, 2000),
    linkUrl: linkOf(input.linkUrl),
    file: fileOf(input.fileName, input.fileMime, input.fileBase64),
  }))
  .handler(async ({ context, data }) => {
    if (!data.occursOn || !data.slotId) throw new Error("Lesuur ontbreekt.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const { slot } = await editableSlot(sql, context.userId, data.slotId);
    const found = await sql<{ id: string }>`
      select id from planner_items where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} and kind = 'lesson' limit 1
    `;
    const id = found[0]?.id ?? crypto.randomUUID();
    if (found[0]) {
      await sql`
        update planner_items
        set title = ${data.topic || slot.subject_label}, topic = ${data.topic}, homework = ${data.homework}, link_url = ${data.linkUrl}, body = ${data.homework}
        where id = ${id}
      `;
    } else {
      await sql`
        insert into planner_items (id, class_id, title, body, due_on, created_by, kind, slot_id, occurs_on, topic, homework, link_url, teacher_id)
        values (${id}, ${slot.class_id}, ${data.topic || slot.subject_label}, ${data.homework}, ${data.occursOn}, ${context.userId}, 'lesson', ${data.slotId}, ${data.occursOn}, ${data.topic}, ${data.homework}, ${data.linkUrl}, ${slot.teacher_id})
      `;
    }
    if (data.file) await storeFile(sql, id, data.file);
  });

export const saveAssessment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { slotId: string; occursOn: string; kind: string; scale?: string; title: string; body: string; linkUrl: string; fileName?: string; fileMime?: string; fileBase64?: string; goalIds?: string[] }) => {
    if (input.kind !== "task" && input.kind !== "test") throw new Error("Kies een taak of een toets.");
    const scale = scaleOf(typeof input.scale === "string" ? input.scale : "");
    if ((scale === "small" || scale === "large" || scale === "exam") && input.kind !== "test") throw new Error("Kies de soort opnieuw.");
    if (scale === "material" && input.kind !== "task") throw new Error("Kies de soort opnieuw.");
    const title = plain(input.title, 160);
    if (title.length < 2) throw new Error("Geef de taak of toets een naam.");
    return {
      slotId: input.slotId,
      occursOn: iso(input.occursOn) ?? "",
      kind: input.kind,
      scale,
      title,
      body: plain(input.body, 2000),
      linkUrl: linkOf(input.linkUrl),
      file: fileOf(input.fileName, input.fileMime, input.fileBase64),
      goalIds: Array.isArray(input.goalIds) ? input.goalIds.filter((id) => typeof id === "string").slice(0, 24) : [],
    };
  })
  .handler(async ({ context, data }) => {
    if (!data.occursOn || !data.slotId) throw new Error("Lesuur ontbreekt.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const { slot } = await editableSlot(sql, context.userId, data.slotId);
    const id = crypto.randomUUID();
    await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by, kind, scale, slot_id, occurs_on, topic, homework, link_url, teacher_id)
      values (${id}, ${slot.class_id}, ${data.title}, ${data.body}, ${data.occursOn}, ${context.userId}, ${data.kind}, ${data.scale}, ${data.slotId}, ${data.occursOn}, '', ${data.body}, ${data.linkUrl}, ${slot.teacher_id})
    `;
    if (data.file) await storeFile(sql, id, data.file);
    if (data.goalIds.length > 0) {
      const { contextForSlot, resolveGoalStamps } = await import("@/features/lessons/plan-use");
      const lesson = await contextForSlot(sql, data.slotId);
      if (lesson) {
        const stamps = await resolveGoalStamps(sql, lesson, data.goalIds, "throw");
        for (const snap of stamps) {
          await sql`insert into item_goals (item_id, goal_id, plan_id, plan_version) values (${id}, ${snap.id}, ${snap.planId}, ${snap.version}) on conflict do nothing`;
        }
      }
    }
    const { notifyAgenda } = await import("@/features/profile/notify");
    await notifyAgenda(sql, {
      classId: slot.class_id,
      actorId: context.userId,
      kind: data.kind === "test" ? "test" : "task",
      title: data.title,
      subjectLabel: slot.subject_label,
      date: data.occursOn,
    }).catch(() => undefined);
    return { id };
  });

export const updateAssessment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; slotId: string; occursOn: string; kind: string; scale?: string; title: string; body: string; linkUrl: string }) => {
    if (typeof input.id !== "string" || input.id.length < 8) throw new Error("Die taak staat er niet.");
    if (input.kind !== "task" && input.kind !== "test") throw new Error("Kies een taak of een toets.");
    const scale = scaleOf(typeof input.scale === "string" ? input.scale : "");
    const title = plain(input.title, 160);
    if (title.length < 2) throw new Error("Geef de taak of toets een naam.");
    return {
      id: input.id,
      slotId: input.slotId,
      occursOn: iso(input.occursOn) ?? "",
      kind: input.kind as "task" | "test",
      scale,
      title,
      body: plain(input.body, 2000),
      linkUrl: linkOf(input.linkUrl),
    };
  })
  .handler(async ({ context, data }) => {
    if (!data.occursOn || !data.slotId) throw new Error("Lesuur ontbreekt.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await editableSlot(sql, context.userId, data.slotId);
    const rows = await sql<{ id: string }>`
      select id from planner_items
      where id = ${data.id} and slot_id = ${data.slotId} and occurs_on = ${data.occursOn} and kind in ('task', 'test')
      limit 1
    `;
    if (!rows[0]) throw new Error("Die taak staat niet op dit uur.");
    await sql`
      update planner_items
      set title = ${data.title}, body = ${data.body}, homework = ${data.body}, kind = ${data.kind}, scale = ${data.scale}, link_url = ${data.linkUrl}
      where id = ${data.id}
    `;
    return { id: data.id };
  });

export const deleteAssessment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; slotId: string }) => {
    if (typeof input.id !== "string" || input.id.length < 8) throw new Error("Die taak staat er niet.");
    return { id: input.id, slotId: plain(input.slotId, 80) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await editableSlot(sql, context.userId, data.slotId);
    const rows = await sql<{ id: string }>`
      select id from planner_items
      where id = ${data.id} and slot_id = ${data.slotId} and kind in ('task', 'test')
      limit 1
    `;
    if (!rows[0]) throw new Error("Die taak staat niet op dit uur.");
    await sql`delete from item_goals where item_id = ${data.id}`;
    await sql`delete from planner_files where item_id = ${data.id}`;
    await sql`delete from planner_items where id = ${data.id}`;
  });

function fileOf(name: unknown, mime: unknown, content: unknown): { name: string; mime: string; content: string } | null {
  if (typeof content !== "string" || !content) return null;
  const raw = content.includes(",") ? content.slice(content.indexOf(",") + 1) : content;
  const cleanName = plain(name, 120) || "bijlage";
  const cleanMime = plain(mime, 120);
  return assertSafeUpload(cleanName, cleanMime, raw);
}

async function storeFile(sql: Sql, itemId: string, file: { name: string; mime: string; content: string }) {
  await sql`delete from planner_files where item_id = ${itemId}`;
  await sql`
    insert into planner_files (id, item_id, name, mime, content)
    values (${crypto.randomUUID()}, ${itemId}, ${file.name}, ${file.mime}, ${file.content})
  `;
}

export const getPlannerFile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    if (typeof id !== "string" || id.length < 8) throw new Error("Bijlage ontbreekt.");
    return id;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const rows = await sql<{ name: string; mime: string; content: string; class_id: string; teacher_id: string | null }>`
      select f.name, f.mime, f.content, p.class_id, p.teacher_id
      from planner_files f
      join planner_items p on p.id = f.item_id
      where p.id = ${data}
      limit 1
    `;
    const file = rows[0];
    if (!file) throw new Error("Bijlage niet gevonden.");
    const allowed = viewer.isAdmin
      || file.teacher_id === viewer.teacherId
      || file.class_id === viewer.classId
      || viewer.children.some((child) => child.classId === file.class_id);
    if (!allowed) throw new Error("Je mag deze bijlage niet openen.");
    return { name: file.name, mime: file.mime, content: file.content };
  });

export const getPlannerTodos = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { childId?: string; classId?: string } | undefined) => ({
    childId: typeof input?.childId === "string" ? input.childId : "",
    classId: typeof input?.classId === "string" ? input.classId : "",
  }))
  .handler(async ({ context, data }): Promise<PlanTodo[]> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    let classId = "";
    let ownerUserId = context.userId;
    if (viewer.role === "student") classId = viewer.classId ?? "";
    else if (viewer.role === "parent") {
      const child = viewer.children.find((item) => item.id === data.childId) ?? viewer.children[0];
      classId = child?.classId ?? "";
      if (child) {
        const users = await sql<{ user_id: string | null }>`select user_id from students where id = ${child.id} limit 1`;
        ownerUserId = users[0]?.user_id ?? "";
      }
    } else if (!viewer.teacherId) classId = data.classId;
    const school = await sql<{ id: string; title: string; kind: string; scale: string; occurs_on: string | null; class_name: string | null }>`
      select p.id, p.title, p.kind, p.scale, coalesce(p.occurs_on, p.due_on)::text as occurs_on, c.name as class_name
      from planner_items p
      left join school_classes c on c.id = p.class_id
      where coalesce(p.audience, 'class') = 'class'
        and p.kind in ('task', 'test')
        and coalesce(p.occurs_on, p.due_on) between current_date and current_date + 70
        and (
          (${classId} <> '' and p.class_id = ${classId})
          or (${viewer.teacherId}::text is not null and p.teacher_id = ${viewer.teacherId} and ${viewer.role} <> 'parent' and ${viewer.role} <> 'student')
        )
      order by 5, p.title
    `;
    const personal = ownerUserId
      ? await sql<{ id: string; title: string; scale: string; occurs_on: string | null }>`
          select id, title, scale, occurs_on::text as occurs_on
          from planner_items
          where audience = 'personal' and owner_user_id = ${ownerUserId}
            and occurs_on between current_date and current_date + 70
        `
      : [];
    const meetings = viewer.teacherId
      ? await sql<{ id: string; title: string; occurs_on: string | null; topic: string; body: string; created_by: string }>`
          select p.id, p.title, p.occurs_on::text as occurs_on, p.topic, p.body, p.created_by
          from planner_items p
          join planner_meeting_members m on m.item_id = p.id
          where m.teacher_id = ${viewer.teacherId}
            and p.occurs_on between current_date and current_date + 70
        `
      : [];
    const items: PlanTodo[] = [
      ...school.map((row) => ({
        id: row.id,
        date: String(row.occurs_on ?? "").slice(0, 10),
        title: row.title,
        detail: row.class_name ?? "",
        tone: (row.kind === "test" ? "test" : row.scale === "material" ? "remind" : "task") as PlanTodo["tone"],
        mine: false,
      })),
      ...personal.map((row) => ({
        id: row.id,
        date: String(row.occurs_on ?? "").slice(0, 10),
        title: row.title,
        detail: row.scale === "material" ? "Niet vergeten" : "To do",
        tone: (row.scale === "material" ? "remind" : "personal") as PlanTodo["tone"],
        mine: viewer.role !== "parent",
      })),
      ...meetings.map((row) => ({
        id: row.id,
        date: String(row.occurs_on ?? "").slice(0, 10),
        title: row.title,
        detail: [row.topic, row.body].filter(Boolean).join(" · "),
        tone: "meeting" as const,
        mine: row.created_by === context.userId,
      })),
    ];
    const seen = new Set<string>();
    return items
      .filter((item) => item.date && !seen.has(item.id) && seen.add(item.id))
      .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, "nl"));
  });

export const saveOwnPlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { date: string; title: string; remind?: boolean; period?: number }) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) throw new Error("Kies een datum.");
    const title = plain(input.title, 140);
    if (title.length < 2) throw new Error("Geef je to do een naam.");
    const period = asPeriod(input.period ?? 0);
    return { date: input.date, title, remind: Boolean(input.remind), period };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    if (viewer.role !== "student" && viewer.role !== "teacher" && viewer.role !== "admin") throw new Error("Enkel een leerling of leerkracht zet iets in de eigen agenda.");
    await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by, kind, occurs_on, scale, owner_user_id, audience, period)
      values (${crypto.randomUUID()}, null, ${data.title}, '', ${data.date}, ${context.userId}, 'personal', ${data.date}, ${data.remind ? "material" : ""}, ${context.userId}, 'personal', ${data.period})
    `;
  });

export const saveMeeting = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { date: string; time: string; title: string; note: string; teacherIds: string[]; period?: number }) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) throw new Error("Kies een datum.");
    const title = plain(input.title, 140);
    if (title.length < 2) throw new Error("Geef de vergadering een naam.");
    const teacherIds = Array.isArray(input.teacherIds) ? [...new Set(input.teacherIds.filter((id) => typeof id === "string" && id.length > 0))].slice(0, 40) : [];
    if (teacherIds.length === 0) throw new Error("Kies minstens één collega.");
    const time = plain(input.time, 8);
    const chosen = asPeriod(input.period ?? 0);
    return { date: input.date, time, title, note: plain(input.note, 400), teacherIds, period: chosen || periodFromTime(time) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    if (!viewer.teacherId && !viewer.isAdmin) throw new Error("Enkel een leerkracht plant een vergadering.");
    const known = await sql<{ id: string }>`select id from teachers where id = any(${data.teacherIds}::text[])`;
    const picked = known.map((row) => row.id);
    if (picked.length === 0) throw new Error("Kies minstens één collega.");
    const id = crypto.randomUUID();
    await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by, kind, occurs_on, topic, owner_user_id, audience, teacher_id, period)
      values (${id}, null, ${data.title}, ${data.note}, ${data.date}, ${context.userId}, 'meeting', ${data.date}, ${data.time}, ${context.userId}, 'meeting', ${viewer.teacherId}, ${data.period})
    `;
    const members = viewer.teacherId ? [viewer.teacherId, ...picked] : picked;
    for (const teacherId of [...new Set(members)]) {
      await sql`insert into planner_meeting_members (item_id, teacher_id) values (${id}, ${teacherId}) on conflict do nothing`;
    }
  });

export const searchPlannerPupils = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { query?: string } | undefined) => ({
    query: plain(input?.query, 80),
  }))
  .handler(async ({ context, data }) => {
    const needle = data.query.trim();
    if (needle.length < 2) return [] as { id: string; name: string; className: string }[];
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    if (!viewer.teacherId && !viewer.isAdmin) return [];
    const like = `%${needle.replace(/[%_\\]/g, "")}%`;
    const rows = await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
      select s.id, s.first_name, s.last_name, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      where (c.id is null or c.closed_on = '')
        and (s.first_name || ' ' || s.last_name) ilike ${like}
        and (
          ${viewer.isAdmin}
          or exists (
            select 1 from schedule_slots sl
            where sl.class_id = s.class_id and sl.teacher_id = ${viewer.teacherId}
          )
        )
      order by s.last_name, s.first_name
      limit 8
    `;
    return rows.map((row) => ({
      id: row.id,
      name: `${row.first_name} ${row.last_name}`,
      className: row.class_name ?? "",
    }));
  });

export const savePupilPlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { date: string; time: string; title: string; note: string; studentIds: string[]; period?: number }) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) throw new Error("Kies een datum.");
    const title = plain(input.title, 140);
    if (title.length < 2) throw new Error("Geef het een naam.");
    const studentIds = Array.isArray(input.studentIds) ? [...new Set(input.studentIds.filter((id) => typeof id === "string" && id.length > 0))].slice(0, 40) : [];
    if (studentIds.length === 0) throw new Error("Kies minstens één leerling.");
    const time = plain(input.time, 8);
    const chosen = asPeriod(input.period ?? 0);
    return { date: input.date, time, title, note: plain(input.note, 400), studentIds, period: chosen || periodFromTime(time) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    if (!viewer.teacherId && !viewer.isAdmin) throw new Error("Enkel een leerkracht zet dit in de agenda.");
    const known = await sql<{ id: string }>`
      select s.id
      from students s
      where s.id = any(${data.studentIds}::text[])
        and (
          ${viewer.isAdmin}
          or exists (
            select 1 from schedule_slots sl
            where sl.class_id = s.class_id and sl.teacher_id = ${viewer.teacherId}
          )
        )
    `;
    const picked = known.map((row) => row.id);
    if (picked.length !== data.studentIds.length) throw new Error("Je kan alleen leerlingen uit je eigen klassen kiezen.");
    const id = crypto.randomUUID();
    await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by, kind, occurs_on, topic, owner_user_id, audience, teacher_id, period)
      values (${id}, null, ${data.title}, ${data.note}, ${data.date}, ${context.userId}, 'pupil', ${data.date}, ${data.time}, ${context.userId}, 'pupils', ${viewer.teacherId}, ${data.period})
    `;
    for (const studentId of picked) {
      await sql`insert into planner_pupil_members (item_id, student_id) values (${id}, ${studentId}) on conflict do nothing`;
    }
    const { notifyPupilNote } = await import("@/features/profile/notify");
    await notifyPupilNote(sql, { actorId: context.userId, studentIds: picked, title: data.title, note: data.note, date: data.date }).catch(() => undefined);
  });

export const saveExtraLesson = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { date: string; period: number; classId: string; topic: string; homework?: string }) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) throw new Error("Kies een datum.");
    const period = asPeriod(input.period);
    if (period < 1) throw new Error("Kies een lesuur.");
    const topic = plain(input.topic, 140);
    if (topic.length < 2) throw new Error("Geef het lesonderwerp.");
    const classId = plain(input.classId, 80);
    if (classId.length < 8) throw new Error("Kies een klas.");
    return { date: input.date, period, classId, topic, homework: plain(input.homework ?? "", 400) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    if (!viewer.teacherId && !viewer.isAdmin) throw new Error("Enkel een leerkracht plant een extra les.");
    const classes = await sql<{ id: string }>`select id from school_classes where id = ${data.classId} and closed_on = '' limit 1`;
    if (!classes[0]) throw new Error("Die klas bestaat niet.");
    await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by, kind, occurs_on, topic, homework, period, audience, teacher_id, owner_user_id)
      values (${crypto.randomUUID()}, ${data.classId}, ${data.topic}, ${data.homework}, ${data.date}, ${context.userId}, 'extra', ${data.date}, ${data.topic}, ${data.homework}, ${data.period}, 'class', ${viewer.teacherId}, ${context.userId})
    `;
  });

export const saveSubjectColor = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { subject: string; color: string }) => {
    const subject = subjectKey(typeof input.subject === "string" ? input.subject : "");
    if (subject.length < 1) throw new Error("Kies een vak.");
    const color = (subjectPalette as readonly string[]).includes(input.color) ? input.color : "";
    return { subject, color };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    if (viewer.role !== "student" && viewer.role !== "teacher" && viewer.role !== "admin") throw new Error("Enkel een leerling of leerkracht kleurt een vak.");
    if (!data.color) {
      await sql`delete from subject_colors where user_id = ${context.userId} and subject_key = ${data.subject}`;
      return;
    }
    await sql`
      insert into subject_colors (user_id, subject_key, color)
      values (${context.userId}, ${data.subject}, ${data.color})
      on conflict (user_id, subject_key) do update set color = excluded.color
    `;
  });

export const removeOwnPlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    if (typeof id !== "string" || id.length < 8) throw new Error("Dat punt staat er niet.");
    return id;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`
      delete from planner_items
      where id = ${data}
        and created_by = ${context.userId}
        and (audience in ('personal', 'meeting', 'pupils') or kind = 'extra')
    `;
  });

export const getOwnPlan = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    if (typeof id !== "string" || id.length < 8) throw new Error("Dat punt staat er niet.");
    return id;
  })
  .handler(async ({ context, data }): Promise<OwnPlan> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ id: string; title: string; body: string; occurs_on: string | null; topic: string; period: number | string | null; scale: string; audience: string; kind: string; class_id: string | null; homework: string; teacher_id: string | null }>`
      select id, title, body, occurs_on::text as occurs_on, topic, period, scale, audience, kind, class_id, homework, teacher_id
      from planner_items
      where id = ${data} and created_by = ${context.userId}
        and (audience in ('personal', 'meeting', 'pupils') or kind = 'extra')
      limit 1
    `;
    const row = rows[0];
    if (!row) throw new Error("Dit punt kan je niet wijzigen.");
    const kind: OwnPlan["kind"] = row.audience === "pupils" ? "pupils" : row.audience === "meeting" ? "meeting" : row.kind === "extra" ? "extra" : "personal";
    const students = kind === "pupils"
      ? await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
          select s.id, s.first_name, s.last_name, c.name as class_name
          from planner_pupil_members m
          join students s on s.id = m.student_id
          left join school_classes c on c.id = s.class_id
          where m.item_id = ${row.id}
          order by s.last_name, s.first_name
        `
      : [];
    const teachers = kind === "meeting"
      ? await sql<{ id: string; first_name: string; last_name: string }>`
          select t.id, t.first_name, t.last_name
          from planner_meeting_members m
          join teachers t on t.id = m.teacher_id
          where m.item_id = ${row.id} and t.id is distinct from ${row.teacher_id}
          order by t.last_name, t.first_name
        `
      : [];
    return {
      id: row.id,
      kind,
      title: row.title,
      note: kind === "extra" ? row.homework || row.body : row.body,
      date: String(row.occurs_on ?? "").slice(0, 10),
      time: kind === "meeting" || kind === "pupils" ? row.topic : "",
      period: asPeriod(row.period),
      remind: row.scale === "material",
      classId: row.class_id ?? "",
      students: students.map((pupil) => ({ id: pupil.id, name: pupil.class_name ? `${pupil.first_name} ${pupil.last_name} · ${pupil.class_name}` : `${pupil.first_name} ${pupil.last_name}` })),
      teachers: teachers.map((teacher) => ({ id: teacher.id, name: `${teacher.first_name} ${teacher.last_name}`.trim() })),
    };
  });

export const updateOwnPlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; title: string; note?: string; date: string; time?: string; period?: number; remind?: boolean; classId?: string; studentIds?: string[]; teacherIds?: string[] }) => {
    if (typeof input.id !== "string" || input.id.length < 8) throw new Error("Dat punt staat er niet.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) throw new Error("Kies een datum.");
    const title = plain(input.title, 140);
    if (title.length < 2) throw new Error("Geef het een naam.");
    const time = plain(input.time ?? "", 8);
    const period = asPeriod(input.period ?? 0) || periodFromTime(time);
    const studentIds = Array.isArray(input.studentIds) ? [...new Set(input.studentIds.filter((id) => typeof id === "string" && id.length > 0))].slice(0, 40) : [];
    const teacherIds = Array.isArray(input.teacherIds) ? [...new Set(input.teacherIds.filter((id) => typeof id === "string" && id.length > 0))].slice(0, 40) : [];
    return {
      id: input.id,
      title,
      note: plain(input.note ?? "", 400),
      date: input.date,
      time,
      period,
      remind: Boolean(input.remind),
      classId: plain(input.classId ?? "", 80),
      studentIds,
      teacherIds,
    };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const rows = await sql<{ id: string; audience: string; kind: string; teacher_id: string | null }>`
      select id, audience, kind, teacher_id
      from planner_items
      where id = ${data.id} and created_by = ${context.userId}
        and (audience in ('personal', 'meeting', 'pupils') or kind = 'extra')
      limit 1
    `;
    const row = rows[0];
    if (!row) throw new Error("Dit punt kan je niet wijzigen.");
    if (row.audience === "personal") {
      await sql`
        update planner_items
        set title = ${data.title}, occurs_on = ${data.date}, due_on = ${data.date}, period = ${data.period}, scale = ${data.remind ? "material" : ""}
        where id = ${row.id}
      `;
      return;
    }
    if (row.audience === "meeting") {
      if (!viewer.teacherId && !viewer.isAdmin) throw new Error("Enkel een leerkracht wijzigt een vergadering.");
      if (data.teacherIds.length === 0) throw new Error("Kies minstens één collega.");
      const known = await sql<{ id: string }>`select id from teachers where id = any(${data.teacherIds}::text[])`;
      const picked = known.map((item) => item.id);
      if (picked.length === 0) throw new Error("Kies minstens één collega.");
      await sql`
        update planner_items
        set title = ${data.title}, body = ${data.note}, topic = ${data.time}, occurs_on = ${data.date}, due_on = ${data.date}, period = ${data.period}
        where id = ${row.id}
      `;
      await sql`delete from planner_meeting_members where item_id = ${row.id}`;
      const members = row.teacher_id ? [row.teacher_id, ...picked] : picked;
      for (const teacherId of [...new Set(members)]) {
        await sql`insert into planner_meeting_members (item_id, teacher_id) values (${row.id}, ${teacherId}) on conflict do nothing`;
      }
      return;
    }
    if (row.audience === "pupils") {
      if (!viewer.teacherId && !viewer.isAdmin) throw new Error("Enkel een leerkracht wijzigt dit.");
      if (data.studentIds.length === 0) throw new Error("Kies minstens één leerling.");
      const known = await sql<{ id: string }>`
        select s.id from students s
        where s.id = any(${data.studentIds}::text[])
          and (
            ${viewer.isAdmin}
            or exists (
              select 1 from schedule_slots sl
              where sl.class_id = s.class_id and sl.teacher_id = ${viewer.teacherId}
            )
          )
      `;
      const picked = known.map((item) => item.id);
      if (picked.length !== data.studentIds.length) throw new Error("Je kan alleen leerlingen uit je eigen klassen kiezen.");
      await sql`
        update planner_items
        set title = ${data.title}, body = ${data.note}, topic = ${data.time}, occurs_on = ${data.date}, due_on = ${data.date}, period = ${data.period}
        where id = ${row.id}
      `;
      await sql`delete from planner_pupil_members where item_id = ${row.id}`;
      for (const studentId of picked) {
        await sql`insert into planner_pupil_members (item_id, student_id) values (${row.id}, ${studentId}) on conflict do nothing`;
      }
      return;
    }
    if (data.period < 1) throw new Error("Kies een lesuur.");
    const classes = await sql<{ id: string }>`select id from school_classes where id = ${data.classId} and closed_on = '' limit 1`;
    if (!classes[0]) throw new Error("Kies een klas.");
    await sql`
      update planner_items
      set title = ${data.title}, topic = ${data.title}, body = ${data.note}, homework = ${data.note}, class_id = ${data.classId}, occurs_on = ${data.date}, due_on = ${data.date}, period = ${data.period}
      where id = ${row.id}
    `;
  });

export const getLessonNotes = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { slotId: string; occursOn: string }) => ({
    slotId: plain(input.slotId, 80),
    occursOn: iso(input.occursOn) ?? "",
  }))
  .handler(async ({ context, data }) => {
    if (!data.occursOn) throw new Error("De datum klopt niet.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const slots = await sql<{ class_id: string; teacher_id: string | null }>`select class_id, teacher_id from schedule_slots where id = ${data.slotId} limit 1`;
    const slot = slots[0];
    if (!slot) return { canWrite: false, students: [] as { id: string; name: string }[], notes: [] as { id: string; studentId: string; name: string; body: string }[] };
    const canWrite = viewer.isAdmin || (viewer.teacherId !== null && slot.teacher_id === viewer.teacherId);
    const notes = await sql<{ id: string; student_id: string; first_name: string; last_name: string; body: string }>`
      select r.id, r.student_id, s.first_name, s.last_name, r.body
      from lesson_remarks r
      join students s on s.id = r.student_id
      where r.slot_id = ${data.slotId} and r.occurs_on = ${data.occursOn}
      order by s.last_name, s.first_name
    `;
    let allowed = new Set(notes.map((row) => row.student_id));
    if (!canWrite) {
      allowed = new Set<string>();
      if (viewer.role === "student") {
        const lens = await readLens(sql, context.userId);
        const own = lens?.kind === "student"
          ? [{ id: lens.personId }]
          : await sql<{ id: string }>`select id from students where user_id = ${context.userId} limit 1`;
        if (own[0]) allowed.add(own[0].id);
      } else {
        for (const child of viewer.children) {
          if (child.classId === slot.class_id) allowed.add(child.id);
        }
      }
    }
    const students = canWrite
      ? await sql<{ id: string; first_name: string; last_name: string }>`
          select id, first_name, last_name from students where class_id = ${slot.class_id} order by last_name, first_name
        `
      : [];
    return {
      canWrite,
      students: students.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}` })),
      notes: notes.filter((row) => allowed.has(row.student_id)).map((row) => ({
        id: row.id,
        studentId: row.student_id,
        name: `${row.first_name} ${row.last_name}`,
        body: row.body,
      })),
    };
  });

export const saveLessonNote = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { slotId: string; occursOn: string; studentId: string; body: string }) => {
    const body = plain(input.body, 160);
    if (body.length < 2) throw new Error("Schrijf een korte opmerking.");
    const occursOn = iso(input.occursOn);
    if (!occursOn) throw new Error("De datum klopt niet.");
    return { slotId: plain(input.slotId, 80), occursOn, studentId: plain(input.studentId, 80), body };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const { slot } = await editableSlot(sql, context.userId, data.slotId);
    const pupil = await sql<{ id: string }>`select id from students where id = ${data.studentId} and class_id = ${slot.class_id} limit 1`;
    if (!pupil[0]) throw new Error("Deze leerling zit niet in de klas.");
    const existing = await sql<{ id: string }>`
      select id from lesson_remarks where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} and student_id = ${data.studentId} limit 1
    `;
    await sql`
      insert into lesson_remarks (id, slot_id, occurs_on, student_id, author_id, body)
      values (${crypto.randomUUID()}, ${data.slotId}, ${data.occursOn}, ${data.studentId}, ${context.userId}, ${data.body})
      on conflict (slot_id, occurs_on, student_id) do update set body = excluded.body, author_id = excluded.author_id
    `;
    if (!existing[0]) {
      const { notifyPupilNote } = await import("@/features/profile/notify");
      await notifyPupilNote(sql, { actorId: context.userId, studentIds: [data.studentId], title: "Opmerking bij de les", note: data.body, date: data.occursOn }).catch(() => undefined);
    }
  });

export const deleteLessonNote = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => plain(id, 80))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ slot_id: string }>`select slot_id from lesson_remarks where id = ${data} limit 1`;
    if (!rows[0]) return;
    await editableSlot(sql, context.userId, rows[0].slot_id);
    await sql`delete from lesson_remarks where id = ${data}`;
  });

export async function icsForToken(token: string): Promise<string | null> {
  if (!/^[a-f0-9]{32,80}$/i.test(token)) return null;
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const users = await sql<{ user_id: string }>`select user_id from user_settings where feed_token = ${token} limit 1`;
  const userId = users[0]?.user_id;
  if (!userId) return null;
  const { findLock } = await import("@/features/exam/guard.server");
  if (await findLock(userId)) return null;
  const viewer = await readViewer(sql, userId);
  const start = mondayOf(todayIso());
  const classIds = viewer.role === "teacher"
    ? []
    : [viewer.classId, ...viewer.children.map((child) => child.classId)].filter((id): id is string => Boolean(id));
  const slots = viewer.teacherId && viewer.role !== "student" && viewer.role !== "parent"
    ? await sql<SlotRow>`
        select s.id, s.class_id, c.name as class_name, s.subject_label, s.teacher_label, s.teacher_id, s.room, s.day_of_week, s.period
        from schedule_slots s join school_classes c on c.id = s.class_id
        where s.teacher_id = ${viewer.teacherId}
      `
    : classIds.length
      ? (await sql<SlotRow>`
          select s.id, s.class_id, c.name as class_name, s.subject_label, s.teacher_label, s.teacher_id, s.room, s.day_of_week, s.period
          from schedule_slots s join school_classes c on c.id = s.class_id
        `).filter((row) => classIds.includes(row.class_id))
      : [];
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Klopt//Agenda//NL", "CALSCALE:GREGORIAN"];
  for (let week = 0; week < 16; week += 1) {
    const monday = addDays(start, week * 7);
    for (const slot of slots) {
      const date = addDays(monday, slot.day_of_week - 1).replace(/-/g, "");
      const hour = String(7 + slot.period).padStart(2, "0");
      const stamp = `${date}T${hour}0000`;
      lines.push("BEGIN:VEVENT", `UID:${slot.id}-${date}@klopt`, `DTSTART:${stamp}`, `SUMMARY:${escapeIcs(`${slot.subject_label} ${slot.class_name}`)}`, `LOCATION:${escapeIcs(slot.room)}`, "END:VEVENT");
    }
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

function escapeIcs(value: string): string {
  return value.replace(/[,;\\]/g, " ").slice(0, 120);
}

export const getTimetable = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { mode?: string; classId?: string; room?: string } | undefined) => ({
    mode: input?.mode === "lokaal" ? "lokaal" as const : "klas" as const,
    classId: typeof input?.classId === "string" ? input.classId.slice(0, 80) : "",
    room: typeof input?.room === "string" ? input.room.slice(0, 40) : "",
  }))
  .handler(async ({ context, data }): Promise<TimetableBoard> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const classes = await sql<{ id: string; name: string }>`select id, name from school_classes where closed_on = '' order by name`;
    const roomRows = await sql<{ room: string }>`
      select distinct s.room as room
      from schedule_slots s
      join school_classes c on c.id = s.class_id
      where c.closed_on = '' and s.room <> ''
      order by s.room
    `;
    const rooms = roomRows.map((row) => row.room);
    const ownClassIds = new Set(
      [viewer.classId, ...viewer.children.map((child) => child.classId)].filter((id): id is string => Boolean(id)),
    );
    const limited = viewer.role === "student" || viewer.role === "parent";
    const visible = limited ? classes.filter((item) => ownClassIds.has(item.id)) : classes;
    let classId = data.classId;
    if (limited) {
      if (!visible.some((item) => item.id === classId)) classId = visible[0]?.id ?? "";
    } else if (!classes.some((item) => item.id === classId)) {
      classId = "";
    }
    const room = rooms.find((item) => item.toLowerCase() === data.room.toLowerCase()) ?? rooms[0] ?? "";
    type Row = {
      day: number;
      period: number;
      subject: string;
      teacher: string;
      teacher_name: string;
      room: string;
      class_name: string;
    };
    const rows = data.mode === "lokaal"
      ? room === ""
        ? []
        : await sql<Row>`
            select s.day_of_week as day, s.period, s.subject_label as subject, s.teacher_label as teacher,
              trim(both ' ' from coalesce(t.first_name, '') || ' ' || coalesce(t.last_name, '')) as teacher_name,
              s.room, c.name as class_name
            from schedule_slots s
            join school_classes c on c.id = s.class_id
            left join teachers t on t.id = s.teacher_id
            where c.closed_on = '' and lower(s.room) = lower(${room})
            order by s.day_of_week, s.period
          `
      : classId === ""
        ? []
        : await sql<Row>`
            select s.day_of_week as day, s.period, s.subject_label as subject, s.teacher_label as teacher,
              trim(both ' ' from coalesce(t.first_name, '') || ' ' || coalesce(t.last_name, '')) as teacher_name,
              s.room, c.name as class_name
            from schedule_slots s
            join school_classes c on c.id = s.class_id
            left join teachers t on t.id = s.teacher_id
            where s.class_id = ${classId}
            order by s.day_of_week, s.period
          `;
    const className = visible.find((item) => item.id === classId)?.name ?? "";
    return {
      mode: data.mode,
      title: data.mode === "lokaal" ? (room ? `Lokaal ${room}` : "Lokaal") : className || "Klas",
      classId,
      room,
      classes: visible,
      rooms,
      lessons: rows.map((row) => ({
        day: Number(row.day),
        period: Number(row.period),
        subject: row.subject,
        teacher: row.teacher,
        teacherName: row.teacher_name.trim(),
        room: row.room,
        className: row.class_name,
      })),
    };
  });

