import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-DPHfpey5.mjs";
import { t as ensureSchoolSchema } from "./schema-Cwfs06mz.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { recentAudit } from "./log-BGFVQZg7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-bxg_ODNa.js
var getAuditLog_createServerFn_handler = createServerRpc({
	id: "367bf5b23d053bfc2326b6481f2ad72fb5b5f53729926e7fb11a80a4dc583607",
	name: "getAuditLog",
	filename: "src/features/audit/api.ts"
}, (opts) => getAuditLog.__executeServer(opts));
var getAuditLog = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getAuditLog_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { requireAdmin } = await import("./access-XTXhtQE8.mjs");
	const sql = await requireAdmin(context.userId);
	return recentAudit(sql);
});
//#endregion
export { getAuditLog_createServerFn_handler };
