import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/help-note-B1i3o52t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HelpNote({ children, label = "Uitleg" }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: "inline-flex h-8 items-center gap-1 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ihh-blue",
		"aria-expanded": open,
		onClick: () => setOpen((value) => !value),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": true,
			className: "inline-flex size-4 items-center justify-center rounded-full bg-ihh-blue-soft text-[11px]",
			children: "?"
		}), open ? "Uitleg verbergen" : label]
	}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-2 max-w-2xl text-sm text-muted",
		children
	}) : null] });
}
//#endregion
export { HelpNote as t };
