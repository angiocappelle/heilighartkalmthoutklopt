import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import type { CareCategory, CareDesk, CareMeasure, CareNote, CareRole, MeasureKind } from "@/features/care/types";
import { readLens } from "@/features/preview/lens";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { assertStaffMfa } from "@/features/mfa/api";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

const categories = new Set<CareCategory>(["care", "discipline", "medical", "parents"]);
const measureKinds = new Set<MeasureKind>(["stimulate", "compensate", "remediate", "dispense"]);

type Access = {
  role: CareRole;
  userId: string;
  name: string;
  teacherId: string | null;
  studentId: string | null;
  childIds: string[];
};

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().slice(0, max);
}

function idOf(value: unknown): string {
  if (typeof value !== "string" || value.length < 8 || value.length > 80) throw new Error("Leerling ontbreekt.");
  return value;
}

function day(value: string | Date | null | undefined): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function optionalDay(value: unknown): string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

async function linkPeople(sql: Sql, userId: string) {
  const users = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  const email = users[0]?.email?.toLowerCase() ?? "";
  if (!email) return;
  await sql`update students set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  await sql`update teachers set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  await sql`update guardians set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
}

async function readAccess(sql: Sql, userId: string): Promise<Access> {
  await assertStaffMfa(sql, userId);
  await linkPeople(sql, userId);
  const users = await sql<{ name: string }>`select name from "user" where id = ${userId} limit 1`;
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const care = await sql<{ user_id: string }>`select user_id from care_members where user_id = ${userId} limit 1`;
  const teachers = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  const students = await sql<{ id: string }>`select id from students where user_id = ${userId} limit 1`;
  const children = await sql<{ id: string }>`select student_id as id from guardians where user_id = ${userId}`;
  const teacherId = teachers[0]?.id ?? null;
  const studentId = students[0]?.id ?? null;
  const childIds = children.map((row) => row.id);
  const role: CareRole = admin[0] ? "admin" : care[0] ? "care" : teacherId ? "teacher" : studentId || childIds.length ? "family" : "none";
  const lens = await readLens(sql, userId);
  if (lens?.kind === "student") return { role: "family", userId, name: lens.name, teacherId: null, studentId: lens.personId, childIds: [] };
  if (lens?.kind === "teacher") return { role: "teacher", userId, name: lens.name, teacherId: lens.personId, studentId: null, childIds: [] };
  return { role, userId, name: users[0]?.name || "Onbekend", teacherId, studentId, childIds };
}

async function teaches(sql: Sql, teacherId: string, studentId: string): Promise<boolean> {
  const rows = await sql<{ id: string }>`
    select s.id from students s
    join teacher_subject_classes tsc on tsc.class_id = s.class_id
    join teacher_subjects ts on ts.id = tsc.teacher_subject_id
    where s.id = ${studentId} and ts.teacher_id = ${teacherId}
    limit 1
  `;
  return Boolean(rows[0]);
}

/** Staff may open a dossier. Family never does. */
async function canOpen(sql: Sql, access: Access, studentId: string): Promise<boolean> {
  if (access.role === "admin" || access.role === "care") return true;
  if (access.role === "teacher" && access.teacherId) return teaches(sql, access.teacherId, studentId);
  return false;
}

export const getCareDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { studentId?: string; category?: string; from?: string; to?: string; query?: string } | undefined) => ({
    studentId: typeof input?.studentId === "string" ? input.studentId : "",
    category: categories.has(input?.category as CareCategory) ? (input?.category as CareCategory) : "",
    from: optionalDay(input?.from),
    to: optionalDay(input?.to),
    query: plain(input?.query, 60).replace(/[%_]/g, ""),
  }))
  .handler(async ({ context, data }): Promise<CareDesk> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const access = await readAccess(sql, context.userId);
    const team = access.role === "admin" ? await readTeam(sql) : [];
    if (access.role === "none") return { role: "none", students: [], file: null, team };

    if (access.role === "family") {
      const students = await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
        select distinct s.id, s.first_name, s.last_name, c.name as class_name
        from students s
        left join school_classes c on c.id = s.class_id
        left join guardians g on g.student_id = s.id and g.user_id = ${access.userId}
        where s.user_id = ${access.userId} or g.user_id = ${access.userId} or s.id = ${access.studentId}
        order by s.last_name, s.first_name
      `;
      const mine = students.map(studentOf);
      const chosen = mine.find((item) => item.id === data.studentId) ?? mine[0] ?? null;
      if (!chosen) return { role: "family", students: mine, file: null, team };
      const measures = await measuresFor(sql, chosen.id, true);
      return {
        role: "family",
        students: mine,
        team,
        file: { student: chosen, notes: [], measures, canWrite: false, canShare: false, canModerate: false },
      };
    }

    const needle = data.query ? `%${data.query}%` : "";
    const rows = access.role === "teacher"
      ? await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
          select distinct s.id, s.first_name, s.last_name, c.name as class_name
          from students s
          join teacher_subject_classes tsc on tsc.class_id = s.class_id
          join teacher_subjects ts on ts.id = tsc.teacher_subject_id
          left join school_classes c on c.id = s.class_id
          where ts.teacher_id = ${access.teacherId}
            and (${needle} = '' or s.first_name || ' ' || s.last_name ilike ${needle})
          order by s.last_name, s.first_name
          limit 150
        `
      : await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
          select s.id, s.first_name, s.last_name, c.name as class_name
          from students s
          left join school_classes c on c.id = s.class_id
          where ${needle} = '' or s.first_name || ' ' || s.last_name ilike ${needle}
          order by s.last_name, s.first_name
          limit 150
        `;
    const students = rows.map(studentOf);
    const ownRows = await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
      select distinct s.id, s.first_name, s.last_name, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      left join guardians g on g.student_id = s.id and g.user_id = ${access.userId}
      where s.user_id = ${access.userId} or g.user_id = ${access.userId}
    `;
    const known = new Set(students.map((item) => item.id));
    const roster = [...students, ...ownRows.map(studentOf).filter((item) => !known.has(item.id))];
    const student = roster.find((item) => item.id === data.studentId);
    if (!student) return { role: access.role, students: roster, file: null, team };
    if (!(await canOpen(sql, access, student.id))) {
      const own = student.id === access.studentId || access.childIds.includes(student.id);
      if (!own) return { role: access.role, students: roster, file: null, team };
      return {
        role: access.role,
        students: roster,
        team,
        file: { student, notes: [], measures: await measuresFor(sql, student.id, true), canWrite: false, canShare: false, canModerate: false },
      };
    }
    const notes = await notesFor(sql, access, student.id, data.category, data.from, data.to);
    const measures = await measuresFor(sql, student.id, false);
    return {
      role: access.role,
      students: roster,
      team,
      file: {
        student,
        notes,
        measures,
        canWrite: true,
        canShare: access.role === "admin" || access.role === "care",
        canModerate: access.role === "admin" || access.role === "care",
      },
    };
  });

function studentOf(row: { id: string; first_name: string; last_name: string; class_name: string | null }) {
  return { id: row.id, name: `${row.first_name} ${row.last_name}`, className: row.class_name };
}

async function notesFor(sql: Sql, access: Access, studentId: string, category: string, from: string, to: string): Promise<CareNote[]> {
  const fromDay = from || null;
  const toDay = to || null;
  const categoryOrNull = category || null;
  const rows = await sql<{ id: string; category: string; title: string; body: string; confidential: boolean; noted_on: string | Date; author_id: string; author_name: string }>`
    select id, category, title, body, confidential, noted_on, author_id, author_name
    from care_notes
    where student_id = ${studentId}
      and (${categoryOrNull}::text is null or category = ${categoryOrNull})
      and (${fromDay}::date is null or noted_on >= ${fromDay}::date)
      and (${toDay}::date is null or noted_on <= ${toDay}::date)
    order by noted_on desc, created_at desc
    limit 200
  `;
  const staff = access.role === "admin" || access.role === "care";
  return rows
    .filter((row) => !row.confidential || staff || row.author_id === access.userId)
    .filter((row) => categories.has(row.category as CareCategory))
    .map((row) => ({
      id: row.id,
      category: row.category as CareCategory,
      title: row.title,
      body: row.body,
      confidential: row.confidential,
      notedOn: day(row.noted_on),
      authorName: row.author_name,
      mine: row.author_id === access.userId,
    }));
}

async function measuresFor(sql: Sql, studentId: string, sharedOnly: boolean): Promise<CareMeasure[]> {
  const rows = await sql<{ id: string; kind: string; title: string; detail: string; shared: boolean; active: boolean }>`
    select id, kind, title, detail, shared, active
    from care_measures
    where student_id = ${studentId} and (${sharedOnly} = false or shared = true)
    order by active desc, created_at desc
  `;
  return rows
    .filter((row) => measureKinds.has(row.kind as MeasureKind))
    .map((row) => ({ id: row.id, kind: row.kind as MeasureKind, title: row.title, detail: row.detail, shared: row.shared, active: row.active }));
}

async function readTeam(sql: Sql) {
  const rows = await sql<{ user_id: string; name: string; email: string }>`
    select u.id as user_id, u.name, u.email
    from care_members m
    join "user" u on u.id = m.user_id
    order by u.name
  `;
  return rows.map((row) => ({ userId: row.user_id, name: row.name, email: row.email }));
}

export const saveCareNote = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { studentId: string; category: string; title: string; body: string; confidential: boolean; notedOn: string }) => {
    const title = plain(input.title, 140);
    const body = plain(input.body, 4000);
    if (title.length < 2) throw new Error("Geef de fiche een titel.");
    if (!categories.has(input.category as CareCategory)) throw new Error("Kies een categorie.");
    return {
      studentId: idOf(input.studentId),
      category: input.category as CareCategory,
      title,
      body,
      confidential: Boolean(input.confidential),
      notedOn: optionalDay(input.notedOn),
    };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const access = await readAccess(sql, context.userId);
    if (!(await canOpen(sql, access, data.studentId))) throw new Error("Je mag geen fiche schrijven voor deze leerling.");
    const notedOn = data.notedOn || new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(new Date());
    const who = await sql<{ first_name: string; last_name: string }>`select first_name, last_name from students where id = ${data.studentId} limit 1`;
    await sql`
      insert into care_notes (id, student_id, author_id, author_name, category, title, body, confidential, noted_on)
      values (${crypto.randomUUID()}, ${data.studentId}, ${access.userId}, ${plain(access.name, 80)}, ${data.category}, ${data.title}, ${data.body}, ${data.confidential}, ${notedOn})
    `;
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: access.userId,
      area: "zorg",
      action: "fiche",
      target: who[0] ? `${who[0].first_name} ${who[0].last_name}` : "leerling",
      detail: data.confidential ? `${data.title} (vertrouwelijk)` : data.title,
    });
  });

export const deleteCareNote = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => idOf(id))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const access = await readAccess(sql, context.userId);
    const rows = await sql<{ author_id: string; student_id: string; title: string }>`select author_id, student_id, title from care_notes where id = ${data} limit 1`;
    const note = rows[0];
    if (!note) return;
    const staff = access.role === "admin" || access.role === "care";
    if (note.author_id !== access.userId && !staff) throw new Error("Enkel de auteur, het zorgteam of de directie kan deze fiche schrappen.");
    if (!(await canOpen(sql, access, note.student_id))) throw new Error("Geen toegang.");
    const who = await sql<{ first_name: string; last_name: string }>`select first_name, last_name from students where id = ${note.student_id} limit 1`;
    await sql`delete from care_notes where id = ${data}`;
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: access.userId,
      area: "zorg",
      action: "fiche geschrapt",
      target: who[0] ? `${who[0].first_name} ${who[0].last_name}` : "leerling",
      detail: note.title,
    });
  });

export const saveCareMeasure = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { studentId: string; kind: string; title: string; detail: string; shared?: boolean }) => {
    const title = plain(input.title, 140);
    if (title.length < 2) throw new Error("Geef de maatregel een naam.");
    if (!measureKinds.has(input.kind as MeasureKind)) throw new Error("Kies een STICORDI-soort.");
    return {
      studentId: idOf(input.studentId),
      kind: input.kind as MeasureKind,
      title,
      detail: plain(input.detail, 1000),
      shared: Boolean(input.shared),
    };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const access = await readAccess(sql, context.userId);
    if (!(await canOpen(sql, access, data.studentId))) throw new Error("Je mag geen maatregel toevoegen voor deze leerling.");
    const shared = (access.role === "admin" || access.role === "care") && data.shared;
    await sql`
      insert into care_measures (id, student_id, author_id, kind, title, detail, shared)
      values (${crypto.randomUUID()}, ${data.studentId}, ${access.userId}, ${data.kind}, ${data.title}, ${data.detail}, ${shared})
    `;
  });

export const setMeasureFlags = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; active: boolean; shared: boolean }) => ({
    id: idOf(input.id),
    active: Boolean(input.active),
    shared: Boolean(input.shared),
  }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const access = await readAccess(sql, context.userId);
    const rows = await sql<{ student_id: string; shared: boolean }>`select student_id, shared from care_measures where id = ${data.id} limit 1`;
    const measure = rows[0];
    if (!measure || !(await canOpen(sql, access, measure.student_id))) throw new Error("Geen toegang.");
    const staff = access.role === "admin" || access.role === "care";
    if (data.shared !== measure.shared && !staff) throw new Error("Enkel het zorgteam of de directie deelt een maatregel met het gezin.");
    await sql`update care_measures set active = ${data.active}, shared = ${staff ? data.shared : measure.shared} where id = ${data.id}`;
  });

export const addCareMember = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((email: string) => {
    const clean = plain(email, 120).toLowerCase();
    if (!clean.includes("@")) throw new Error("Geef het e-mailadres van een personeelslid.");
    return clean;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`update teachers set user_id = u.id from "user" u where lower(u.email) = lower(teachers.email) and teachers.user_id is null`;
    const users = await sql<{ id: string }>`
      select u.id from "user" u
      where lower(u.email) = ${data}
        and (
          exists (select 1 from teachers t where t.user_id = u.id)
          or exists (select 1 from staff_roles r where r.user_id = u.id and r.role = 'admin')
        )
      limit 1
    `;
    if (!users[0]) throw new Error("Geen personeelsaccount met dat adres. De persoon moet eerst aangemeld zijn.");
    await sql`insert into care_members (user_id) values (${users[0].id}) on conflict (user_id) do nothing`;
  });

export const removeCareMember = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((userId: string) => idOf(userId))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`delete from care_members where user_id = ${data}`;
  });
