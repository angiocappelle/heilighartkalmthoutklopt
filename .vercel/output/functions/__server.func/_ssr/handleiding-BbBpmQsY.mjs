import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as Input } from "./input-CunHfWHJ.mjs";
import { r as PlatformShell, u as guide } from "./shell-BeJnfhFa.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/handleiding-BbBpmQsY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function GuidePage() {
	const [audience, setAudience] = (0, import_react.useState)("leerkracht");
	const [query, setQuery] = (0, import_react.useState)("");
	const chapters = (0, import_react.useMemo)(() => {
		const needle = query.trim().toLowerCase();
		return guide[audience].filter((chapter) => {
			if (!needle) return true;
			return `${chapter.title} ${chapter.lead} ${chapter.steps.join(" ")}`.toLowerCase().includes(needle);
		});
	}, [audience, query]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid w-full max-w-5xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[16rem_1fr] print:block print:max-w-none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "flex flex-col gap-3 print:hidden",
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
					children: ["leerkracht", "leerling"].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setAudience(item),
						className: `h-9 flex-1 rounded-lg text-sm font-semibold ${audience === item ? "bg-surface text-ihh-blue shadow-card" : "text-muted"}`,
						children: item === "leerling" ? "Leerling" : "Leerkracht"
					}, item))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Zoek een stap",
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "Titel of stap"
				}),
				query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted",
					children: [chapters.length, " resultaten"]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex flex-col gap-1",
					children: chapters.map((chapter) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#${chapter.id}`,
						className: "rounded-xl px-3 py-2 text-sm hover:bg-ihh-blue-soft",
						children: chapter.title
					}, chapter.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-10 rounded-xl border border-line text-sm font-semibold",
					onClick: () => window.print(),
					children: "Afdrukken of bewaren als PDF"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl bg-ihh-blue p-5 text-on-primary print:bg-white print:text-ink",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-on-primary/80 print:text-ihh-blue",
						children: audience === "leerling" ? "Voor leerlingen en ouders" : "Voor leerkrachten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 text-2xl font-semibold tracking-tight",
						children: audience === "leerling" ? "Acht stappen, van aanmelden tot rapport" : "Van de eerste code tot het rapport"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-xl text-sm leading-relaxed text-on-primary/90 print:text-muted",
						children: audience === "leerling" ? "Klopt is de plek voor je lessen, taken, punten en berichten. Ouders zien hetzelfde als jij, behalve notities die de school intern houdt." : "Klopt vervangt het losse mailen, het puntenboek en de papieren agenda. Elke stap hieronder is iets wat je morgen in de klas kunt doen."
					})
				]
			}), chapters.map((chapter) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: chapter.id,
				className: "rounded-2xl border border-line bg-surface p-4 print:break-inside-avoid",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: chapter.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: chapter.lead
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: chapter.href,
							className: "text-sm font-medium text-ihh-blue print:hidden",
							children: "Open dit scherm"
						})]
					}),
					chapter.picture ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picture, { kind: chapter.picture }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-4 flex flex-col gap-2",
						children: chapter.steps.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-3 text-sm leading-relaxed",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex size-6 shrink-0 items-center justify-center rounded-full bg-ihh-blue-soft text-xs font-semibold text-ihh-blue",
								children: index + 1
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: step })]
						}, step))
					})
				]
			}, chapter.id))]
		})]
	}) });
}
function Picture({ kind }) {
	if (kind === "aanmelden") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 max-w-sm rounded-2xl border border-line bg-page p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto h-8 w-16 rounded-lg bg-ihh-blue" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-center text-sm font-semibold",
				children: "Aanmelden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-3 h-9 rounded-xl border border-line bg-surface" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-2 h-9 rounded-xl border border-line bg-surface" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-3 h-9 rounded-xl bg-ihh-blue" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-center text-xs text-muted",
				children: "Daarna 6 cijfers, enkel voor leerkrachten"
			})
		]
	});
	if (kind === "agenda") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-4 grid max-w-lg grid-cols-5 gap-1",
		children: [
			"Ma",
			"Di",
			"Wo",
			"Do",
			"Vr"
		].map((day, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-line bg-page p-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center text-[10px] font-semibold text-muted",
					children: day
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `mt-1 h-8 rounded-lg ${index === 0 ? "bg-ihh-blue" : index === 2 ? "bg-ihh-orange" : "bg-ihh-blue-soft"}` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-1 h-8 rounded-lg bg-chip" })
			]
		}, day))
	});
	if (kind === "punten") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 max-w-md overflow-hidden rounded-xl border border-line text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-4 bg-ihh-blue px-2 py-1.5 font-semibold text-on-primary",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Leerling" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Toets" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Taak" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "/20" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-4 items-center bg-surface px-2 py-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Lina" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-ok",
						children: "16"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-danger",
						children: "8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "14" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-4 items-center bg-page px-2 py-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Milan" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-danger",
						children: "9"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-ok",
						children: "15"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "12" })
				]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-4 max-w-md rounded-xl border border-line bg-page p-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 text-xs text-muted",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "w-8",
					children: "Aan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-ihh-blue px-2 py-1 font-medium text-on-primary",
					children: "3HWA · leerlingen"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ml-auto rounded-full border border-line bg-surface px-2 py-1 text-ihh-blue",
					children: "+"
				})
			]
		})
	});
}
var SplitComponent = GuidePage;
//#endregion
export { SplitComponent as component };
