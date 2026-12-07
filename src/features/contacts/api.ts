import { createServerFn } from "@tanstack/react-start";
import { contactMail, brusselsToday, dayAfter, isPastDay, parentLetters, type ParentSeat } from "@/features/contacts/letters";
import { publicOrigin, sendSchoolMail } from "@/features/profile/password-server";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { readLens } from "@/features/preview/lens";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

export type ContactTime = { at: string; state: "free" | "taken" | "mine" | "closed" };
export type ContactRow = {
  eveningId: string;
  childId: string;
  childName: string;
  teacherId: string;
  teacherName: string;
  times: ContactTime[];
};
export type ContactBooking = {
  id: string;
  eveningId: string;
  when: string;
  time: string;
  teacher: string;
  child: string;
  className: string;
  parents: string;
  parentName: string;
  canCancel: boolean;
};
export type ContactBlock = {
  id: string;
  eveningId: string;
  teacherId: string;
  teacher: string;
  startsAt: string;
  endsAt: string;
};
export type ContactPause = {
  id: string;
  eveningId: string;
  teacherId: string;
  teacher: string;
  startsAt: string;
  endsAt: string;
  status: "open" | "planned" | "declined";
};
export type ContactView = {
  role: "admin" | "teacher" | "parent" | "student" | "member";
  teachers: { id: string; name: string }[];
  evenings: { id: string; title: string; occursOn: string; startsAt: string; endsAt: string; minutes: number; open: boolean; remind: boolean; teacherIds: string[] }[];
  rows: ContactRow[];
  bookings: ContactBooking[];
  waiting: { eveningId: string; className: string; count: number }[];
  blocks: ContactBlock[];
  pauses: ContactPause[];
  preview: boolean;
};

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}

function day(value: unknown): string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

function clock(value: unknown): string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : "";
}

