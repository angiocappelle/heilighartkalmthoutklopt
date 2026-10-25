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

export type FamilyChildRow = {
  id: string;
  first_name: string;
  last_name: string;
  class_id: string | null;
  class_name: string | null;
  guardian_id: string;
};

function packFamily(rows: FamilyChildRow[]): FamilyChildRow[] {
  const seen = new Map<string, FamilyChildRow>();
  for (const row of rows) {
    if (!seen.has(row.id)) seen.set(row.id, row);
  }
  return [...seen.values()];
}

/** Every child of this parent, including brothers and sisters with the same address. */
export async function parentFamily(sql: Sql, lens: Lens): Promise<FamilyChildRow[]> {
  if (lens.kind !== "parent") return [];
  if (!lens.personId.startsWith("leerling:")) {
    const mine = await sql<{ email: string; user_id: string | null }>`
      select email, user_id from guardians where id = ${lens.personId} limit 1
    `;
    const email = mine[0]?.email?.trim().toLowerCase() ?? "";
    const linked = mine[0]?.user_id ?? "";
    if (email || linked) {
      const rows = await sql<FamilyChildRow>`
        select s.id, s.first_name, s.last_name, s.class_id, c.name as class_name, g.id as guardian_id
        from guardians g
        join students s on s.id = g.student_id
        left join school_classes c on c.id = s.class_id
        where (g.email <> '' and lower(g.email) = ${email})
           or (${linked} <> '' and g.user_id = ${linked})
        order by s.last_name, s.first_name, g.slot
      `;
      const packed = packFamily(rows);
      if (packed.length > 0) return packed;
    }
  }
  if (!lens.studentId) return [];
  const rows = await sql<Omit<FamilyChildRow, "guardian_id">>`
    select s.id, s.first_name, s.last_name, s.class_id, c.name as class_name
    from students s
    left join school_classes c on c.id = s.class_id
    where s.id = ${lens.studentId}
    limit 1
  `;
  return rows.map((row) => ({ ...row, guardian_id: lens.personId }));
}

/** Children linked to this login, by account or by the same e-mail. */
export async function childrenOfUser(sql: Sql, userId: string): Promise<FamilyChildRow[]> {
  const users = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  const email = users[0]?.email?.trim().toLowerCase() ?? "";
  const rows = await sql<FamilyChildRow>`
    select s.id, s.first_name, s.last_name, s.class_id, c.name as class_name, g.id as guardian_id
    from guardians g
    join students s on s.id = g.student_id
    left join school_classes c on c.id = s.class_id
    where g.user_id = ${userId}
       or (${email} <> '' and g.email <> '' and lower(g.email) = ${email})
    order by s.last_name, s.first_name, g.slot
  `;
  return packFamily(rows);
}

async function clearLens(sql: Sql, userId: string) {
  await sql`update user_settings set preview_kind = '', preview_id = '' where user_id = ${userId}`;
}
