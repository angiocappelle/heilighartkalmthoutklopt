import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/look-B0kZH93z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var key = "klopt-look";
function stored() {
	if (typeof window === "undefined") return null;
	const raw = window.localStorage.getItem(key);
	if (raw === "klassiek") return "klassiek";
	if (raw === "nieuw" || raw === "kalm" || raw === "ipad") return "nieuw";
	return null;
}
function useLook() {
	const [look, setLook] = (0, import_react.useState)("nieuw");
	(0, import_react.useEffect)(() => {
		const saved = stored();
		if (saved) setLook(saved);
	}, []);
	function choose(next) {
		setLook(next);
		window.localStorage.setItem(key, next);
	}
	return [look, choose];
}
function LookSwitch({ look, onChange }) {
	const back = look === "klassiek";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: () => onChange(back ? "nieuw" : "klassiek"),
		className: "text-sm font-semibold text-ihh-blue",
		children: back ? "Nieuwe indeling" : "Vorige indeling"
	});
}
//#endregion
export { useLook as n, LookSwitch as t };
