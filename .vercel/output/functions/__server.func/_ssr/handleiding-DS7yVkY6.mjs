import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as Input } from "./input-CLiG3-95.mjs";
import { p as guide, t as PlatformShell } from "./shell-Dy6P3PvH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/handleiding-DS7yVkY6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function GuidePage() {
	const [audience, setAudience] = (0, import_react.useState)("leerling");
	const [query, setQuery] = (0, import_react.useState)("");
	const chapters = (0, import_react.useMemo)(() => {
		const needle = query.trim().toLowerCase();
		return guide[audience].filter((chapter) => {
			if (!needle) return true;
			return `${chapter.title} ${chapter.steps.join(" ")}`.toLowerCase().includes(needle);
		});
	}, [audience, query]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid w-full max-w-5xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[16rem_1fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "flex flex-col gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Handleiding"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: "Zo werkt Klopt"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex rounded-xl bg-chip p-1",
					children: ["leerling", "leerkracht"].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setAudience(item),
						className: `h-9 flex-1 rounded-lg text-sm font-semibold ${audience === item ? "bg-surface text-ihh-blue shadow-card" : "text-muted"}`,
						children: item === "leerling" ? "Leerling" : "Leerkracht"
					}, item))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Zoek in deze versie",
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "Bijvoorbeeld rapport"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex flex-col gap-1",
					children: chapters.map((chapter) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#${chapter.id}`,
						className: "rounded-xl px-3 py-2 text-sm hover:bg-ihh-blue-soft",
						children: chapter.title
					}, chapter.id))
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: audience === "leerling" ? "Deze versie is voor leerlingen en ouders. Ouders zien hetzelfde als hun kind, behalve de interne zorgfiches." : "Deze versie is voor leerkrachten. Het laatste hoofdstuk is er alleen voor wie de school beheert."
			}), chapters.map((chapter) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: chapter.id,
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: chapter.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: chapter.href,
						className: "text-sm font-medium text-ihh-blue",
						children: "Open"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "mt-2 list-decimal pl-5 text-sm leading-relaxed text-muted",
					children: chapter.steps.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: step }, step))
				})]
			}, chapter.id))]
		})]
	}) });
}
var SplitComponent = GuidePage;
//#endregion
export { SplitComponent as component };
