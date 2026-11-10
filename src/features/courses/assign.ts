import { createServerFn } from "@tanstack/react-start";
import { assertStaffMfa } from "@/features/mfa/api";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { readLens } from "@/features/preview/lens";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";

export type TeachingClass = { id: string; name: string };
export type TeachingPerson = { id: string; name: string };

export type TeachingSubject = {
  id: string;
  name: string;
  classes: TeachingClass[];
  colleagues: TeachingPerson[];
};

export type TeachingDesk =
  | { ready: false; note: string }
  | {
      ready: true;
      teacherName: string;
      forSomeoneElse: boolean;
      subjects: TeachingSubject[];
      classes: TeachingClass[];
      people: TeachingPerson[];
      knownSubjects: string[];
    };

function cleanName(value: unknown): string {
  if (typeof value !== "string") throw new Error("Vak ontbreekt.");
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > 60) throw new Error("Vak is ongeldig.");
  return name;
}

function cleanId(value: unknown, label: string): string {
  if (typeof value !== "string") throw new Error(`${label} ontbreekt.`);
  const id = value.trim();
  if (id.length < 4 || id.length > 80) throw new Error(`${label} ontbreekt.`);
  return id;
}

async function openSql(): Promise<Sql> {
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  return getSql();
}

async function teacherOf(sql: Sql, userId: string): Promise<{ teacherId: string; name: string; forSomeoneElse: boolean } | null> {
  const lens = await readLens(sql, userId);
  if (lens?.kind === "student" || lens?.kind === "parent") return null;
  const teacherId = lens?.kind === "teacher"
    ? lens.personId
    : (await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`)[0]?.id;
  if (!teacherId) return null;
  const rows = await sql<{ id: string; first_name: string; last_name: string }>`
    select id, first_name, last_name from teachers where id = ${teacherId} limit 1
  `;
  const row = rows[0];
  if (!row) return null;
  return { teacherId: row.id, name: `${row.first_name} ${row.last_name}`.trim(), forSomeoneElse: lens?.kind === "teacher" };
}

async function requireTeacher(userId: string): Promise<{ sql: Sql; teacherId: string }> {
  const sql = await openSql();
  await assertStaffMfa(sql, userId);
  const teacher = await teacherOf(sql, userId);
  if (!teacher) throw new Error("Dit scherm is voor een leerkracht.");
  return { sql, teacherId: teacher.teacherId };
}

async function ownSubject(sql: Sql, teacherId: string, assignmentId: string): Promise<{ id: string; subject_id: string }> {
  const rows = await sql<{ id: string; subject_id: string }>`
    select id, subject_id from teacher_subjects
    where id = ${assignmentId} and teacher_id = ${teacherId}
    limit 1
  `;
  if (!rows[0]) throw new Error("Dit vak staat niet bij jou.");
  return rows[0];
}

async function openClass(sql: Sql, classId: string): Promise<void> {
  const rows = await sql<{ id: string }>`select id from school_classes where id = ${classId} and closed_on = '' limit 1`;
  if (!rows[0]) throw new Error("Die klas bestaat niet.");
}

export const getMyTeaching = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<TeachingDesk> => {
    const sql = await openSql();
    const lens = await readLens(sql, context.userId);
    if (lens?.kind === "student") {
      return { ready: false, note: "Je bekijkt een leerling. Klassen en collega's horen bij een leerkracht." };
    }
    const teacher = await teacherOf(sql, context.userId);
    if (!teacher) {
      return { ready: false, note: "Dit scherm is voor een leerkracht. Koppel je account bij Leerkrachten, of bekijk de site als die leerkracht." };
    }

    const [subjectRows, classRows, peopleRows, knownRows] = await Promise.all([
      sql<{ id: string; name: string }>`
        select ts.id, s.name
        from teacher_subjects ts
        join subjects s on s.id = ts.subject_id
        where ts.teacher_id = ${teacher.teacherId}
        order by s.name
      `,
      sql<{ id: string; name: string }>`select id, name from school_classes where closed_on = '' order by name`,
      sql<{ id: string; first_name: string; last_name: string }>`
        select id, first_name, last_name from teachers
        where id <> ${teacher.teacherId}
        order by last_name, first_name
      `,
      sql<{ name: string }>`select name from subjects order by name`,
    ]);

    const ids = subjectRows.map((row) => row.id);
    const classLinks = ids.length === 0 ? [] : await sql<{ teacher_subject_id: string; id: string; name: string }>`
      select tsc.teacher_subject_id, c.id, c.name
      from teacher_subject_classes tsc
      join school_classes c on c.id = tsc.class_id
      where tsc.teacher_subject_id = any(${ids})
      order by c.name
    `;
    const colleagueRows = ids.length === 0 ? [] : await sql<{ assignment_id: string; teacher_id: string; first_name: string; last_name: string }>`
      select distinct mine.id as assignment_id, other_teacher.id as teacher_id, other_teacher.first_name, other_teacher.last_name
      from teacher_subjects mine
      join teacher_subject_classes my_class on my_class.teacher_subject_id = mine.id
      join teacher_subjects other on other.subject_id = mine.subject_id and other.teacher_id <> mine.teacher_id
      join teacher_subject_classes their_class on their_class.teacher_subject_id = other.id and their_class.class_id = my_class.class_id
      join teachers other_teacher on other_teacher.id = other.teacher_id
      where mine.teacher_id = ${teacher.teacherId}
    `;

    const byClass = new Map<string, TeachingClass[]>();
    for (const row of classLinks) {
      const list = byClass.get(row.teacher_subject_id) ?? [];
      list.push({ id: row.id, name: row.name });
      byClass.set(row.teacher_subject_id, list);
    }
    const byColleague = new Map<string, TeachingPerson[]>();
    for (const row of colleagueRows) {
      const list = byColleague.get(row.assignment_id) ?? [];
      list.push({ id: row.teacher_id, name: `${row.first_name} ${row.last_name}`.trim() });
      byColleague.set(row.assignment_id, list);
    }

    const subjects: TeachingSubject[] = subjectRows.map((row) => ({
      id: row.id,
      name: row.name,
      classes: (byClass.get(row.id) ?? []).sort((a, b) => a.name.localeCompare(b.name, "nl", { numeric: true })),
      colleagues: (byColleague.get(row.id) ?? []).sort((a, b) => a.name.localeCompare(b.name, "nl")),
    }));

    return {
      ready: true,
      teacherName: teacher.name,
      forSomeoneElse: teacher.forSomeoneElse,
      subjects,
      classes: classRows
        .map((row) => ({ id: row.id, name: row.name }))
        .sort((a, b) => a.name.localeCompare(b.name, "nl", { numeric: true })),
      people: peopleRows.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}`.trim() })),
      knownSubjects: knownRows.map((row) => row.name),
    };
  });

