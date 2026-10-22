import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-z3BQdFhC.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { t as ensureSchoolSchema } from "./schema-DRi43wQj.mjs";
import { recentAudit } from "./log-BGFVQZg7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-D7km9XBH.js
var getAuditLog_createServerFn_handler = createServerRpc({
	id: "367bf5b23d053bfc2326b6481f2ad72fb5b5f53729926e7fb11a80a4dc583607",
	name: "getAuditLog",
	filename: "src/features/audit/api.ts"
}, (opts) => getAuditLog.__executeServer(opts));
var getAuditLog = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getAuditLog_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { requireAdmin } = await import("./access-DU7YyjNN.mjs");
	const sql = await requireAdmin(context.userId);
	return recentAudit(sql);
});
//#endregion
export { getAuditLog_createServerFn_handler };
