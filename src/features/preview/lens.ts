import type { Sql } from "@/lib/db";

export type Lens = {
  kind: "student" | "teacher" | "parent";
  personId: string;
  name: string;
  detail: string;
  studentId: string;
  classId: string | null;
};

export async function readLens(sql: Sql, userId: string): Promise<Lens | null> {
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  if (!admin[0]) return null;
  const rows = await sql<{ preview_kind: string; preview_id: string }>`
    select preview_kind, preview_id from user_settings where user_id = ${userId} limit 1
  `;
  const kind = rows[0]?.preview_kind;
  const personId = rows[0]?.preview_id ?? "";
  if ((kind !== "student" && kind !== "teacher" && kind !== "parent") || !personId) return null;
  if (kind === "student") {
    const people = await sql<{ first_name: string; last_name: string; class_id: string | null; class_name: string | null }>`
      select s.first_name, s.last_name, s.class_id, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      where s.id = ${personId}
      limit 1
    `;
    const person = people[0];
    if (!person) {
      await clearLens(sql, userId);
      return null;
    }
    return { kind, personId, name: `${person.first_name} ${person.last_name}`, detail: person.class_name ?? "", studentId: personId, classId: person.class_id };
  }
  if (kind === "parent") {
    if (personId.startsWith("leerling:")) {
      const studentId = personId.slice("leerling:".length);
      const people = await sql<{ first_name: string; last_name: string; class_id: string | null; class_name: string | null }>`
        select s.first_name, s.last_name, s.class_id, c.name as class_name
        from students s
        left join school_classes c on c.id = s.class_id
        where s.id = ${studentId}
        limit 1
      `;
      const person = people[0];
      if (!person) {
        await clearLens(sql, userId);
        return null;
      }
      const child = `${person.first_name} ${person.last_name}`;
      return { kind, personId, name: `Ouder van ${child}`, detail: person.class_name ?? child, studentId, classId: person.class_id };
    }
    const people = await sql<{ name: string; first_name: string; last_name: string; class_id: string | null; class_name: string | null; student_id: string }>`
      select g.name, s.first_name, s.last_name, s.class_id, c.name as class_name, s.id as student_id
      from guardians g
      join students s on s.id = g.student_id
      left join school_classes c on c.id = s.class_id
      where g.id = ${personId}
      limit 1
    `;
    const person = people[0];
    if (!person) {
      await clearLens(sql, userId);
      return null;
    }
    const child = `${person.first_name} ${person.last_name}`;
    return {
      kind,
      personId,
      name: person.name || `Ouder van ${child}`,
      detail: person.class_name ? `${child} · ${person.class_name}` : child,
      studentId: person.student_id,
      classId: person.class_id,
    };
  }
  const teachers = await sql<{ first_name: string; last_name: string; code: string }>`
    select first_name, last_name, code from teachers where id = ${personId} limit 1
  `;
  const teacher = teachers[0];
  if (!teacher) {
    await clearLens(sql, userId);
    return null;
  }
  return { kind, personId, name: `${teacher.first_name} ${teacher.last_name}`, detail: teacher.code, studentId: "", classId: null };
}

async function clearLens(sql: Sql, userId: string) {
  await sql`update user_settings set preview_kind = '', preview_id = '' where user_id = ${userId}`;
}
