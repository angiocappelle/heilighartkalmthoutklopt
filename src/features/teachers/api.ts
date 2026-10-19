import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import type { ClassOption, StaffBoard, SubjectOption, Teacher, TeacherSubject } from "@/features/teachers/types";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { ensureSchoolSchema } from "@/features/profile/schema";

type TeacherRow = { id: string; first_name: string; last_name: string; email: string; code: string; user_id: string | null };
type LinkRow = { id: string; teacher_id: string; subject_id: string; subject_name: string; class_id: string | null };

function cleanName(value: unknown, label: string, max = 80): string {
  if (typeof value !== "string") throw new Error(`${label} ontbreekt.`);
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > max) throw new Error(`${label} is ongeldig.`);
  return name;
}

function cleanEmail(value: unknown): string {
  if (typeof value !== "string") return "";
  const email = value.trim().toLowerCase();
  if (!email) return "";
  if (email.length > 120 || !email.includes("@") || email.startsWith("@") || email.endsWith("@")) {
    throw new Error("E-mail is ongeldig.");
  }
  return email;
}

function cleanCode(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  const code = value.trim().toUpperCase().replace(/\s+/g, "");
  if (!/^[A-Z0-9]{2,12}$/.test(code)) throw new Error("De Untis-code is 2 tot 12 letters of cijfers.");
  return code;
}

function cleanId(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length < 8) throw new Error(`${label} ontbreekt.`);
  return value;
}

async function readBoard(sql: Sql): Promise<StaffBoard> {
  const [teacherRows, linkRows, classRows, subjectRows, mfaRows] = await Promise.all([
    sql<TeacherRow>`select id, first_name, last_name, email, code, user_id from teachers order by last_name, first_name`,
    sql<LinkRow>`
      select ts.id, ts.teacher_id, ts.subject_id, s.name as subject_name, tsc.class_id
      from teacher_subjects ts
      join subjects s on s.id = ts.subject_id
      left join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    `,
    sql<{ id: string; name: string }>`select id, name from school_classes where closed_on = '' order by name`,
    sql<{ id: string; name: string }>`select id, name from subjects order by name`,
    sql<{ user_id: string; email: string }>`
      select m.user_id, u.email
      from mfa_secrets m
      join "user" u on u.id = m.user_id
      where m.enabled = true
    `,
  ]);

  const classes: ClassOption[] = classRows
    .map((row) => ({ id: row.id, name: row.name }))
    .sort((a, b) => a.name.localeCompare(b.name, "nl", { numeric: true }));
  const classOrder = new Map(classes.map((item, index) => [item.id, index]));

  const byTeacher = new Map<string, Map<string, TeacherSubject>>();
  for (const row of linkRows) {
    let subjects = byTeacher.get(row.teacher_id);
    if (!subjects) {
      subjects = new Map();
      byTeacher.set(row.teacher_id, subjects);
    }
    let subject = subjects.get(row.id);
    if (!subject) {
      subject = { id: row.id, subjectId: row.subject_id, name: row.subject_name, classIds: [] };
      subjects.set(row.id, subject);
    }
    if (row.class_id) subject.classIds.push(row.class_id);
  }

  const mfaIds = new Set(mfaRows.map((row) => row.user_id));
  const mfaEmails = new Set(mfaRows.map((row) => row.email.toLowerCase()).filter((email) => email.length > 0));

  const teachers: Teacher[] = teacherRows.map((row) => ({
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    code: row.code ?? "",
    mfa: Boolean((row.user_id && mfaIds.has(row.user_id)) || (row.email && mfaEmails.has(row.email.toLowerCase()))),
    subjects: [...(byTeacher.get(row.id)?.values() ?? [])]
      .map((subject) => ({
        ...subject,
        classIds: subject.classIds.sort((a, b) => (classOrder.get(a) ?? 0) - (classOrder.get(b) ?? 0)),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "nl")),
  }));

  const subjects: SubjectOption[] = subjectRows.map((row) => ({ id: row.id, name: row.name }));
  return { teachers, classes, subjects };
}

export const getStaff = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<StaffBoard> => {
    await ensureSchoolSchema();
    return readBoard(await requireAdmin(context.userId));
  });

