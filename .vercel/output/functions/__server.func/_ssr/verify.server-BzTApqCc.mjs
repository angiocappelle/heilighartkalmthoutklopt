import { t as getRequest } from "./server-TjgiaaNb.mjs";
import { i as gateIdentityEnabled, n as authConfigured, t as auth } from "./server-BMZK9bwK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/verify.server-BzTApqCc.js
/**
* Server-side session resolution (server-only).
*
* Because this app runs its OWN Better Auth at same-origin `/api/auth/*`, the
* session cookie is sent with every request to this app — server functions AND
* SSR loaders included. So we resolve the user straight from the request cookies
* via `auth.api.getSession` (no client-minted JWT needed). Never trust a
* client-supplied user id — only the result of this verification.
*/
/** True when a real database is configured server-side. */
var databaseConfigured = Boolean(process.env.DATABASE_URL?.trim());
if (databaseConfigured && !authConfigured) console.error("[auth] DATABASE_URL is set but auth is disabled (VITE_AUTH_ENABLED=false) — requireUserId() will reject every request (fail closed) rather than share one dev user on a real database.");
/** Dev fallback user id, used only when auth is disabled (VITE_AUTH_ENABLED=false). */
var DEV_USER_ID = "dev-user";
/**
* Thrown by `requireUserId` when the caller has no valid session. Carries
* `status: 401`; the message is a stable contract — match
* `err.message === "Unauthorized"` client-side to send the visitor to sign-in.
*/
var UnauthorizedError = class extends Error {
	status = 401;
	constructor() {
		super("Unauthorized");
		this.name = "UnauthorizedError";
	}
};
/**
* Resolve the signed-in user from the current request, or `null` when auth isn't
* configured / nobody is signed in. Safe to call from server functions and SSR
* loaders.
*
* `bearerToken` is for the LIVE PREVIEW: the app runs in a partitioned iframe
* whose cookies don't reach the server, so `authMiddleware` forwards the session
* as a bearer token, which we present as `Authorization: Bearer …` (the `bearer`
* plugin resolves it). When deployed no token is passed and the cookie is used.
*/
async function getSessionUser(bearerToken) {
	if (!authConfigured && !gateIdentityEnabled()) return null;
	const request = getRequest();
	if (!request) return null;
	let headers = request.headers;
	if (bearerToken) {
		headers = new Headers(request.headers);
		headers.set("Authorization", `Bearer ${bearerToken}`);
	}
	const session = await auth.api.getSession({ headers });
	if (!session?.user || !session.session) return null;
	return {
		id: session.user.id,
		email: session.user.email ?? null,
		sessionId: session.session.id
	};
}
async function requireSession(bearerToken) {
	if (!authConfigured && !gateIdentityEnabled()) {
		if (databaseConfigured) throw new Error("Auth is disabled (VITE_AUTH_ENABLED=false) but DATABASE_URL is set — refusing to fall back to the shared dev user against a real database.");
		return {
			userId: DEV_USER_ID,
			sessionId: "dev"
		};
	}
	const user = await getSessionUser(bearerToken);
	if (!user) throw new UnauthorizedError();
	return {
		userId: user.id,
		sessionId: user.sessionId
	};
}
//#endregion
export { getSessionUser, requireSession };
