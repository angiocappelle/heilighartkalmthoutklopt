import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-DPHfpey5.mjs";
import { requireAdmin } from "./access-XTXhtQE8.mjs";
import { t as ensureSchoolSchema } from "./schema-Cwfs06mz.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-C48AIzcu.js
var getMicrosoftReady_createServerFn_handler = createServerRpc({
	id: "b42765f851466280c893505f242e9c8667e2e7a6d9013bd1653141bfba1198f9",
	name: "getMicrosoftReady",
	filename: "src/features/microsoft/api.ts"
}, (opts) => getMicrosoftReady.__executeServer(opts));
var getMicrosoftReady = createServerFn({ method: "GET" }).handler(getMicrosoftReady_createServerFn_handler, async () => {
	const { microsoftReady } = await import("./flow.server-B1DfUvpd.mjs");
	return microsoftReady();
});
var getMicrosoftSettings_createServerFn_handler = createServerRpc({
	id: "3b2c8826adae0103a98b0ad4e4d152d7f83820e8483fee8683df196653bf7672",
	name: "getMicrosoftSettings",
	filename: "src/features/microsoft/api.ts"
}, (opts) => getMicrosoftSettings.__executeServer(opts));
var getMicrosoftSettings = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMicrosoftSettings_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	await requireAdmin(context.userId);
	const { microsoftSettings } = await import("./flow.server-B1DfUvpd.mjs");
	return microsoftSettings();
});
var saveMicrosoftSettings_createServerFn_handler = createServerRpc({
	id: "93af03189029a3ae8ef97ce0339330df46f24be89ee2eae5ddad35ada968112d",
	name: "saveMicrosoftSettings",
	filename: "src/features/microsoft/api.ts"
}, (opts) => saveMicrosoftSettings.__executeServer(opts));
var saveMicrosoftSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	tenant: typeof input.tenant === "string" ? input.tenant.trim().slice(0, 80) : "",
	clientId: typeof input.clientId === "string" ? input.clientId.trim().slice(0, 80) : "",
	secret: typeof input.secret === "string" ? input.secret.trim().slice(0, 200) : "",
	enabled: Boolean(input.enabled)
})).handler(saveMicrosoftSettings_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await requireAdmin(context.userId);
	const { saveMicrosoftSettings: save } = await import("./flow.server-B1DfUvpd.mjs");
	await save(data);
});
//#endregion
export { getMicrosoftReady_createServerFn_handler, getMicrosoftSettings_createServerFn_handler, saveMicrosoftSettings_createServerFn_handler };
