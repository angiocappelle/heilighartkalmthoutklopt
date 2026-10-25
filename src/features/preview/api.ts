import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { readLens } from "@/features/preview/lens";
import { authMiddleware } from "@/lib/auth/middleware";

export type ViewPerson = { id: string; name: string; detail: string };
export type ViewState = {
  admin: boolean;
  viewing: { kind: "student" | "teacher" | "parent"; id: string; name: string; detail: string } | null;
  students: ViewPerson[];
  teachers: ViewPerson[];
  parents: ViewPerson[];
};

export const getViewState = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<ViewState> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
    if (!admin[0]) return { admin: false, viewing: null, students: [], teachers: [], parents: [] };
    const lens = await readLens(sql, context.userId);
    const students = await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
      select s.id, s.first_name, s.last_name, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      order by c.name, s.last_name
      limit 80
    `;
    const teachers = await sql<{ id: string; first_name: string; last_name: string; code: string }>`
      select id, first_name, last_name, code from teachers order by last_name limit 80
    `;
    const parents = await sql<{ id: string; name: string; first_name: string; last_name: string; class_name: string | null }>`
      select g.id, g.name, s.first_name, s.last_name, c.name as class_name
      from guardians g
      join students s on s.id = g.student_id
      left join school_classes c on c.id = s.class_id
      where g.name <> ''
      order by s.last_name, s.first_name, g.name
      limit 120
    `;
    const bareStudents = await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
      select s.id, s.first_name, s.last_name, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      where not exists (select 1 from guardians g where g.student_id = s.id and g.name <> '')
      order by c.name, s.last_name, s.first_name
      limit 120
    `;
    const listedParents = [
      ...parents.map((row) => ({
        id: row.id,
        name: row.name || `Ouder van ${row.first_name} ${row.last_name}`,
        detail: row.class_name ? `${row.first_name} ${row.last_name} · ${row.class_name}` : `${row.first_name} ${row.last_name}`,
      })),
      ...bareStudents.map((row) => ({
        id: `leerling:${row.id}`,
        name: `Ouder van ${row.first_name} ${row.last_name}`,
        detail: row.class_name ? `${row.first_name} ${row.last_name} · ${row.class_name}` : `${row.first_name} ${row.last_name}`,
      })),
    ];
    return {
      admin: true,
      viewing: lens ? { kind: lens.kind, id: lens.personId, name: lens.name, detail: lens.detail } : null,
      students: students.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}`, detail: row.class_name ?? "Geen klas" })),
      teachers: teachers.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}`, detail: row.code || "Geen code" })),
      parents: listedParents.slice(0, 160),
    };
  });

export const setView = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { kind: string; id: string }) => {
    if (input.kind !== "student" && input.kind !== "teacher" && input.kind !== "parent") throw new Error("Kies een leerling, een leerkracht of een ouder.");
    if (typeof input.id !== "string" || input.id.length < 4 || input.id.length > 90) throw new Error("Die persoon bestaat niet.");
    return { kind: input.kind, id: input.id };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const found = data.kind === "student"
      ? await sql<{ id: string; label: string }>`select id, first_name || ' ' || last_name as label from students where id = ${data.id} limit 1`
      : data.kind === "teacher"
        ? await sql<{ id: string; label: string }>`select id, first_name || ' ' || last_name as label from teachers where id = ${data.id} limit 1`
        : data.id.startsWith("leerling:")
          ? await sql<{ id: string; label: string }>`
              select ${data.id} as id, 'Ouder van ' || first_name || ' ' || last_name as label
              from students where id = ${data.id.slice("leerling:".length)} limit 1
            `
          : await sql<{ id: string; label: string }>`
              select g.id, coalesce(nullif(g.name, ''), 'Ouder van ' || s.first_name || ' ' || s.last_name) as label
              from guardians g join students s on s.id = g.student_id
              where g.id = ${data.id} limit 1
            `;
    if (!found[0]) throw new Error("Die persoon staat niet in de administratie.");
    await sql`
      insert into user_settings (user_id, preview_kind, preview_id)
      values (${context.userId}, ${data.kind}, ${data.id})
      on conflict (user_id) do update set preview_kind = excluded.preview_kind, preview_id = excluded.preview_id, updated_at = now()
    `;
    const { recordAudit } = await import("@/features/audit/log");
    const who = data.kind === "student" ? "leerling" : data.kind === "teacher" ? "leerkracht" : "ouder";
    await recordAudit(sql, { actorId: context.userId, area: "meekijken", action: "openen", target: found[0].label, detail: `als ${who}` });
  });

export const clearView = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`update user_settings set preview_kind = '', preview_id = '' where user_id = ${context.userId}`;
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, { actorId: context.userId, area: "meekijken", action: "sluiten", target: "eigen account", detail: "" });
  });
