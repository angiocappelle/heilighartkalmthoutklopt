import type { Sql } from "@/lib/db";

export type Lens = {
  kind: "student" | "teacher";
  personId: string;
  name: string;
  detail: string;
};

export async function readLens(sql: Sql, userId: string): Promise<Lens | null> {
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  if (!admin[0]) return null;
  const rows = await sql<{ preview_kind: string; preview_id: string }>`
    select preview_kind, preview_id from user_settings where user_id = ${userId} limit 1
  `;
  const kind = rows[0]?.preview_kind;
  const personId = rows[0]?.preview_id ?? "";
  if ((kind !== "student" && kind !== "teacher") || !personId) return null;
  if (kind === "student") {
    const people = await sql<{ first_name: string; last_name: string; class_name: string | null }>`
      select s.first_name, s.last_name, c.name as class_name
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
    return { kind, personId, name: `${person.first_name} ${person.last_name}`, detail: person.class_name ?? "" };
  }
  const teachers = await sql<{ first_name: string; last_name: string; code: string }>`
    select first_name, last_name, code from teachers where id = ${personId} limit 1
  `;
  const teacher = teachers[0];
  if (!teacher) {
    await clearLens(sql, userId);
    return null;
  }
  return { kind, personId, name: `${teacher.first_name} ${teacher.last_name}`, detail: teacher.code };
}

async function clearLens(sql: Sql, userId: string) {
  await sql`update user_settings set preview_kind = '', preview_id = '' where user_id = ${userId}`;
}