function minutesOf(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

function grid(start: string, end: string, step: number): string[] {
  const times: string[] = [];
  for (let cursor = minutesOf(start); cursor + step <= minutesOf(end); cursor += step) {
    const hour = Math.floor(cursor / 60);
    const minute = cursor % 60;
    times.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
  }
  return times;
}

async function roleOf(sql: Sql, userId: string) {
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const teacher = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  const student = await sql<{ id: string }>`select id from students where user_id = ${userId} limit 1`;
  const kids = await sql<{ id: string; name: string; class_id: string | null }>`
    select s.id, s.first_name || ' ' || s.last_name as name, s.class_id
    from guardians g
    join students s on s.id = g.student_id
    where g.user_id = ${userId}
    order by s.last_name
  `;
  const role = admin[0] ? "admin" : teacher[0] ? "teacher" : student[0] ? "student" : kids.length ? "parent" : "member";
  return { role, teacherId: teacher[0]?.id ?? "", studentId: student[0]?.id ?? "", kids } as const;
}

async function viewer(sql: Sql, userId: string) {
  const who = await roleOf(sql, userId);
  const lens = await readLens(sql, userId);
  if (lens?.kind === "student") return { role: "student" as const, teacherId: "", studentId: lens.personId, kids: [] as typeof who.kids, preview: false };
  if (lens?.kind === "teacher") return { role: "teacher" as const, teacherId: lens.personId, studentId: "", kids: [] as typeof who.kids, preview: false };
  if (lens?.kind === "parent") {
    const rows = await sql<{ id: string; name: string; class_id: string | null }>`
      select id, first_name || ' ' || last_name as name, class_id from students where id = ${lens.studentId} limit 1
    `;
    return { role: "parent" as const, teacherId: "", studentId: "", kids: rows[0] ? [rows[0]] : [], preview: true };
  }
  return { ...who, preview: false };
}

function covered(blocks: { evening_id: string; teacher_id: string; starts_at: string; ends_at: string }[], eveningId: string, teacherId: string, at: string) {
  return blocks.some((block) => block.evening_id === eveningId && block.teacher_id === teacherId && block.starts_at <= at && block.ends_at > at);
}

function pauseStatus(value: string): ContactPause["status"] {
  if (value === "planned" || value === "declined") return value;
  return "open";
}

async function classTeachers(sql: Sql, classId: string) {
  return sql<{ id: string; first_name: string; last_name: string }>`
    select distinct t.id, t.first_name, t.last_name
    from teachers t
    where t.id in (
      select s.teacher_id from schedule_slots s
      where s.class_id = ${classId} and s.teacher_id is not null
      union
      select ts.teacher_id
      from teacher_subjects ts
      join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
      where tsc.class_id = ${classId}
    )
    order by t.last_name, t.first_name
  `;
}

export const getContactDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<ContactView> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const who = await viewer(sql, context.userId);
    if (who.role !== "student") {
      try {
        await dispatchDueReminders(sql);
      } catch {
        // Een mislukte herinnering mag het scherm niet blokkeren.
      }
    }
    if (who.role === "student") {
      return { role: "student", teachers: [], evenings: [], rows: [], bookings: [], waiting: [], blocks: [], pauses: [], preview: false };
    }
    const teachers = await sql<{ id: string; first_name: string; last_name: string }>`select id, first_name, last_name from teachers order by last_name, first_name`;
    const evenings = await sql<{ id: string; title: string; occurs_on: string | Date; starts_at: string; ends_at: string; slot_minutes: number; open: boolean; remind: boolean }>`
      select id, title, occurs_on, starts_at, ends_at, slot_minutes, open, remind from contact_evenings order by occurs_on, starts_at
    `;
    const links = await sql<{ evening_id: string; teacher_id: string }>`select evening_id, teacher_id from contact_teachers`;
    const bookings = await sql<{ id: string; evening_id: string; teacher_id: string; student_id: string; starts_at: string; guardian_user_id: string; parent_name: string; teacher: string; child: string; class_name: string; parents: string; occurs_on: string | Date }>`
      select b.id, b.evening_id, b.teacher_id, b.student_id, b.starts_at, b.guardian_user_id, b.parent_name,
        t.first_name || ' ' || t.last_name as teacher,
        s.first_name || ' ' || s.last_name as child,
        coalesce(c.name, '') as class_name,
        coalesce((
          select string_agg(g.name, ' · ' order by g.slot)
          from guardians g
          where g.student_id = s.id and g.name <> ''
        ), '') as parents,
        e.occurs_on
      from contact_bookings b
      join teachers t on t.id = b.teacher_id
      join students s on s.id = b.student_id
      left join school_classes c on c.id = s.class_id
      join contact_evenings e on e.id = b.evening_id
      order by e.occurs_on, c.name, b.starts_at
    `;
    const blocks = await sql<{ id: string; evening_id: string; teacher_id: string; starts_at: string; ends_at: string; teacher: string }>`
      select b.id, b.evening_id, b.teacher_id, b.starts_at, b.ends_at,
        t.first_name || ' ' || t.last_name as teacher
      from contact_blocks b
      join teachers t on t.id = b.teacher_id
      order by b.starts_at
    `;
    const pauses = await sql<{ id: string; evening_id: string; teacher_id: string; starts_at: string; ends_at: string; status: string; teacher: string }>`
      select r.id, r.evening_id, r.teacher_id, r.starts_at, r.ends_at, r.status,
        t.first_name || ' ' || t.last_name as teacher
      from contact_pause_requests r
      join teachers t on t.id = r.teacher_id
      order by r.starts_at
    `;
    const stamp = (value: string | Date) => (value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10));
    const visible = bookings.filter((row) => {
      if (who.role === "admin") return true;
      if (who.role === "teacher") return row.teacher_id === who.teacherId;
      if (who.role === "parent") return row.guardian_user_id === context.userId;
      return false;
    });
    const rows: ContactRow[] = [];
    if (who.role === "parent") {
      for (const evening of evenings) {
        if (!evening.open) continue;
        const times = grid(evening.starts_at, evening.ends_at, Number(evening.slot_minutes) || 15);
        const staff = new Set(links.filter((link) => link.evening_id === evening.id).map((link) => link.teacher_id));
        for (const child of who.kids) {
          if (!child.class_id) continue;
          const classTeachersRows = await classTeachers(sql, child.class_id);
          for (const teacher of classTeachersRows) {
            if (!staff.has(teacher.id)) continue;
            rows.push({
              eveningId: evening.id,
              childId: child.id,
              childName: child.name,
              teacherId: teacher.id,
              teacherName: `${teacher.first_name} ${teacher.last_name}`,
              times: times.map((at) => {
                const hit = bookings.find((item) => item.evening_id === evening.id && item.teacher_id === teacher.id && item.starts_at === at);
                if (hit) return { at, state: hit.guardian_user_id === context.userId && hit.student_id === child.id ? "mine" as const : "taken" as const };
                if (covered(blocks, evening.id, teacher.id, at)) return { at, state: "closed" as const };
                return { at, state: "free" as const };
              }),
            });
          }
        }
      }
    }
    const eveningRows = who.role === "teacher"
      ? evenings.filter((row) => links.some((link) => link.evening_id === row.id && link.teacher_id === who.teacherId))
      : evenings;
    const waiting = who.role === "admin"
      ? await sql<{ evening_id: string; class_name: string; waiting: number }>`
          select ct.evening_id, c.name as class_name, count(distinct s.id)::int as waiting
          from contact_teachers ct
          join students s on s.class_id is not null
          join school_classes c on c.id = s.class_id and c.closed_on = ''
          where not exists (
            select 1 from contact_bookings b
            where b.evening_id = ct.evening_id and b.student_id = s.id
          )
          and (
            exists (
              select 1 from schedule_slots sl
              where sl.teacher_id = ct.teacher_id and sl.class_id = s.class_id
            )
            or exists (
              select 1 from teacher_subjects ts
              join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
              where ts.teacher_id = ct.teacher_id and tsc.class_id = s.class_id
            )
          )
          group by ct.evening_id, c.name
          order by c.name
        `
      : [];
    return {
      role: who.role,
      teachers: teachers.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}` })),
      evenings: eveningRows.map((row) => ({
        id: row.id,
        title: row.title,
        occursOn: stamp(row.occurs_on),
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        minutes: Number(row.slot_minutes) || 15,
        open: row.open,
        remind: Boolean(row.remind),
        teacherIds: links.filter((link) => link.evening_id === row.id).map((link) => link.teacher_id),
      })),
      rows,
      bookings: visible.map((row) => ({
        id: row.id,
        eveningId: row.evening_id,
        when: stamp(row.occurs_on),
        time: row.starts_at,
        teacher: row.teacher,
        child: row.child,
        className: row.class_name,
        parents: row.parent_name || row.parents,
        parentName: row.parent_name,
        canCancel: who.role === "admin" || row.guardian_user_id === context.userId || (who.role === "teacher" && row.teacher_id === who.teacherId),
      })),
      waiting: waiting.map((row) => ({ eveningId: row.evening_id, className: row.class_name, count: Number(row.waiting) })),
      blocks: blocks.filter((row) => who.role === "admin" || (who.role === "teacher" && row.teacher_id === who.teacherId)).map((row) => ({
        id: row.id,
        eveningId: row.evening_id,
        teacherId: row.teacher_id,
        teacher: row.teacher,
        startsAt: row.starts_at,
        endsAt: row.ends_at,
      })),
      pauses: pauses.filter((row) => {
        if (who.role === "admin") return row.status !== "declined";
        if (who.role === "teacher") return row.teacher_id === who.teacherId;
        return false;
      }).map((row) => ({
        id: row.id,
        eveningId: row.evening_id,
        teacherId: row.teacher_id,
        teacher: row.teacher,
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        status: pauseStatus(row.status),
      })),
      preview: who.preview,
    };
  });

export const saveEvening = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { title: string; occursOn: string; startsAt: string; endsAt: string; minutes: number }) => {
    const title = plain(input.title, 80);
    const occursOn = day(input.occursOn);
    const startsAt = clock(input.startsAt);
    const endsAt = clock(input.endsAt);
    const minutes = input.minutes === 10 ? 10 : 15;
    if (title.length < 2 || !occursOn || !startsAt || !endsAt || minutesOf(endsAt) <= minutesOf(startsAt)) throw new Error("Datum en uren kloppen niet.");
    if (grid(startsAt, endsAt, minutes).length === 0) throw new Error("In dat uur past geen gesprek.");
    return { title, occursOn, startsAt, endsAt, minutes };
  })
  .handler(async ({ context, data }): Promise<{ teachers: number; fromRoster: boolean }> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const id = crypto.randomUUID();
    await sql`
      insert into contact_evenings (id, title, occurs_on, starts_at, ends_at, slot_minutes, open)
      values (${id}, ${data.title}, ${data.occursOn}, ${data.startsAt}, ${data.endsAt}, ${data.minutes}, false)
    `;
    const roster = await sql<{ id: string }>`
      insert into contact_teachers (evening_id, teacher_id)
      select ${id}, t.id from teachers t
      where exists (select 1 from schedule_slots s where s.teacher_id = t.id)
      on conflict do nothing
      returning teacher_id
    `;
    if (roster.length > 0) return { teachers: roster.length, fromRoster: true };
    const everyone = await sql<{ id: string }>`
      insert into contact_teachers (evening_id, teacher_id)
      select ${id}, id from teachers
      on conflict do nothing
      returning teacher_id
    `;
    if (everyone.length === 0) throw new Error("Er zijn nog geen leerkrachten.");
    return { teachers: everyone.length, fromRoster: false };
  });

export const setEveningOpen = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; open: boolean }) => ({ id: plain(input.id, 80), open: Boolean(input.open) }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`update contact_evenings set open = ${data.open} where id = ${data.id}`;
    if (!data.open) return { sent: 0, queued: 0, skipped: 0, note: "Gesloten voor nieuwe afspraken. Bestaande uren blijven staan." };
    const result = await sendContactLetters(sql, data.id, "open");
    return { ...result, note: mailNote(result, "open") };
  });

export const closeBlock = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { eveningId: string; teacherId?: string; startsAt: string; endsAt: string }) => {
    const startsAt = clock(input.startsAt);
    const endsAt = clock(input.endsAt);
    if (!startsAt || !endsAt || minutesOf(endsAt) <= minutesOf(startsAt)) throw new Error("Dat blok klopt niet.");
    return { eveningId: plain(input.eveningId, 80), teacherId: plain(input.teacherId, 80), startsAt, endsAt };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const teacherId = data.teacherId;
    if (!teacherId) throw new Error("Kies een leerkracht.");
    const linked = await sql<{ teacher_id: string }>`
      select teacher_id from contact_teachers where evening_id = ${data.eveningId} and teacher_id = ${teacherId} limit 1
    `;
    if (!linked[0]) throw new Error("Die leerkracht staat niet open op deze avond.");
    const evening = await sql<{ starts_at: string; ends_at: string }>`select starts_at, ends_at from contact_evenings where id = ${data.eveningId} limit 1`;
    if (!evening[0] || minutesOf(data.startsAt) < minutesOf(evening[0].starts_at) || minutesOf(data.endsAt) > minutesOf(evening[0].ends_at)) {
      throw new Error("De pauze moet binnen de avond vallen.");
    }
    await sql`
      insert into contact_blocks (id, evening_id, teacher_id, starts_at, ends_at)
      values (${crypto.randomUUID()}, ${data.eveningId}, ${teacherId}, ${data.startsAt}, ${data.endsAt})
    `;
  });

export const openBlock = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => plain(id, 80))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`delete from contact_blocks where id = ${data}`;
  });

export const bookContact = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { eveningId: string; teacherId: string; studentId: string; startsAt: string; parentName: string }) => {
    const parentName = plain(input.parentName, 80);
    if (parentName.length < 2) throw new Error("Vul je naam in.");
    return {
      eveningId: plain(input.eveningId, 80),
      teacherId: plain(input.teacherId, 80),
      studentId: plain(input.studentId, 80),
      startsAt: clock(input.startsAt),
      parentName,
    };
  })
  .handler(async ({ context, data }) => {
    if (!data.startsAt) throw new Error("Kies een uur.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const who = await viewer(sql, context.userId);
    if (who.preview) throw new Error("Je bekijkt een voorbeeld. Een echte afspraak leg je niet vanuit dit account.");
    if (who.role !== "parent" || !who.kids.some((child) => child.id === data.studentId)) throw new Error("Je boekt alleen voor je eigen kind.");
    const evenings = await sql<{ starts_at: string; ends_at: string; slot_minutes: number; open: boolean; class_id: string | null }>`
      select e.starts_at, e.ends_at, e.slot_minutes, e.open, s.class_id
      from contact_evenings e
      join students s on s.id = ${data.studentId}
      where e.id = ${data.eveningId}
      limit 1
    `;
    const evening = evenings[0];
    if (!evening?.open) throw new Error("Dit oudercontact is nog niet open voor ouders.");
    if (!evening.class_id) throw new Error("Deze leerling zit niet in een klas.");
    if (!grid(evening.starts_at, evening.ends_at, Number(evening.slot_minutes) || 15).includes(data.startsAt)) throw new Error("Dat uur bestaat niet.");
    const allowed = await sql<{ teacher_id: string }>`
      select ct.teacher_id
      from contact_teachers ct
      where ct.evening_id = ${data.eveningId} and ct.teacher_id = ${data.teacherId}
        and (
          exists (
            select 1 from schedule_slots sl
            where sl.teacher_id = ct.teacher_id and sl.class_id = ${evening.class_id}
          )
          or exists (
            select 1 from teacher_subjects ts
            join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
            where ts.teacher_id = ct.teacher_id and tsc.class_id = ${evening.class_id}
          )
        )
      limit 1
    `;
    if (!allowed[0]) throw new Error("Die leerkracht geeft geen les aan deze klas.");
    const shut = await sql<{ id: string }>`
      select id from contact_blocks
      where evening_id = ${data.eveningId} and teacher_id = ${data.teacherId}
        and starts_at <= ${data.startsAt} and ends_at > ${data.startsAt}
      limit 1
    `;
    if (shut[0]) throw new Error("Dat blok is dicht.");
    const clash = await sql<{ id: string }>`
      select id from contact_bookings
      where evening_id = ${data.eveningId} and guardian_user_id = ${context.userId} and starts_at = ${data.startsAt}
      limit 1
    `;
    if (clash[0]) throw new Error("Op dat uur heb je al een andere leerkracht.");
    try {
      await sql`
        insert into contact_bookings (id, evening_id, teacher_id, student_id, starts_at, guardian_user_id, parent_name)
        values (${crypto.randomUUID()}, ${data.eveningId}, ${data.teacherId}, ${data.studentId}, ${data.startsAt}, ${context.userId}, ${data.parentName})
      `;
    } catch {
      throw new Error("Dat uur is intussen bezet, of je hebt deze leerkracht al geboekt.");
    }
  });

export const cancelContact = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => plain(id, 80))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const who = await viewer(sql, context.userId);
    const rows = await sql<{ guardian_user_id: string; teacher_id: string }>`select guardian_user_id, teacher_id from contact_bookings where id = ${data} limit 1`;
    const row = rows[0];
    if (!row) return;
    const allowed = who.role === "admin" || row.guardian_user_id === context.userId || (who.role === "teacher" && row.teacher_id === who.teacherId);
    if (!allowed) throw new Error("Je mag deze afspraak niet schrappen.");
    await sql`delete from contact_bookings where id = ${data}`;
  });

export const askPause = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { eveningId: string; startsAt: string; endsAt: string }) => {
    const startsAt = clock(input.startsAt);
    const endsAt = clock(input.endsAt);
    if (!startsAt || !endsAt || minutesOf(endsAt) <= minutesOf(startsAt)) throw new Error("Dat blok klopt niet.");
    return { eveningId: plain(input.eveningId, 80), startsAt, endsAt };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const who = await viewer(sql, context.userId);
    if (who.role !== "teacher" || !who.teacherId) throw new Error("Alleen een leerkracht vraagt een pauze.");
    const linked = await sql<{ teacher_id: string }>`
      select teacher_id from contact_teachers where evening_id = ${data.eveningId} and teacher_id = ${who.teacherId} limit 1
    `;
    if (!linked[0]) throw new Error("Je staat niet op deze avond.");
    const evening = await sql<{ starts_at: string; ends_at: string }>`select starts_at, ends_at from contact_evenings where id = ${data.eveningId} limit 1`;
    if (!evening[0] || minutesOf(data.startsAt) < minutesOf(evening[0].starts_at) || minutesOf(data.endsAt) > minutesOf(evening[0].ends_at)) {
      throw new Error("De pauze moet binnen de avond vallen.");
    }
    const overlap = await sql<{ id: string }>`
      select id from contact_pause_requests
      where evening_id = ${data.eveningId} and teacher_id = ${who.teacherId} and status in ('open', 'planned')
        and starts_at < ${data.endsAt} and ends_at > ${data.startsAt}
      limit 1
    `;
    if (overlap[0]) throw new Error("Voor dat uur heb je al een pauze gevraagd.");
    await sql`
      insert into contact_pause_requests (id, evening_id, teacher_id, starts_at, ends_at, status)
      values (${crypto.randomUUID()}, ${data.eveningId}, ${who.teacherId}, ${data.startsAt}, ${data.endsAt}, 'open')
    `;
  });

export const withdrawPause = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => plain(id, 80))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const who = await viewer(sql, context.userId);
    if (who.role !== "teacher") throw new Error("Alleen een leerkracht trekt een vraag in.");
    await sql`delete from contact_pause_requests where id = ${data} and teacher_id = ${who.teacherId} and status = 'open'`;
  });

export const planPause = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => plain(id, 80))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ evening_id: string; teacher_id: string; starts_at: string; ends_at: string }>`
      select evening_id, teacher_id, starts_at, ends_at from contact_pause_requests where id = ${data} and status = 'open' limit 1
    `;
    const request = rows[0];
    if (!request) throw new Error("Die vraag is er niet meer.");
    await sql`
      insert into contact_blocks (id, evening_id, teacher_id, starts_at, ends_at)
      values (${crypto.randomUUID()}, ${request.evening_id}, ${request.teacher_id}, ${request.starts_at}, ${request.ends_at})
    `;
    await sql`update contact_pause_requests set status = 'planned' where id = ${data}`;
  });

export const declinePause = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => plain(id, 80))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`update contact_pause_requests set status = 'declined' where id = ${data} and status = 'open'`;
  });

export type ContactMailResult = { sent: number; queued: number; skipped: number };

function mailNote(result: ContactMailResult, kind: "open" | "remind"): string {
  if (result.sent === 0 && result.queued === 0 && result.skipped === 0) {
    return kind === "remind" ? "Iedereen die een mailadres heeft, heeft al een uur of kreeg al een herinnering." : "Geen ouders met een mailadres voor deze klassen.";
  }
  const sent = result.sent ? `${result.sent} mail${result.sent === 1 ? "" : "s"} vertrokken` : "";
  const queued = result.queued ? `${result.queued} niet vertrokken, de mailserver ontbreekt of weigerde` : "";
  const skipped = result.skipped ? `${result.skipped} kregen die mail al` : "";
  return [sent, queued, skipped].filter(Boolean).join(". ") + ".";
}

async function parentSeats(sql: Sql, eveningId: string): Promise<ParentSeat[]> {
  const rows = await sql<{ email: string | null; name: string; student_id: string; child: string; class_name: string; booked: boolean }>`
    select
      coalesce(nullif(lower(trim(g.email)), ''), lower(trim(u.email))) as email,
      g.name,
      s.id as student_id,
      s.first_name || ' ' || s.last_name as child,
      c.name as class_name,
      exists (
        select 1 from contact_bookings b
        where b.evening_id = ${eveningId} and b.student_id = s.id
      ) as booked
    from guardians g
    join students s on s.id = g.student_id
    join school_classes c on c.id = s.class_id
    left join "user" u on u.id = g.user_id
    where c.closed_on = ''
      and exists (
        select 1 from contact_teachers ct
        where ct.evening_id = ${eveningId}
          and (
            exists (
              select 1 from schedule_slots sl
              where sl.teacher_id = ct.teacher_id and sl.class_id = s.class_id
            )
            or exists (
              select 1 from teacher_subjects ts
              join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
              where ts.teacher_id = ct.teacher_id and tsc.class_id = s.class_id
            )
          )
      )
  `;
  return rows.map((row) => ({
    email: row.email ?? "",
    name: row.name,
    child: row.child,
    className: row.class_name,
    studentId: row.student_id,
    booked: Boolean(row.booked),
  }));
}

async function sendContactLetters(sql: Sql, eveningId: string, kind: "open" | "remind"): Promise<ContactMailResult> {
  const evenings = await sql<{ title: string; occurs_on: string | Date; starts_at: string; ends_at: string; open: boolean }>`
    select title, occurs_on, starts_at, ends_at, open from contact_evenings where id = ${eveningId} limit 1
  `;
  const evening = evenings[0];
  if (!evening) throw new Error("Die avond bestaat niet.");
  if (!evening.open) throw new Error("Zet de avond eerst open voor ouders.");
  const letters = parentLetters(await parentSeats(sql, eveningId));
  const wanted = kind === "remind" ? letters.filter((letter) => letter.waiting.length > 0) : letters;
  const seenRows = await sql<{ email: string }>`select email from contact_notices where evening_id = ${eveningId} and kind = ${kind}`;
  const seen = new Set(seenRows.map((row) => row.email));
  const pending = wanted.filter((letter) => !seen.has(letter.email)).slice(0, 200);
  const when = evening.occurs_on instanceof Date ? evening.occurs_on.toISOString().slice(0, 10) : String(evening.occurs_on).slice(0, 10);
  const link = `${publicOrigin()}/oudercontact`;
  let sent = 0;
  let queued = 0;
  for (const letter of pending) {
    const copy = contactMail(kind, letter, { title: evening.title, occursOn: when, startsAt: evening.starts_at, endsAt: evening.ends_at }, link);
    const result = await sendSchoolMail(sql, letter.email, copy);
    if (result.status === "sent") {
      await sql`
        insert into contact_notices (evening_id, email, kind)
        values (${eveningId}, ${letter.email}, ${kind})
        on conflict do nothing
      `;
      sent += 1;
    } else {
      queued += 1;
    }
  }
  return { sent, queued, skipped: wanted.length - pending.length };
}

export async function dispatchDueReminders(sql: Sql): Promise<void> {
  const today = brusselsToday();
  const due = await sql<{ id: string }>`
    update contact_evenings
    set reminded_on = ${today}
    where remind = true and open = true and reminded_on = '' and occurs_on = ${dayAfter(today)}::date
    returning id
  `;
  for (const row of due) {
    for (let guard = 0; guard < 20; guard += 1) {
      const result = await sendContactLetters(sql, row.id, "remind");
      if (result.sent === 0 || result.queued > 0) break;
    }
  }
}

export const removeEvening = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => plain(id, 80))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ occurs_on: string | Date }>`select occurs_on from contact_evenings where id = ${data} limit 1`;
    const row = rows[0];
    if (!row) return;
    const occurs = row.occurs_on instanceof Date ? row.occurs_on.toISOString().slice(0, 10) : String(row.occurs_on).slice(0, 10);
    if (!isPastDay(occurs, brusselsToday())) throw new Error("Alleen een oudercontact dat voorbij is, kun je wissen.");
    await sql`delete from contact_evenings where id = ${data}`;
  });

export const setEveningRemind = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; remind: boolean }) => ({ id: plain(input.id, 80), remind: Boolean(input.remind) }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`update contact_evenings set remind = ${data.remind} where id = ${data.id}`;
  });

export const mailEvening = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; kind: "open" | "remind" }) => {
    if (input.kind !== "open" && input.kind !== "remind") throw new Error("Die mail bestaat niet.");
    return { id: plain(input.id, 80), kind: input.kind };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const result = await sendContactLetters(sql, data.id, data.kind);
    return { ...result, note: mailNote(result, data.kind) };
  });

