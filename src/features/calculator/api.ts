import { createServerFn } from "@tanstack/react-start";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { isBlank, mayUseCalculator, sanitizeBody, type CalcBody } from "@/features/calculator/model";
import { authMiddleware } from "@/lib/auth/middleware";

type Row = { revision: number; payload: string; updated_at: string | Date };

const MIN_GAP_MS = 1500;

function stamp(value: string | Date | undefined): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function gate(): Map<string, number> {
  const slot = globalThis as typeof globalThis & { __calcSaveAt__?: Map<string, number> };
  slot.__calcSaveAt__ ??= new Map();
  return slot.__calcSaveAt__;
}

async function open(userId: string) {
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const [student, teacher, staff, guardian] = await Promise.all([
    sql<{ id: string }>`select id from students where user_id = ${userId} limit 1`,
    sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`,
    sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} limit 1`,
    sql<{ id: string }>`select id from guardians where user_id = ${userId} limit 1`,
  ]);
  if (!mayUseCalculator({
    student: Boolean(student[0]),
    teacher: Boolean(teacher[0]),
    staff: Boolean(staff[0]),
    guardian: Boolean(guardian[0]),
  })) {
    throw new Error("Het rekentoestel is voor leerlingen en leerkrachten.");
  }
  return sql;
}

async function readOwn(sql: Awaited<ReturnType<typeof open>>, userId: string): Promise<{ revision: number; updatedAt: number; body: CalcBody } | null> {
  const rows = await sql<Row>`select revision, payload, updated_at from calc_workspaces where user_id = ${userId}`;
  const row = rows[0];
  if (!row) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(row.payload);
  } catch {
    return null;
  }
  const body = sanitizeBody(parsed);
  if ("error" in body) return null;
  return { revision: Number(row.revision) || 0, updatedAt: stamp(row.updated_at), body };
}

async function meter(sql: Awaited<ReturnType<typeof open>>, kind: "load" | "save" | "save_fail", durationMs: number) {
  try {
    await sql`
      insert into calc_metrics (bucket, kind, hits, duration_ms)
      values (date_trunc('hour', now()), ${kind}, 1, ${Math.max(0, Math.round(durationMs))})
      on conflict (bucket, kind) do update
      set hits = calc_metrics.hits + 1,
          duration_ms = calc_metrics.duration_ms + ${Math.max(0, Math.round(durationMs))}
    `;
    await sql`delete from calc_metrics where bucket < now() - interval '14 days'`;
  } catch {
    // Meetcijfers mogen een berekening of een opslag niet tegenhouden.
  }
}

export const loadCalcWorkspace = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const started = Date.now();
    const sql = await open(context.userId);
    const row = await readOwn(sql, context.userId);
    await meter(sql, "load", Date.now() - started);
    return { revision: row?.revision ?? 0, updatedAt: row?.updatedAt ?? 0, body: row?.body ?? null };
  });

export const saveCalcWorkspace = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { revision?: number; body?: unknown }) => {
    const body = sanitizeBody(input?.body);
    if ("error" in body) throw new Error(body.error);
    const revision = Number.isInteger(input?.revision) && (input.revision as number) >= 0 && (input.revision as number) < 1_000_000_000
      ? (input.revision as number)
      : 0;
    return { revision, body };
  })
  .handler(async ({ context, data }) => {
    const started = Date.now();
    const sql = await open(context.userId);
    const current = await readOwn(sql, context.userId);
    const now = Date.now();
    const last = gate().get(context.userId) ?? 0;
    if (now - last < MIN_GAP_MS) {
      return {
        ok: true as const,
        throttled: true,
        conflict: false,
        revision: current?.revision ?? data.revision,
        updatedAt: current?.updatedAt ?? 0,
        body: null as CalcBody | null,
      };
    }
    if (current && data.revision !== current.revision) {
      return { ok: false as const, throttled: false, conflict: true, revision: current.revision, updatedAt: current.updatedAt, body: current.body };
    }
    if (current && data.revision === 0 && isBlank(data.body) && !isBlank(current.body)) {
      return { ok: false as const, throttled: false, conflict: true, revision: current.revision, updatedAt: current.updatedAt, body: current.body };
    }
    const next = (current?.revision ?? 0) + 1;
    const payload = JSON.stringify(data.body);
    await sql`
      insert into calc_workspaces (user_id, revision, payload, updated_at)
      values (${context.userId}, ${next}, ${payload}, now())
      on conflict (user_id) do update
      set revision = excluded.revision, payload = excluded.payload, updated_at = now()
    `;
    gate().set(context.userId, now);
    await meter(sql, "save", Date.now() - started);
    return { ok: true as const, throttled: false, conflict: false, revision: next, updatedAt: now, body: null as CalcBody | null };
  });
