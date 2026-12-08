import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { O as NotebookPen, c as Target } from "../_libs/lucide-react.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as OutlookSignIn, t as HeadingMark } from "./outlook-sign-in-CQ8kfMwK.mjs";
import { F as useCurrentUserState, i as PlatformShell, o as SignInGate } from "./shell-CzPkhMOJ.mjs";
import { n as CoverageBoard, o as SheetDesk, s as getCoverage } from "./panel-C90j7ct0.mjs";
import { a as getMyTeaching } from "./assign-CTzqImkl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/leerplandoelen-DwOdCD4X.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function GoalsPage() {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto h-64 max-w-4xl animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desk, {})
	}) });
}
function SignedOut() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-4 px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: Target,
				children: "Leerplandoelen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan als leerkracht om de doelen van je vakken te zien."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/leerplandoelen" })
		]
	});
}
function Desk() {
	const [board, setBoard] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [tab, setTab] = (0, import_react.useState)("doelen");
	const [subject, setSubject] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		getMyTeaching().then(setBoard).catch((caught) => setError(errorText(caught)));
	}, []);
	const subjects = (0, import_react.useMemo)(() => {
		if (!board?.ready) return [];
		const map = /* @__PURE__ */ new Map();
		for (const item of board.subjects) {
			const classes = map.get(item.name) ?? [];
			for (const schoolClass of item.classes) if (!classes.includes(schoolClass.name)) classes.push(schoolClass.name);
			map.set(item.name, classes);
		}
		return [...map.entries()].map(([name, classes]) => ({
			name,
			classes
		}));
	}, [board]);
	(0, import_react.useEffect)(() => {
		if (!subject && subjects[0]) setSubject(subjects[0].name);
	}, [subject, subjects]);
	const current = subjects.find((item) => item.name === subject) ?? subjects[0] ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-4xl flex-col gap-4 px-3 py-5 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Voor leerkrachten"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
					icon: Target,
					className: "mt-1",
					children: "Leerplandoelen"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Per vak staat elk doel op een rij. Koppel het in de agenda aan een les. Het vinkje komt hier vanzelf. Een toets met hetzelfde doel telt als geëvalueerd."
				})
			] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				role: "alert",
				children: error
			}) : null,
			!board ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" }) : !board.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: board.note
			}) : subjects.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: [
					"Nog geen vak. Hang eerst een klas aan je vak via ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/mijn-vakken",
						className: "font-semibold text-ihh-blue",
						children: "Klassen en collega's"
					}),
					"."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-1",
					role: "tablist",
					"aria-label": "Lesvoorbereiding",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": tab === "doelen",
						onClick: () => setTab("doelen"),
						className: `inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${tab === "doelen" ? "bg-ihh-blue text-on-primary" : "bg-surface text-ink"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, {
							className: "size-4",
							"aria-hidden": true
						}), "Leerplandoelen"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": tab === "fiches",
						onClick: () => setTab("fiches"),
						className: `inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${tab === "fiches" ? "bg-ihh-blue text-on-primary" : "bg-surface text-ink"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
							className: "size-4",
							"aria-hidden": true
						}), "Lesfiches"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex flex-col gap-2",
					children: subjects.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubjectCard, {
						name: item.name,
						classes: item.classes,
						active: current?.name === item.name,
						onPick: () => setSubject(item.name)
					}) }, item.name))
				}),
				current && tab === "doelen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverageBoard, {
					subject: current.name,
					classes: current.classes
				}) : null,
				current && tab === "fiches" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDesk, { subject: current.name }) : null
			] })
		]
	});
}
function SubjectCard({ name, classes, active, onPick }) {
	const [desk, setDesk] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getCoverage({ data: { subject: name } }).then(setDesk).catch(() => setDesk(null));
	}, [name]);
	const rows = desk?.rows ?? [];
	const checked = rows.filter((row) => row.planned > 0).length;
	const waiting = Boolean(desk?.needsChoice && rows.length === 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: onPick,
		"aria-pressed": active,
		className: `flex w-full flex-col gap-2 rounded-2xl border px-4 py-3 text-left ${active ? "border-ihh-blue bg-ihh-blue-soft" : "border-line bg-surface"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-baseline justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-base font-semibold",
					children: name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "shrink-0 text-sm font-medium text-muted",
					children: waiting ? "Kies een leerplan" : rows.length === 0 ? "Nog geen doelen" : `${checked} van ${rows.length} afgevinkt`
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block h-2 overflow-hidden rounded-full bg-white/80",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block h-full bg-ok",
					style: { width: `${rows.length === 0 ? 0 : checked / rows.length * 100}%` }
				})
			}),
			classes.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted",
				children: classes.join(" · ")
			}) : null
		]
	});
}
var SplitComponent = GoalsPage;
//#endregion
export { SplitComponent as component };
