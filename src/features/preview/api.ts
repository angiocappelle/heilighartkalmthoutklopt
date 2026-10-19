import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { readLens } from "@/features/preview/lens";
import { authMiddleware } from "@/lib/auth/middleware";

export type ViewPerson = { id: string; name: string; detail: string };
export type ViewState = {
  admin: boolean;
  viewing: { kind: "student" | "teacher"; id: string; name: string; detail: string } | null;
  students: ViewPerson[];
  teachers: ViewPerson[];
};

export const getViewState = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<ViewState> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
    if (!admin[0]) return { admin: false, viewing: null, students: [], teachers: [] };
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
    return {
      admin: true,
      viewing: lens ? { kind: lens.kind, id: lens.personId, name: lens.name, detail: lens.detail } : null,
      students: students.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}`, detail: row.class_name ?? "Geen klas" })),
      teachers: teachers.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}`, detail: row.code || "Geen code" })),
    };
  });

export const setView = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { kind: string; id: string }) => {
    if (input.kind !== "student" && input.kind !== "teacher") throw new Error("Kies een leerling of een leerkracht.");
    if (typeof input.id !== "string" || input.id.length < 4 || input.id.length > 80) throw new Error("Die persoon bestaat niet.");
    return { kind: input.kind, id: input.id };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const found = data.kind === "student"
      ? await sql<{ id: string }>`select id from students where id = ${data.id} limit 1`
      : await sql<{ id: string }>`select id from teachers where id = ${data.id} limit 1`;
    if (!found[0]) throw new Error("Die persoon staat niet in de administratie. Zet eerst de voorbeeldschool.");
    await sql`
      insert into user_settings (user_id, preview_kind, preview_id)
      values (${context.userId}, ${data.kind}, ${data.id})
      on conflict (user_id) do update set preview_kind = excluded.preview_kind, preview_id = excluded.preview_id, updated_at = now()
    `;
  });

export const clearView = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`update user_settings set preview_kind = '', preview_id = '' where user_id = ${context.userId}`;
  });
