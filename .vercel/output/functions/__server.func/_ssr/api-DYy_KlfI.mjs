import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { requireAdmin } from "./access-HNngiGM9.mjs";
import { t as ensureSchoolSchema } from "./schema-BQiqpyFS.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-DYy_KlfI.js
var getMicrosoftReady_createServerFn_handler = createServerRpc({
	id: "b42765f851466280c893505f242e9c8667e2e7a6d9013bd1653141bfba1198f9",
	name: "getMicrosoftReady",
	filename: "src/features/microsoft/api.ts"
}, (opts) => getMicrosoftReady.__executeServer(opts));
var getMicrosoftReady = createServerFn({ method: "GET" }).handler(getMicrosoftReady_createServerFn_handler, async () => {
	const { microsoftReady } = await import("./flow.server-D6Sbmsne.mjs");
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
	const { microsoftSettings } = await import("./flow.server-D6Sbmsne.mjs");
	return microsoftSettings();
});
var getMicrosoftPlaces_createServerFn_handler = createServerRpc({
	id: "84116f8de60dc66ca7c2a8f7cb59acaec52d580cad40e0957f7526e4301bb497",
	name: "getMicrosoftPlaces",
	filename: "src/features/microsoft/api.ts"
}, (opts) => getMicrosoftPlaces.__executeServer(opts));
var getMicrosoftPlaces = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMicrosoftPlaces_createServerFn_handler, async () => {
	await ensureSchoolSchema();
	const { microsoftPlaces } = await import("./flow.server-D6Sbmsne.mjs");
	return microsoftPlaces();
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
	enabled: Boolean(input.enabled),
	sharepoint: typeof input.sharepoint === "string" ? input.sharepoint.trim().slice(0, 400) : "",
	teams: typeof input.teams === "string" ? input.teams.trim().slice(0, 400) : ""
})).handler(saveMicrosoftSettings_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await requireAdmin(context.userId);
	const { saveMicrosoftSettings: save } = await import("./flow.server-D6Sbmsne.mjs");
	await save(data);
});
//#endregion
export { getMicrosoftPlaces_createServerFn_handler, getMicrosoftReady_createServerFn_handler, getMicrosoftSettings_createServerFn_handler, saveMicrosoftSettings_createServerFn_handler };
