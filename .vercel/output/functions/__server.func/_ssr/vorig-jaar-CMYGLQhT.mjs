import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { Et as Archive } from "../_libs/lucide-react.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as HeadingMark } from "./outlook-sign-in-CQ8kfMwK.mjs";
import { F as useCurrentUserState, i as PlatformShell, o as SignInGate } from "./shell-CzPkhMOJ.mjs";
import { i as getArchive } from "./api-zhCok046.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/vorig-jaar-CMYGLQhT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function ArchivePage() {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "px-4 py-10 text-sm text-muted",
			children: "Meld je aan om een vorig schooljaar te bekijken."
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desk, {})
	}) });
}
function Desk() {
	const [home, setHome] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	function load(next) {
		getArchive({ data: {
			yearId: next?.yearId ?? home?.yearId,
			studentId: next?.studentId ?? home?.studentId
		} }).then(setHome).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-3xl flex-col gap-4 px-3 py-4 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Archief"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
					icon: Archive,
					children: "Vorig schooljaar"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Een afgesloten jaar blijft staan. Je ziet hier de klas van dat jaar, de rapporten, de punten, de afwezigheden en de agenda van toen. Die gegevens worden niet gewist en niet overschreven door het nieuwe jaar. Documenten van toen blijven bij de oude klas; de leerkracht werkt in het nieuwe jaar met een kopie."
				})
			] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			!home ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" }) : home.years.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-4 text-sm text-muted",
				children: "Er is nog geen afgesloten jaar. Wat je nu op de site ziet, is het lopende schooljaar. De administratie kan het volgende jaar al klaarzetten zonder dit te sluiten."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: home.yearId,
						onChange: (event) => load({ yearId: event.target.value }),
						className: "h-10 rounded-xl border border-line bg-surface px-2 text-sm",
						children: home.years.map((year) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: year.id,
							children: year.label
						}, year.id))
					}), home.children.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: home.studentId,
						onChange: (event) => load({ studentId: event.target.value }),
						className: "h-10 rounded-xl border border-line bg-surface px-2 text-sm",
						children: home.children.map((child) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: child.id,
							children: child.name
						}, child.id))
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [
						"Klas dat jaar: ",
						home.children.find((child) => child.id === home.studentId)?.className || "niet gevonden in dat jaar",
						". Afwezig: ",
						home.absences.absent,
						". Te laat: ",
						home.absences.late,
						"."
					]
				}),
				home.periods.map((period) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-line bg-surface p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: period.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 flex flex-col gap-1 text-sm",
							children: period.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex justify-between gap-3 border-b border-line py-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: line.subject }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [
										line.score ? `${line.score}%` : "—",
										" ",
										line.comment
									]
								})]
							}, line.subject))
						}),
						period.council ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm",
							children: ["Klassenraad: ", period.council]
						}) : null
					]
				}, period.name)),
				home.tasks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-line bg-surface p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Agenda van dat jaar"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 text-sm text-muted",
						children: home.tasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							task.on,
							" · ",
							task.title
						] }, `${task.on}-${task.title}`))
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "text-sm font-medium text-ihh-blue",
					children: "Terug naar het lopende jaar"
				})
			] })
		]
	});
}
var SplitComponent = ArchivePage;
//#endregion
export { SplitComponent as component };
