import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { authMiddleware } from "@/lib/auth/middleware";

export const getJoinAlert = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
    if (!admin[0]) return { count: 0 };
    const rows = await sql<{ count: number }>`select count(*)::int as count from join_requests where status = 'pending'`;
    return { count: Number(rows[0]?.count ?? 0) };
  });
export const getPasswordDue = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const { passwordDue } = await import("./store.server");
    return { due: await passwordDue(await getSql(), context.userId) };
  });

export const setFirstPassword = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((password: string) => (typeof password === "string" ? password : ""))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const { setOwnPassword } = await import("./store.server");
    await setOwnPassword(await getSql(), context.userId, data);
  });

export const readJoinTicket = createServerFn({ method: "GET" })
  .validator((ticket: string) => (typeof ticket === "string" ? ticket.slice(0, 2000) : ""))
  .handler(async ({ data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const { ticketView } = await import("./store.server");
    return ticketView(await getSql(), data);
  });

export const sendJoinRequest = createServerFn({ method: "POST" })
  .validator((input: { ticket?: string; firstName?: string; lastName?: string; kind?: string; classHint?: string }) => ({
    ticket: typeof input.ticket === "string" ? input.ticket.slice(0, 2000) : "",
    firstName: typeof input.firstName === "string" ? input.firstName : "",
    lastName: typeof input.lastName === "string" ? input.lastName : "",
    kind: typeof input.kind === "string" ? input.kind : "",
    classHint: typeof input.classHint === "string" ? input.classHint : "",
  }))
  .handler(async ({ data }) => {
    const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
    assertSameSiteRequest();
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const { submitJoin } = await import("./store.server");
    await submitJoin(await getSql(), data);
  });

export const getJoinDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const { listPending } = await import("./store.server");
    return listPending(sql);
  });

export const allowJoin = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id?: string; classId?: string }) => ({
    id: typeof input.id === "string" ? input.id.trim() : "",
    classId: typeof input.classId === "string" ? input.classId.trim() : "",
  }))
  .handler(async ({ context, data }) => {
    if (!data.id) throw new Error("Die aanvraag ontbreekt.");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const { approveJoin } = await import("./store.server");
    await approveJoin(sql, context.userId, data.id, data.classId);
  });

export const denyJoin = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => (typeof id === "string" ? id.trim() : ""))
  .handler(async ({ context, data }) => {
    if (!data) throw new Error("Die aanvraag ontbreekt.");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const { refuseJoin } = await import("./store.server");
    await refuseJoin(sql, context.userId, data);
  });
