import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { authMiddleware } from "@/lib/auth/middleware";

function on(value: unknown): boolean {
  return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}

export const getSchoolSwitches = createServerFn({ method: "GET" }).handler(async () => {
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<{ calculator_on: boolean | string }>`select calculator_on from school_flags where id = 'school' limit 1`;
  return { calculator: on(rows[0]?.calculator_on) };
});

export const setCalculatorOpen = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((open: boolean) => open === true)
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`
      insert into school_flags (id, calculator_on) values ('school', ${data})
      on conflict (id) do update set calculator_on = excluded.calculator_on
    `;
    return { calculator: data };
  });
