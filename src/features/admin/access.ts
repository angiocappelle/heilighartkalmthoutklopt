import type { Sql } from "@/lib/db";
import { assertStaffMfa } from "@/features/mfa/api";

export async function requireAdmin(userId: string): Promise<Sql> {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const { claimOwner } = await import("@/lib/owner.server");
  await claimOwner(sql, userId);
  const mine = await sql<{ role: string }>`select role from staff_roles where user_id = ${userId}`;
  if (mine[0]?.role === "admin") {
    await assertStaffMfa(sql, userId);
    return sql;
  }
  if (mine[0]) throw new Error("Enkel een beheerder kan dit aanpassen.");
  throw new Error("Enkel een beheerder kan dit aanpassen.");
}