import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { authMiddleware } from "@/lib/auth/middleware";

export type StaffDuty = "beheerder" | "secretariaat" | "directie";

const duties = new Set<StaffDuty>(["beheerder", "secretariaat", "directie"]);

function cleanEmail(value: unknown): string {
  if (typeof value !== "string") throw new Error("Geef een e-mailadres.");
  const email = value.trim().toLowerCase();
  if (!email.includes("@") || email.length > 120) throw new Error("Dat e-mailadres klopt niet.");
  return email;
}

export const listStaffAccess = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ user_id: string; name: string; email: string; duty: string }>`
      select r.user_id, u.name, u.email, r.duty
      from staff_roles r
      join "user" u on u.id = r.user_id
      where r.role = 'admin'
      order by u.name
    `;
    return rows.map((row) => ({
      userId: row.user_id,
      name: row.name,
      email: row.email,
      duty: duties.has(row.duty as StaffDuty) ? (row.duty as StaffDuty) : "beheerder",
    }));
  });

export const saveStaffAccess = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { email?: string; duty?: string }) => {
    const duty = duties.has(input.duty as StaffDuty) ? (input.duty as StaffDuty) : null;
    if (!duty) throw new Error("Kies beheerder, secretariaat of directie.");
    return { email: cleanEmail(input.email), duty };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const users = await sql<{ id: string }>`select id from "user" where lower(email) = ${data.email} limit 1`;
    if (!users[0]) throw new Error("Die persoon moet eerst één keer aangemeld zijn. Daarna kun je de functie geven.");
    await sql`
      insert into staff_roles (user_id, role, duty)
      values (${users[0].id}, 'admin', ${data.duty})
      on conflict (user_id) do update set role = 'admin', duty = ${data.duty}
    `;
  });

export const removeStaffAccess = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((userId: string) => {
    if (typeof userId !== "string" || userId.length < 8) throw new Error("Persoon ontbreekt.");
    return userId;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    if (data === context.userId) throw new Error("Je kunt je eigen toegang niet wegnemen.");
    const rows = await sql<{ user_id: string }>`select user_id from staff_roles where role = 'admin'`;
    if (rows.length <= 1) throw new Error("Er moet minstens één persoon met volledige toegang blijven.");
    await sql`delete from staff_roles where user_id = ${data} and role = 'admin'`;
  });
