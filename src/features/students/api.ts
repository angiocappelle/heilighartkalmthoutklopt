import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import type { ImportResult, ImportRow, Roster, SchoolClass, Student, StudentParent } from "@/features/students/types";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { rebuildMailGroups } from "@/features/messages/groups-build";
import { ensureSchoolSchema } from "@/features/profile/schema";

type ClassRow = { id: string; name: string; student_count: number | string };
type StudentRow = {
  id: string;
  first_name: string;
  last_name: string;
  student_number: string;
  class_id: string | null;
  class_name: string | null;
  email: string;
  leaves_on: string | Date | null;
  absent_days: number | string;
};

function num(value: number | string): number {
  return typeof value === "number" ? value : Number(value);
}

function cleanName(value: unknown, label: string): string {
  if (typeof value !== "string") throw new Error(`${label} ontbreekt.`);
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > 80) throw new Error(`${label} is ongeldig.`);
  return name;
}

function cleanClassName(value: unknown): string {
  if (typeof value !== "string") throw new Error("Klasnaam ontbreekt.");
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > 20) throw new Error("Klasnaam is ongeldig.");
  return name;
}

function cleanEmail(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  const email = value.trim().toLowerCase();
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("E-mail is ongeldig.");
  return email;
}

function mailOf(value: unknown): string {
  if (typeof value !== "string") return "";
  const email = value.trim().toLowerCase();
  if (!email.includes("@") || email.length > 120) return "";
  return email;
}

function cleanNumber(value: unknown): string {
  if (typeof value !== "string") return "";
  const number = value.trim();
  if (number.length > 32) throw new Error("Leerlingnummer is te lang.");
  return number;
}

async function readRoster(sql: Sql): Promise<Roster> {
  const [classRows, studentRows, parentRows] = await Promise.all([
    sql<ClassRow>`
      select c.id, c.name, count(s.id) as student_count
      from school_classes c
      left join students s on s.class_id = c.id
      where c.closed_on = ''
      group by c.id, c.name
      order by c.name
    `,
    sql<StudentRow>`
      select s.id, s.first_name, s.last_name, s.student_number, s.class_id, s.email, s.leaves_on, c.name as class_name,
        coalesce((
          select count(distinct r.occurs_on)
          from attendance_marks m
          join attendance_rolls r on r.id = m.roll_id
          where m.student_id = s.id and m.status in ('absent', 'excused')
            and r.occurs_on >= coalesce((select starts_on from school_years where phase = 'open' order by starts_on desc limit 1), case when extract(month from current_date) >= 9 then make_date(extract(year from current_date)::int, 9, 1) else make_date(extract(year from current_date)::int - 1, 9, 1) end)
            and r.occurs_on <= coalesce((select ends_on from school_years where phase = 'open' order by starts_on desc limit 1), case when extract(month from current_date) >= 9 then make_date(extract(year from current_date)::int + 1, 6, 30) else make_date(extract(year from current_date)::int, 6, 30) end)
        ), 0) as absent_days
      from students s
      left join school_classes c on c.id = s.class_id
      where coalesce(c.closed_on, '') = ''
         or (s.leaves_on is not null and s.leaves_on >= current_date)
      order by s.last_name, s.first_name
    `,
    sql<{ student_id: string; slot: number | string; name: string; email: string }>`
      select student_id, slot, name, email from guardians order by slot
    `,
  ]);

  const parents = new Map<string, StudentParent[]>();
  for (const row of parentRows) {
    const list = parents.get(row.student_id) ?? [];
    list.push({ slot: num(row.slot), name: row.name, email: row.email });
    parents.set(row.student_id, list);
  }

  const classes: SchoolClass[] = classRows
    .map((row) => ({ id: row.id, name: row.name, studentCount: num(row.student_count) }))
    .sort((a, b) => a.name.localeCompare(b.name, "nl", { numeric: true }));

  const students: Student[] = studentRows.map((row) => ({
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    studentNumber: row.student_number,
    classId: row.class_id,
    className: row.class_name,
    email: row.email ?? "",
    absentDays: num(row.absent_days),
    leavesOn: row.leaves_on ? String(row.leaves_on).slice(0, 10) : "",
    parents: parents.get(row.id) ?? [],
  }));

  return { classes, students };
}

async function findClass(sql: Sql, name: string): Promise<string | null> {
  const rows = await sql<{ id: string }>`select id from school_classes where lower(name) = lower(${name}) and closed_on = '' limit 1`;
  return rows[0]?.id ?? null;
}

export const getRoster = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<Roster> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    return readRoster(sql);
  });

export const createClass = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((name: string) => cleanClassName(name))
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    if (await findClass(sql, data)) throw new Error("Die klas bestaat al.");
    const id = crypto.randomUUID();
    await sql`insert into school_classes (id, name) values (${id}, ${data})`;
    return { id };
  });

