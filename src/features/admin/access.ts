import type { Sql } from "@/lib/db";
import { assertStaffMfa } from "@/features/mfa/api";

export async function requireAdmin(userId: string): Promise<Sql> {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const mine = await sql<{ role: string }>`select role from staff_roles where user_id = ${userId}`;
  if (mine[0]?.role === "admin") {
    await assertStaffMfa(sql, userId);
    return sql;
  }
  if (mine[0]) throw new Error("Enkel een beheerder kan dit aanpassen.");
  const admins = await sql<{ user_id: string }>`select user_id from staff_roles where role = 'admin' limit 1`;
  if (admins.length > 0) throw new Error("Enkel een beheerder kan dit aanpassen.");
  await sql`insert into staff_roles (user_id, role) values (${userId}, 'admin') on conflict (user_id) do nothing`;
  return sql;
}