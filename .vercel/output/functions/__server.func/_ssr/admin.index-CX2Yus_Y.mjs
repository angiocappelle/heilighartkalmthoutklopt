import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { x as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.index-CX2Yus_Y.js
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function AdminIndex() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: "/admin/$tab",
		params: { tab: "leerlingen" },
		replace: true
	});
};
//#endregion
export { SplitComponent as component };
