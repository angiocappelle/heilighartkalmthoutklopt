import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as Input } from "./input-Dol_2MCQ.mjs";
import { I as wants, c as audienceLabel, g as getSchoolSwitches, i as PlatformShell, l as chapterAnchor, s as audienceIntro, v as guide } from "./shell-vz1LXvcd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/handleiding-BcC7rSij.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var audiences = [
	"leerling",
	"ouder",
	"leerkracht"
];
var memoryKey = "klopt-guide";
function readAudience() {
	if (typeof window === "undefined") return "leerling";
	const hash = window.location.hash.replace("#", "");
	const fromHash = audiences.find((item) => hash.startsWith(`${item}-`));
	if (fromHash) return fromHash;
	const stored = window.sessionStorage.getItem(memoryKey);
	if (stored === "leerling" || stored === "ouder" || stored === "leerkracht") return stored;
	return "leerling";
}
function GuidePage() {
	const [audience, setAudience] = (0, import_react.useState)("leerling");
	const [query, setQuery] = (0, import_react.useState)("");
	const [ready, setReady] = (0, import_react.useState)(false);
	const [calcOn, setCalcOn] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setAudience(readAudience());
		setReady(true);
		getSchoolSwitches().then((next) => setCalcOn(next.calculator)).catch(() => setCalcOn(false));
	}, []);
	function choose(next) {
		setAudience(next);
		window.sessionStorage.setItem(memoryKey, next);
		if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
	}
	const needle = query.trim().toLowerCase();
	const chapters = (0, import_react.useMemo)(() => {
		return guide[audience].filter((chapter) => {
			if (!calcOn && chapter.href.startsWith("/rekentoestel")) return false;
			if (!needle) return true;
			return `${chapter.title} ${chapter.lead} ${chapter.where} ${chapter.watch ?? ""} ${chapter.steps.join(" ")}`.toLowerCase().includes(needle);
		});
	}, [
		audience,
		needle,
		calcOn
	]);
	const shortcuts = wants[audience].filter((item) => !needle || item.label.toLowerCase().includes(needle) || chapters.some((chapter) => chapter.id === item.chapter));
	let previousGroup = "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid w-full max-w-5xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[17rem_1fr] lg:items-start print:block print:max-w-none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "flex flex-col gap-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto print:hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-ihh-blue",
						children: "Handleiding"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-semibold tracking-tight",
						children: "Zo werkt Klopt"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Kies wie je bent. Daarna kies je wat je wilt doen."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-1 rounded-xl bg-chip p-1",
					role: "tablist",
					"aria-label": "Voor wie",
					children: audiences.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "tab",
						"aria-selected": audience === item,
						onClick: () => choose(item),
						className: `h-11 rounded-lg text-sm font-semibold ${audience === item ? "bg-surface text-ihh-blue shadow-card" : "text-muted"}`,
						children: audienceLabel[item]
					}, item))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Zoek een woord",
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "wachtwoord, punten, toets"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "hidden flex-col gap-1 lg:flex",
					"aria-label": "Onderwerpen",
					children: chapters.map((chapter) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#${chapterAnchor(audience, chapter.id)}`,
						className: "rounded-xl px-3 py-2 text-sm hover:bg-ihh-blue-soft",
						children: chapter.title
					}, chapter.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 rounded-xl border border-line text-sm font-semibold",
					onClick: () => window.print(),
					children: "Afdrukken of bewaren als PDF"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl bg-ihh-blue p-5 text-on-primary print:bg-white print:text-ink",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium text-on-primary/80 print:text-ihh-blue",
							children: ["Voor ", audience === "leerkracht" ? "leerkrachten" : audience === "ouder" ? "ouders" : "leerlingen"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 text-2xl font-semibold tracking-tight",
							children: ready ? audienceIntro[audience].title : "Kies wat je wilt doen"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 max-w-xl text-sm leading-relaxed text-on-primary/90 print:text-muted",
							children: audienceIntro[audience].text
						})
					]
				}),
				needle && chapters.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-2xl border border-line bg-surface p-4 text-sm",
					children: "Niets gevonden. Probeer een ander woord, bijvoorbeeld wachtwoord, agenda of toets."
				}) : null,
				!needle && shortcuts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-2 sm:grid-cols-2",
					children: shortcuts.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#${chapterAnchor(audience, item.chapter)}`,
						className: "flex min-h-14 items-center rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold leading-snug hover:border-ihh-blue hover:bg-ihh-blue-soft",
						children: item.label
					}, item.chapter))
				}) : null,
				chapters.map((chapter) => {
					const showGroup = chapter.group !== previousGroup;
					previousGroup = chapter.group;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [showGroup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "px-1 pt-2 text-sm font-semibold tracking-wide text-ihh-blue uppercase",
							children: chapter.group
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: chapterAnchor(audience, chapter.id),
							className: "scroll-mt-24 rounded-2xl border border-line bg-surface p-4 print:break-inside-avoid",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-medium text-ihh-blue",
												children: chapter.where
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "mt-1 text-lg font-semibold",
												children: chapter.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm leading-relaxed text-muted",
												children: chapter.lead
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: chapter.href,
										className: "inline-flex h-10 shrink-0 items-center rounded-xl border border-line px-3 text-sm font-semibold text-ihh-blue print:hidden",
										children: "Open dit scherm"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
									className: "mt-4 flex flex-col gap-2",
									children: chapter.steps.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex gap-3 text-sm leading-relaxed",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex size-7 shrink-0 items-center justify-center rounded-full bg-ihh-blue-soft text-xs font-semibold text-ihh-blue",
											children: index + 1
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pt-0.5",
											children: step
										})]
									}, step))
								}),
								chapter.watch ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-4 rounded-xl bg-ihh-orange-soft px-3 py-3 text-sm leading-relaxed text-ihh-orange-ink",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: "Let op. "
									}), chapter.watch]
								}) : null
							]
						})]
					}, chapter.id);
				})
			]
		})]
	}) });
}
var SplitComponent = GuidePage;
//#endregion
export { SplitComponent as component };
