import { t as createMiddleware } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/middleware-DPHfpey5.js
/**
* Auth middleware for server functions — the standard way to get the caller's
* verified user id. When deployed the session cookie is same-origin and rides
* along automatically. In the live preview the client also forwards the bearer
* token (partitioned cookies) via the `.client` hook below — call sites do not
* thread it themselves.
*
*   import { createServerFn } from "@tanstack/react-start";
*   import { getSql } from "@/lib/db";
*   import { authMiddleware } from "@/lib/auth/middleware";
*
*   export const listTodos = createServerFn({ method: "GET" })
*     .middleware([authMiddleware])
*     .handler(async ({ context }) => {
*       const sql = await getSql();
*       return sql`select * from todos where user_id = ${context.userId}`;
*     });
*
* Signed out with auth on (live preview included) -> throws `UnauthorizedError`
* (see `verify.server.ts`). With auth disabled (`VITE_AUTH_ENABLED=false`, the
* shipped default) it resolves the shared dev user — but throws instead when a
* `DATABASE_URL` is also set, so an app without sign-in must not use this at
* all. On the auth-on path, use it on every server function that touches
* per-user data and scope every query by `context.userId`.
*/
var authMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { getBearerToken } = await import("./client-dg5-ZeQb.mjs").then((n) => n.r).then((n) => n.r);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context, serverFnMeta }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-CS69eWlY.mjs");
	const { requireSession } = await import("./verify.server-D2PMVHif.mjs");
	const { requestAuth } = await import("./request-auth.server-DaF2Ej2t.mjs");
	assertSameSiteRequest();
	const session = await requireSession(context.bearerToken);
	return requestAuth.run(session, async () => {
		const { isAccountSetupFn } = await import("./account-gate.server-_VeV0LtA.mjs");
		if (session.sessionId !== "dev" && !isAccountSetupFn(serverFnMeta.name)) {
			const { ensureSchoolSchema } = await import("./schema-Cwfs06mz.mjs").then((n) => n.n).then((n) => n.n);
			const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
			const { assertAccountReady } = await import("./account-gate.server-_VeV0LtA.mjs");
			await ensureSchoolSchema();
			await assertAccountReady(await getSql(), session.userId, session.sessionId);
		}
		return next({ context: {
			userId: session.userId,
			sessionId: session.sessionId
		} });
	});
});
//#endregion
export { authMiddleware as t };
