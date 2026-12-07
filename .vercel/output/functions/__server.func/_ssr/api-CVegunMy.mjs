import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { requireAdmin } from "./access-HNngiGM9.mjs";
import { t as ensureSchoolSchema } from "./schema-BQiqpyFS.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-CVegunMy.js
var getSmartschoolReady_createServerFn_handler = createServerRpc({
	id: "93ad35099410ed14f1245ed91d1196cab7a29bc009499f970e9b4921ca642b61",
	name: "getSmartschoolReady",
	filename: "src/features/smartschool/api.ts"
}, (opts) => getSmartschoolReady.__executeServer(opts));
var getSmartschoolReady = createServerFn({ method: "GET" }).handler(getSmartschoolReady_createServerFn_handler, async () => {
	const { smartschoolReady } = await import("./flow.server-Bgj68yT5.mjs");
	return smartschoolReady();
});
var getSmartschoolSettings_createServerFn_handler = createServerRpc({
	id: "1026037009e261c9b9de3dce98a7c1d900700f19d3eaac6210771a519a3906ad",
	name: "getSmartschoolSettings",
	filename: "src/features/smartschool/api.ts"
}, (opts) => getSmartschoolSettings.__executeServer(opts));
var getSmartschoolSettings = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getSmartschoolSettings_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	await requireAdmin(context.userId);
	const { smartschoolSettings } = await import("./flow.server-Bgj68yT5.mjs");
	return smartschoolSettings();
});
var saveSmartschoolSettings_createServerFn_handler = createServerRpc({
	id: "122ab55369cec47221f5f35f18d4fe3c730655ab677430504a5a563b3984aee8",
	name: "saveSmartschoolSettings",
	filename: "src/features/smartschool/api.ts"
}, (opts) => saveSmartschoolSettings.__executeServer(opts));
var saveSmartschoolSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	platform: typeof input.platform === "string" ? input.platform.trim().slice(0, 120) : "",
	clientId: typeof input.clientId === "string" ? input.clientId.trim().slice(0, 80) : "",
	secret: typeof input.secret === "string" ? input.secret.trim().slice(0, 200) : "",
	enabled: Boolean(input.enabled)
})).handler(saveSmartschoolSettings_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await requireAdmin(context.userId);
	const { saveSmartschoolSettings: save } = await import("./flow.server-Bgj68yT5.mjs");
	await save(data);
});
//#endregion
export { getSmartschoolReady_createServerFn_handler, getSmartschoolSettings_createServerFn_handler, saveSmartschoolSettings_createServerFn_handler };