export const addMySubject = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { name: string; classIds: string[] }) => {
    const classIds = [...new Set((input.classIds ?? []).map((id) => cleanId(id, "Klas")))];
    if (classIds.length < 1) throw new Error("Kies minstens één klas.");
    if (classIds.length > 80) throw new Error("Te veel klassen.");
    return { name: cleanName(input.name), classIds };
  })
  .handler(async ({ context, data }) => {
    const { sql, teacherId } = await requireTeacher(context.userId);
    for (const classId of data.classIds) await openClass(sql, classId);
    const known = await sql<{ id: string }>`select id from subjects where lower(name) = lower(${data.name}) limit 1`;
    let subjectId = known[0]?.id;
    if (!subjectId) {
      subjectId = crypto.randomUUID();
      await sql`insert into subjects (id, name) values (${subjectId}, ${data.name})`;
    }
    const same = await sql<{ id: string }>`
      select id from teacher_subjects where teacher_id = ${teacherId} and subject_id = ${subjectId} limit 1
    `;
    if (same[0]) throw new Error("Je geeft dat vak al. Voeg daar een klas aan toe.");
    const id = crypto.randomUUID();
    await sql`insert into teacher_subjects (id, teacher_id, subject_id) values (${id}, ${teacherId}, ${subjectId})`;
    for (const classId of data.classIds) {
      await sql`insert into teacher_subject_classes (teacher_subject_id, class_id) values (${id}, ${classId}) on conflict do nothing`;
    }
    return { id };
  });

