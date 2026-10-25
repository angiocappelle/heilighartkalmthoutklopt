import { createServerFn } from "@tanstack/react-start";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { readLens } from "@/features/preview/lens";
import { parentPins, pinChoices, studentPins, teacherPins } from "@/features/platform/modules";
import { authMiddleware } from "@/lib/auth/middleware";

const allowed = new Set<string>(pinChoices);

function chosen(raw: string | null | undefined): string[] | null {
  if (raw == null || raw === "") return null;
  if (raw === "-") return [];
  return raw.split(",").map((item) => item.trim()).filter((item) => allowed.has(item));
}

export const getNavBar = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ canPin: boolean; pins: string[]; contact: boolean; desk: boolean }> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
    const teacher = await sql<{ id: string }>`select id from teachers where user_id = ${context.userId} limit 1`;
    const realAdmin = Boolean(admin[0]);
    const canPin = Boolean(admin[0] || teacher[0]);
    const rows = await sql<{ nav_pins: string | null }>`select nav_pins from user_settings where user_id = ${context.userId}`;
    const saved = chosen(rows[0]?.nav_pins);
    const lens = await readLens(sql, context.userId);
    if (lens?.kind === "student") {
      return { canPin: false, pins: [...studentPins], contact: false, desk: false };
    }
    if (lens?.kind === "parent") return { canPin: false, pins: [...parentPins], contact: true, desk: false };
    if (lens?.kind === "teacher") return { canPin: false, pins: saved ?? [...teacherPins], contact: true, desk: false };
    if (canPin) return { canPin: true, pins: saved ?? [...teacherPins], contact: true, desk: realAdmin };
    const student = await sql<{ id: string }>`select id from students where user_id = ${context.userId} limit 1`;
    if (student[0]) return { canPin: false, pins: (saved ?? [...studentPins]).filter((id) => id !== "oudercontact"), contact: false, desk: false };
    const parent = await sql<{ id: string }>`select id from guardians where user_id = ${context.userId} limit 1`;
    if (parent[0]) return { canPin: false, pins: saved ?? [...parentPins], contact: true, desk: false };
    if (saved) return { canPin: false, pins: saved, contact: false, desk: false };
    return { canPin: false, pins: [...studentPins], contact: false, desk: false };
  });

export const saveNavPins = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { pins: string[] }) => {
    const pins = [...new Set((Array.isArray(input.pins) ? input.pins : []).filter((id) => allowed.has(id)))];
    return { pins };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
    const teacher = await sql<{ id: string }>`select id from teachers where user_id = ${context.userId} limit 1`;
    if (!admin[0] && !teacher[0]) throw new Error("Alleen een leerkracht zet iets vast in de balk.");
    const value = data.pins.length === 0 ? "-" : data.pins.join(",");
    await sql`
      insert into user_settings (user_id, nav_pins) values (${context.userId}, ${value})
      on conflict (user_id) do update set nav_pins = excluded.nav_pins
    `;
    return { pins: data.pins };
  });
