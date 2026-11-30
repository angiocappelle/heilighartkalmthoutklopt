import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BTLLP3WT.mjs";
import { requireAdmin } from "./access-C9DbV_cX.mjs";
import { t as ensureSchoolSchema } from "./schema-D-1fQrdc.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/switches-_w4McmZ7.js
function on(value) {
	return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}
var getSchoolSwitches_createServerFn_handler = createServerRpc({
	id: "c54ec04f0053ef4b8dce0c45a177884f58f977148ac89072026f991e27648d82",
	name: "getSchoolSwitches",
	filename: "src/features/school/switches.ts"
}, (opts) => getSchoolSwitches.__executeServer(opts));
var getSchoolSwitches = createServerFn({ method: "GET" }).handler(getSchoolSwitches_createServerFn_handler, async () => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Z1vS0kG-.mjs").then((n) => n.t).then((n) => n.t);
	return { calculator: on((await (await getSql())`select calculator_on from school_flags where id = 'school' limit 1`)[0]?.calculator_on) };
});
var setCalculatorOpen_createServerFn_handler = createServerRpc({
	id: "d0d8d218625c5144e4e30e54610faf032dafa7bd00a8a1d4f7bc93d0460bfb37",
	name: "setCalculatorOpen",
	filename: "src/features/school/switches.ts"
}, (opts) => setCalculatorOpen.__executeServer(opts));
var setCalculatorOpen = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((open) => open === true).handler(setCalculatorOpen_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await (await requireAdmin(context.userId))`
      insert into school_flags (id, calculator_on) values ('school', ${data})
      on conflict (id) do update set calculator_on = excluded.calculator_on
    `;
	return { calculator: data };
});
//#endregion
export { getSchoolSwitches_createServerFn_handler, setCalculatorOpen_createServerFn_handler };