export const addMyClass = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { assignmentId: string; classId: string }) => ({
    assignmentId: cleanId(input.assignmentId, "Vak"),
    classId: cleanId(input.classId, "Klas"),
  }))
  .handler(async ({ context, data }) => {
    const { sql, teacherId } = await requireTeacher(context.userId);
    await ownSubject(sql, teacherId, data.assignmentId);
    await openClass(sql, data.classId);
    await sql`
      insert into teacher_subject_classes (teacher_subject_id, class_id)
      values (${data.assignmentId}, ${data.classId})
      on conflict do nothing
    `;
  });

export const removeMyClass = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { assignmentId: string; classId: string }) => ({
    assignmentId: cleanId(input.assignmentId, "Vak"),
    classId: cleanId(input.classId, "Klas"),
  }))
  .handler(async ({ context, data }) => {
    const { sql, teacherId } = await requireTeacher(context.userId);
    await ownSubject(sql, teacherId, data.assignmentId);
    await sql`delete from teacher_subject_classes where teacher_subject_id = ${data.assignmentId} and class_id = ${data.classId}`;
  });

export const addColleague = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { assignmentId: string; teacherId: string }) => ({
    assignmentId: cleanId(input.assignmentId, "Vak"),
    teacherId: cleanId(input.teacherId, "Collega"),
  }))
  .handler(async ({ context, data }) => {
    const { sql, teacherId } = await requireTeacher(context.userId);
    if (data.teacherId === teacherId) throw new Error("Je kan jezelf niet als collega toevoegen.");
    const mine = await ownSubject(sql, teacherId, data.assignmentId);
    const person = await sql<{ id: string }>`select id from teachers where id = ${data.teacherId} limit 1`;
    if (!person[0]) throw new Error("Die collega bestaat niet.");
    const classes = await sql<{ class_id: string }>`select class_id from teacher_subject_classes where teacher_subject_id = ${mine.id}`;
    if (classes.length === 0) throw new Error("Hang eerst een klas aan dit vak.");
    const existing = await sql<{ id: string }>`
      select id from teacher_subjects where teacher_id = ${data.teacherId} and subject_id = ${mine.subject_id} limit 1
    `;
    let otherId = existing[0]?.id;
    if (!otherId) {
      otherId = crypto.randomUUID();
      await sql`insert into teacher_subjects (id, teacher_id, subject_id) values (${otherId}, ${data.teacherId}, ${mine.subject_id})`;
    }
    for (const row of classes) {
      await sql`
        insert into teacher_subject_classes (teacher_subject_id, class_id)
        values (${otherId}, ${row.class_id})
        on conflict do nothing
      `;
    }
  });

export const removeColleague = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { assignmentId: string; teacherId: string }) => ({
    assignmentId: cleanId(input.assignmentId, "Vak"),
    teacherId: cleanId(input.teacherId, "Collega"),
  }))
  .handler(async ({ context, data }) => {
    const { sql, teacherId } = await requireTeacher(context.userId);
    const mine = await ownSubject(sql, teacherId, data.assignmentId);
    const existing = await sql<{ id: string }>`
      select id from teacher_subjects where teacher_id = ${data.teacherId} and subject_id = ${mine.subject_id} limit 1
    `;
    const otherId = existing[0]?.id;
    if (!otherId) return;
    await sql`
      delete from teacher_subject_classes
      where teacher_subject_id = ${otherId}
        and class_id in (select class_id from teacher_subject_classes where teacher_subject_id = ${mine.id})
    `;
    const left = await sql<{ class_id: string }>`select class_id from teacher_subject_classes where teacher_subject_id = ${otherId} limit 1`;
    if (!left[0]) await sql`delete from teacher_subjects where id = ${otherId}`;
  });

export const dropMySubject = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => cleanId(id, "Vak"))
  .handler(async ({ context, data }) => {
    const { sql, teacherId } = await requireTeacher(context.userId);
    await ownSubject(sql, teacherId, data);
    await sql`delete from teacher_subjects where id = ${data} and teacher_id = ${teacherId}`;
  });