export const deleteClass = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    if (typeof id !== "string" || id.length < 8) throw new Error("Klas ontbreekt.");
    return id;
  })
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from school_classes where id = ${data}`;
  });

export const saveStudent = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    id?: string;
    firstName: string;
    lastName: string;
    studentNumber: string;
    classId: string | null;
    email: string;
  }) => ({
    id: input.id,
    firstName: cleanName(input.firstName, "Voornaam"),
    lastName: cleanName(input.lastName, "Achternaam"),
    studentNumber: cleanNumber(input.studentNumber),
    classId: input.classId,
    email: cleanEmail(input.email),
  }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    if (data.classId) {
      const found = await sql<{ id: string }>`select id from school_classes where id = ${data.classId}`;
      if (!found[0]) throw new Error("Die klas bestaat niet.");
    }
    if (data.studentNumber) {
      const clash = await sql<{ id: string }>`
        select id from students where student_number = ${data.studentNumber} and id <> ${data.id ?? ""} limit 1
      `;
      if (clash[0]) throw new Error("Dat leerlingnummer is al in gebruik.");
    }
    if (data.email) {
      const clash = await sql<{ id: string }>`
        select id from students where lower(email) = ${data.email} and id <> ${data.id ?? ""} limit 1
      `;
      if (clash[0]) throw new Error("Dat e-mailadres hoort al bij een leerling.");
    }
    if (data.id) {
      await sql`
        update students
        set first_name = ${data.firstName},
            last_name = ${data.lastName},
            student_number = ${data.studentNumber},
            class_id = ${data.classId},
            email = ${data.email},
            leaves_on = case when ${data.classId}::text is not null then null else leaves_on end
        where id = ${data.id}
      `;
      return { id: data.id };
    }
    const id = crypto.randomUUID();
    await sql`
      insert into students (id, first_name, last_name, student_number, class_id, email)
      values (${id}, ${data.firstName}, ${data.lastName}, ${data.studentNumber}, ${data.classId}, ${data.email})
    `;
    return { id };
  });

export const deleteStudent = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    if (typeof id !== "string" || id.length < 8) throw new Error("Leerling ontbreekt.");
    return id;
  })
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    await sql`delete from students where id = ${data}`;
  });

export const assignStudent = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { studentId: string; classId: string | null }) => {
    if (!input.studentId) throw new Error("Leerling ontbreekt.");
    return { studentId: input.studentId, classId: input.classId };
  })
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin(context.userId);
    if (data.classId) {
      const found = await sql<{ id: string }>`select id from school_classes where id = ${data.classId}`;
      if (!found[0]) throw new Error("Die klas bestaat niet.");
    }
    await sql`update students set class_id = ${data.classId}, leaves_on = case when ${data.classId}::text is not null then null else leaves_on end where id = ${data.studentId}`;
  });

export const importStudents = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((rows: ImportRow[]) => {
    if (!Array.isArray(rows) || rows.length === 0 || rows.length > 2000) throw new Error("Geen leerlingen om te importeren.");
    return rows.map((row) => ({
      firstName: cleanName(row.firstName, "Voornaam"),
      lastName: cleanName(row.lastName, "Achternaam"),
      className: typeof row.className === "string" ? row.className.trim() : "",
      studentNumber: cleanNumber(row.studentNumber ?? ""),
      email: mailOf(row.email),
    }));
  })
  .handler(async ({ context, data }): Promise<ImportResult> => {
    const sql = await requireAdmin(context.userId);
    const result: ImportResult = { created: 0, updated: 0, classesCreated: 0 };
    const classIds = new Map<string, string>();

    for (const row of data) {
      let classId: string | null = null;
      if (row.className) {
        if (row.className.length > 20) throw new Error("Een klasnaam is te lang.");
        const key = row.className.toLowerCase();
        const cached = classIds.get(key);
        if (cached) {
          classId = cached;
        } else {
          const existing = await findClass(sql, row.className);
          if (existing) {
            classId = existing;
          } else {
            classId = crypto.randomUUID();
            await sql`insert into school_classes (id, name) values (${classId}, ${row.className})`;
            result.classesCreated += 1;
          }
          classIds.set(key, classId);
        }
      }

      let existingId: string | null = null;
      if (row.studentNumber) {
        const byNumber = await sql<{ id: string }>`select id from students where student_number = ${row.studentNumber} limit 1`;
        existingId = byNumber[0]?.id ?? null;
      }
      if (!existingId) {
        const byName = await sql<{ id: string }>`
          select id from students
          where lower(first_name) = lower(${row.firstName})
            and lower(last_name) = lower(${row.lastName})
            and student_number = ''
          limit 1
        `;
        existingId = byName[0]?.id ?? null;
      }

      if (existingId) {
        await sql`
          update students
          set first_name = ${row.firstName},
              last_name = ${row.lastName},
              student_number = ${row.studentNumber},
              class_id = coalesce(${classId}, class_id),
              email = case when ${row.email} = '' then email else ${row.email} end
          where id = ${existingId}
        `;
        result.updated += 1;
      } else {
        const id = crypto.randomUUID();
        await sql`
          insert into students (id, first_name, last_name, student_number, class_id, email)
          values (${id}, ${row.firstName}, ${row.lastName}, ${row.studentNumber}, ${classId}, ${row.email})
        `;
        result.created += 1;
      }
    }

    await rebuildMailGroups(sql);
    return result;
  });