export const saveTeacher = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id?: string; firstName: string; lastName: string; email: string; code?: string }) => ({
    id: input.id,
    firstName: cleanName(input.firstName, "Voornaam"),
    lastName: cleanName(input.lastName, "Achternaam"),
    email: cleanEmail(input.email),
    code: cleanCode(input.code),
  }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    if (data.email) {
      const clash = await sql<{ id: string }>`
        select id from teachers where lower(email) = ${data.email} and id <> ${data.id ?? ""} limit 1
      `;
      if (clash[0]) throw new Error("Dat e-mailadres is al in gebruik.");
    }
    if (data.code) {
      const clash = await sql<{ id: string }>`
        select id from teachers where lower(code) = lower(${data.code}) and id <> ${data.id ?? ""} limit 1
      `;
      if (clash[0]) throw new Error("Die Untis-code is al in gebruik.");
    }
    if (data.id) {
      cleanId(data.id, "Leerkracht");
      await sql`
        update teachers
        set first_name = ${data.firstName}, last_name = ${data.lastName}, email = ${data.email}, code = ${data.code}
        where id = ${data.id}
      `;
      return { id: data.id };
    }
    const id = crypto.randomUUID();
    await sql`
      insert into teachers (id, first_name, last_name, email, code)
      values (${id}, ${data.firstName}, ${data.lastName}, ${data.email}, ${data.code})
    `;
    return { id };
  });

export const deleteTeacher = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => cleanId(id, "Leerkracht"))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from teachers where id = ${data}`;
  });

export const saveAssignment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { teacherId: string; assignmentId?: string; subjectName: string; classIds: string[] }) => {
    const classIds = [...new Set((input.classIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))];
    if (classIds.length > 80) throw new Error("Te veel klassen.");
    return {
      teacherId: cleanId(input.teacherId, "Leerkracht"),
      assignmentId: input.assignmentId ? cleanId(input.assignmentId, "Vak") : null,
      subjectName: cleanName(input.subjectName, "Vak", 60),
      classIds,
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    const teacher = await sql<{ id: string }>`select id from teachers where id = ${data.teacherId}`;
    if (!teacher[0]) throw new Error("Die leerkracht bestaat niet.");
    for (const classId of data.classIds) {
      const found = await sql<{ id: string }>`select id from school_classes where id = ${classId}`;
      if (!found[0]) throw new Error("Een klas bestaat niet meer.");
    }

    const known = await sql<{ id: string }>`select id from subjects where lower(name) = lower(${data.subjectName}) limit 1`;
    let subjectId = known[0]?.id;
    if (!subjectId) {
      subjectId = crypto.randomUUID();
      await sql`insert into subjects (id, name) values (${subjectId}, ${data.subjectName})`;
    }

    const same = await sql<{ id: string }>`
      select id from teacher_subjects
      where teacher_id = ${data.teacherId} and subject_id = ${subjectId}
      limit 1
    `;
    if (same[0] && same[0].id !== data.assignmentId) throw new Error("Deze leerkracht heeft dat vak al.");

    let assignmentId = data.assignmentId;
    if (assignmentId) {
      const own = await sql<{ id: string }>`
        select id from teacher_subjects where id = ${assignmentId} and teacher_id = ${data.teacherId}
      `;
      if (!own[0]) throw new Error("Die koppeling bestaat niet.");
      await sql`update teacher_subjects set subject_id = ${subjectId} where id = ${assignmentId}`;
    } else {
      assignmentId = crypto.randomUUID();
      await sql`
        insert into teacher_subjects (id, teacher_id, subject_id)
        values (${assignmentId}, ${data.teacherId}, ${subjectId})
      `;
    }

    await sql`delete from teacher_subject_classes where teacher_subject_id = ${assignmentId}`;
    for (const classId of data.classIds) {
      await sql`
        insert into teacher_subject_classes (teacher_subject_id, class_id)
        values (${assignmentId}, ${classId})
      `;
    }
    return { id: assignmentId };
  });

export const removeAssignment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => cleanId(id, "Vak"))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from teacher_subjects where id = ${data}`;
  });
