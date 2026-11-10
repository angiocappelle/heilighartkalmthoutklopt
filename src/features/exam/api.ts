import { createServerFn, createMiddleware } from "@tanstack/react-start";
import { examLaneMiddleware } from "@/features/exam/lane";
import { cleanDuration, cleanPreset, cleanTitle } from "@/features/exam/policy";
import { authMiddleware } from "@/lib/auth/middleware";

const examSessionMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const { getBearerToken } = await import("@/lib/auth/client");
    return next({ sendContext: { bearerToken: getBearerToken() ?? undefined } });
  })
  .server(async ({ next, context }) => {
    const { getSessionUser } = await import("@/lib/auth/verify.server");
    const user = await getSessionUser(context.bearerToken);
    return next({ context: { userId: user?.id ?? "" } });
  });

export const getExamGate = createServerFn({ method: "GET" })
  .middleware([examSessionMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) return { locked: false as const };
    const { ownGate } = await import("./store.server");
    return ownGate(context.userId);
  });

export const getExamHome = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { examHome } = await import("./store.server");
    return examHome(context.userId);
  });

export const previewExamClass = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((classId: unknown) => {
    if (typeof classId !== "string" || classId.trim().length < 4) throw new Error("Kies een klas.");
    return classId.trim();
  })
  .handler(async ({ context, data }) => {
    const { previewRoster } = await import("./store.server");
    return previewRoster(context.userId, data);
  });

export const startExam = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { title?: unknown; classId?: unknown; durationMin?: unknown; preset?: unknown; ack?: unknown }) => ({
    title: cleanTitle(input?.title),
    classId: typeof input?.classId === "string" ? input.classId.trim() : "",
    durationMin: cleanDuration(input?.durationMin),
    preset: cleanPreset(input?.preset),
    ack: input?.ack === true,
  }))
  .handler(async ({ context, data }) => {
    const { startSession } = await import("./store.server");
    return startSession(context.userId, data);
  });

export const endExam = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { sessionId?: unknown; admin?: unknown }) => ({
    sessionId: typeof input?.sessionId === "string" ? input.sessionId.trim() : "",
    clientSaysAdmin: input?.admin === true,
  }))
  .handler(async ({ context, data }) => {
    const { endSession } = await import("./store.server");
    return endSession(context.userId, data.sessionId, data.clientSaysAdmin);
  });

export const joinExam = createServerFn({ method: "POST" })
  .middleware([examLaneMiddleware, authMiddleware])
  .validator((code: unknown) => (typeof code === "string" ? code : ""))
  .handler(async ({ context, data }) => {
    const { joinSession } = await import("./store.server");
    return joinSession(context.userId, data);
  });

export const pulseExam = createServerFn({ method: "POST" })
  .middleware([examLaneMiddleware, authMiddleware])
  .validator((sessionId: unknown) => (typeof sessionId === "string" ? sessionId : ""))
  .handler(async ({ context, data }) => {
    const { pulseSession } = await import("./store.server");
    return pulseSession(context.userId, data);
  });

export const finishExam = createServerFn({ method: "POST" })
  .middleware([examLaneMiddleware, authMiddleware])
  .validator((sessionId: unknown) => (typeof sessionId === "string" ? sessionId : ""))
  .handler(async ({ context, data }) => {
    const { finishSession } = await import("./store.server");
    return finishSession(context.userId, data);
  });

export const loadExamWork = createServerFn({ method: "POST" })
  .middleware([examLaneMiddleware, authMiddleware])
  .validator((sessionId: unknown) => (typeof sessionId === "string" ? sessionId : ""))
  .handler(async ({ context, data }) => {
    const { loadWork } = await import("./store.server");
    return loadWork(context.userId, data);
  });

export const saveExamWork = createServerFn({ method: "POST" })
  .middleware([examLaneMiddleware, authMiddleware])
  .validator((input: { sessionId?: unknown; revision?: unknown; body?: unknown }) => ({
    sessionId: typeof input?.sessionId === "string" ? input.sessionId : "",
    revision: Number.isInteger(input?.revision) && (input.revision as number) >= 0 && (input.revision as number) < 1_000_000_000 ? (input.revision as number) : 0,
    body: input?.body,
  }))
  .handler(async ({ context, data }) => {
    const { saveWork } = await import("./store.server");
    return saveWork(context.userId, data);
  });
