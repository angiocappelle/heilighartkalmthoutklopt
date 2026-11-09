import { o as __toESM } from "../_runtime.mjs";
import { l as require_react_dom, u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BVwO3Car.mjs";
import { r as Input, t as Button } from "./input-CunHfWHJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/panel-Kw31z_GO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
var linkKinds = /* @__PURE__ */ new Set([
	"bordboek",
	"bookwidgets",
	"youtube",
	"web",
	"presentatie",
	"geogebra",
	"andere"
]);
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}
function block(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function iso(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
	return value;
}
function linkKind(value) {
	return linkKinds.has(value) ? value : "andere";
}
function audience(value) {
	return value === "staff" ? "staff" : "class";
}
function urlOf(value) {
	const raw = plain(value, 400);
	if (!raw) return "";
	if (/^https:\/\//i.test(raw)) return raw;
	return "";
}
function linksOf(value) {
	if (!Array.isArray(value)) return [];
	return value.slice(0, 30).map((item, index) => {
		const row = item;
		return {
			id: `new-${index}`,
			kind: linkKind(row.kind),
			title: plain(row.title, 140),
			url: urlOf(row.url),
			code: plain(row.code, 40),
			audience: audience(row.audience)
		};
	}).filter((item) => item.title || item.url || item.code);
}
var getLessonPack = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input?.slotId, 80),
	occursOn: iso(input?.occursOn)
})).handler(createSsrRpc("bbaf795861e531e3bcf8d1af67c485acc6455f90c49b85cbc904a0d475a102db"));
var saveLessonPack = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input.slotId, 80),
	occursOn: iso(input.occursOn),
	pupilText: block(input.pupilText, 4e3),
	teacherNote: block(input.teacherNote, 4e3),
	links: linksOf(input.links),
	goalIds: Array.isArray(input.goalIds) ? input.goalIds.filter((id) => typeof id === "string").slice(0, 24) : []
})).handler(createSsrRpc("77a12a05363c3ca63ccca5440fb6764f80d8db321306b053bff4cb800368b00b"));
var searchGoals = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	query: plain(input?.query, 80).toLowerCase(),
	vak: plain(input?.vak, 80),
	graad: plain(input?.graad, 40)
})).handler(createSsrRpc("5d9c15538a8cf418ef65475bd1c0fcb26db66d35b71d9ff3154ab25447bf1ba5"));
var goalFilters = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("49a95bcfb7e2afccf5a939e87e82b6a34ce115526e8659f0f8e966bd14dd1003"));
var importGoals = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ text: typeof input.text === "string" ? input.text.slice(0, 2e5) : "" })).handler(createSsrRpc("43c4a5a5d49d8a9ea2b88ed1dd7e4075b6960eb374ea65e949bff6419caf3e7a"));
var listSheets = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({ subject: plain(input?.subject, 80) })).handler(createSsrRpc("335bd359516eeeea50d7c7c24e3f0cefcdc53dce3cd94655b01f6dc3b297faca"));
var getSheet = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(createSsrRpc("6fe7ddeeaee599f6ec769b6a81c4249c87dac1a0d919cd9da8054265bf660db9"));
var saveSheet = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: plain(input.id, 80),
	subject: plain(input.subject, 80),
	title: plain(input.title, 160),
	theme: plain(input.theme, 160),
	duration: input.duration === "2" ? "2" : "1",
	startNote: block(input.startNote, 1e3),
	material: block(input.material, 1e3),
	instap: block(input.instap, 2e3),
	instapMin: clampMin(input.instapMin),
	kern: block(input.kern, 4e3),
	kernMin: clampMin(input.kernMin),
	slotText: block(input.slotText, 2e3),
	slotMin: clampMin(input.slotMin),
	differentiation: block(input.differentiation, 2e3),
	pupilText: block(input.pupilText, 4e3),
	teacherNote: block(input.teacherNote, 4e3),
	attachments: block(input.attachments, 2e3),
	links: linksOf(input.links),
	goalIds: Array.isArray(input.goalIds) ? input.goalIds.filter((id) => typeof id === "string").slice(0, 24) : []
})).handler(createSsrRpc("41acceaaebcfa127f88db03973be9b597a858eecf055f3b6477d6b3a01dfd386"));
function clampMin(value) {
	const n = Math.round(Number(value));
	if (!Number.isFinite(n) || n < 0) return 0;
	return Math.min(n, 120);
}
var attachSheet = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input.slotId, 80),
	occursOn: iso(input.occursOn),
	sheetId: plain(input.sheetId, 80)
})).handler(createSsrRpc("871ef2955935352fd57958525bd04d4614bef0e5ef870666fea3fd91d15644ed"));
var copyChoices = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input?.slotId, 80),
	occursOn: iso(input?.occursOn)
})).handler(createSsrRpc("b7ab89a22f69f156c95c03d85001f9947986a27d816eb16c21755febb679bd60"));
var copyLesson = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input.slotId, 80),
	occursOn: iso(input.occursOn),
	targets: (Array.isArray(input.targets) ? input.targets : []).slice(0, 48).map((item) => ({
		slotId: plain(item.slotId, 80),
		occursOn: iso(item.occursOn)
	})).filter((item) => item.slotId && item.occursOn),
	onlyEmpty: input.onlyEmpty === true,
	parts: {
		pupil: input.parts?.pupil !== false,
		teacher: input.parts?.teacher !== false,
		links: input.parts?.links !== false,
		goals: input.parts?.goals !== false,
		sheet: input.parts?.sheet !== false,
		files: input.parts?.files !== false,
		agenda: input.parts?.agenda !== false,
		marks: input.parts?.marks !== false
	}
})).handler(createSsrRpc("a086a9d32bfe24daa2c85a574d6952b5cac430d5b6031389fd849bec882b80b4"));
var getItemGoals = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((itemId) => plain(itemId, 80)).handler(createSsrRpc("50fdafd432bc0ad42647be068f904217fb891b6af0297c725b817a798a96616e"));
var setItemGoals = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	itemId: plain(input.itemId, 80),
	goalIds: Array.isArray(input.goalIds) ? input.goalIds.filter((id) => typeof id === "string").slice(0, 24) : []
})).handler(createSsrRpc("1a8af6c1095992ba2195ac66c2c888ee90aece4ea5124af8e393ab5a20cf1b26"));
var getCoverage = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	subject: plain(input?.subject, 80),
	className: plain(input?.className, 40)
})).handler(createSsrRpc("36c5135c3476c23fc90a7937ac7cdfcf5e37a7d4e8e19a3b238adbdbb43c7277"));
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
var kinds = [
	{
		id: "bordboek",
		label: "Bordboek"
	},
	{
		id: "bookwidgets",
		label: "BookWidgets"
	},
	{
		id: "youtube",
		label: "YouTube"
	},
	{
		id: "web",
		label: "Website / artikel"
	},
	{
		id: "presentatie",
		label: "Presentatie / Canva"
	},
	{
		id: "geogebra",
		label: "GeoGebra / oefening"
	},
	{
		id: "andere",
		label: "Andere"
	}
];
function badge(kind) {
	if (kind === "bordboek") return "bg-ihh-blue text-on-primary";
	if (kind === "bookwidgets") return "bg-ihh-orange-soft text-ihh-orange-ink";
	if (kind === "youtube") return "bg-danger-soft text-danger";
	if (kind === "geogebra") return "bg-ok-soft text-ok";
	if (kind === "presentatie") return "bg-[#efe6f6] text-[#7A4E9A]";
	if (kind === "web") return "bg-ihh-blue-soft text-ihh-blue";
	return "bg-chip text-ink";
}
function blankLink() {
	return {
		id: crypto.randomUUID(),
		kind: "web",
		title: "",
		url: "",
		code: "",
		audience: "class"
	};
}
function GoalPicker({ selected, onChange, subject, knownGoals }) {
	const vak = (subject ?? "").split("·")[0]?.trim() ?? "";
	const [query, setQuery] = (0, import_react.useState)("");
	const [onlyMine, setOnlyMine] = (0, import_react.useState)(Boolean(vak));
	const [hits, setHits] = (0, import_react.useState)([]);
	const [known, setKnown] = (0, import_react.useState)(() => /* @__PURE__ */ new Map());
	(0, import_react.useEffect)(() => {
		if (!knownGoals?.length) return;
		setKnown((current) => {
			const next = new Map(current);
			let changed = false;
			for (const goal of knownGoals) if (!next.has(goal.id)) {
				next.set(goal.id, goal);
				changed = true;
			}
			return changed ? next : current;
		});
	}, [knownGoals]);
	(0, import_react.useEffect)(() => {
		const needle = query.trim();
		if (needle.length < 2) {
			setHits([]);
			return;
		}
		const handle = window.setTimeout(() => {
			searchGoals({ data: {
				query: needle,
				vak: onlyMine ? vak : ""
			} }).then((rows) => {
				setHits(rows);
				setKnown((current) => {
					const next = new Map(current);
					for (const goal of rows) next.set(goal.id, goal);
					return next;
				});
			}).catch(() => setHits([]));
		}, 200);
		return () => window.clearTimeout(handle);
	}, [
		query,
		vak,
		onlyMine
	]);
	function toggle(goal) {
		onChange(selected.includes(goal.id) ? selected.filter((id) => id !== goal.id) : [...selected, goal.id]);
	}
	const picked = selected.map((id) => known.get(id)).filter((goal) => Boolean(goal));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Leerplandoel zoeken",
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "Code, llinkid of trefwoord"
			}),
			vak ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "self-start text-xs font-semibold text-ihh-blue",
				onClick: () => setOnlyMine((value) => !value),
				children: onlyMine ? `Enkel ${vak}` : "Alle vakken"
			}) : null,
			picked.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-wrap gap-1",
				children: picked.map((goal) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => toggle(goal),
					className: "rounded-full bg-ihh-blue-soft px-2 py-1 text-xs font-medium text-ihh-blue",
					children: [
						goal.doelCode,
						" · ",
						goal.llinkid
					]
				}) }, goal.id))
			}) : null,
			query.trim().length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Typ minstens twee letters om een doel te zoeken."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex max-h-40 flex-col gap-1 overflow-y-auto",
				children: hits.slice(0, 8).map((goal) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => toggle(goal),
					className: `w-full rounded-xl px-2 py-1.5 text-left text-sm ${selected.includes(goal.id) ? "bg-ihh-blue-soft" : "hover:bg-page"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: goal.doelCode
						}),
						" ",
						goal.titel,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-0.5 block text-xs text-muted",
							children: [
								goal.llinkid,
								" · ",
								goal.vak,
								" · ",
								goal.graad
							]
						})
					]
				}) }, goal.id))
			})
		]
	});
}
function LessonPack({ slotId, date, subject, marks, onSaved }) {
	const [ready, setReady] = (0, import_react.useState)(false);
	const [staff, setStaff] = (0, import_react.useState)(false);
	const [pupil, setPupil] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [links, setLinks] = (0, import_react.useState)([]);
	const [goalIds, setGoalIds] = (0, import_react.useState)([]);
	const [goals, setGoals] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [copyOpen, setCopyOpen] = (0, import_react.useState)(false);
	const [sheetOpen, setSheetOpen] = (0, import_react.useState)(false);
	function load() {
		getLessonPack({ data: {
			slotId,
			occursOn: date
		} }).then((pack) => {
			setStaff(pack.staff);
			setPupil(pack.pupilText);
			setNote(pack.teacherNote ?? "");
			setLinks(pack.links);
			setGoals(pack.goals);
			setGoalIds(pack.goals.map((goal) => goal.id));
			setReady(true);
		}).catch((caught) => {
			setError(errorText(caught));
			setReady(true);
		});
	}
	(0, import_react.useEffect)(() => {
		setReady(false);
		load();
	}, [slotId, date]);
	function patchLink(id, next) {
		setLinks((current) => current.map((item) => item.id === id ? {
			...item,
			...next
		} : item));
	}
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-4 h-16 animate-pulse rounded-2xl bg-chip" });
	if (!staff && !pupil && links.length === 0 && goals.length === 0 && !error) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-4 flex flex-col gap-3 rounded-2xl border border-line bg-page p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: "Lesinhoud"
				}), staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setSheetOpen(true),
						children: "Lesfiche"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: () => setCopyOpen(true),
						children: "Kopieer naar andere momenten"
					})]
				}) : null]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			staff || pupil ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold",
				children: "Voor de leerlingen"
			}), staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				value: pupil,
				onChange: (event) => setPupil(event.target.value),
				placeholder: "Eerste regel komt op het rooster. Daaronder: wat er gebeurt en wat ze meebrengen.",
				className: "mt-1 min-h-24 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 whitespace-pre-wrap text-sm",
				children: pupil
			})] }) : null,
			staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-dashed border-ihh-orange/50 bg-ihh-orange-soft p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Privé-lesnotitie leerkracht"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 inline-flex rounded-full bg-ihh-orange px-2 py-0.5 text-xs font-semibold text-white",
						children: "Enkel zichtbaar voor leerkrachten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: note,
						onChange: (event) => setNote(event.target.value),
						placeholder: "Antwoordsleutel, timing, klasafspraak of geheugensteun. Leerlingen zien dit niet.",
						className: "mt-2 min-h-20 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Links"
					}),
					links.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Nog geen link."
					}) : links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl bg-surface p-2",
						children: staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-2 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-sm font-medium",
									children: ["Type", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: link.kind,
										onChange: (event) => patchLink(link.id, { kind: event.target.value }),
										className: "mt-1 h-10 w-full rounded-xl border border-line bg-page px-2 font-normal",
										children: kinds.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: item.id,
											children: item.label
										}, item.id))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-sm font-medium",
									children: ["Zichtbaarheid", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: link.audience,
										onChange: (event) => patchLink(link.id, { audience: event.target.value }),
										className: "mt-1 h-10 w-full rounded-xl border border-line bg-page px-2 font-normal",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "class",
											children: "Leerlingen + leerkracht"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "staff",
											children: "Enkel leerkracht"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									label: "Titel",
									value: link.title,
									onChange: (event) => patchLink(link.id, { title: event.target.value }),
									placeholder: "BookWidgets: Hoofdstuk 2 — Reliëf"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									label: link.kind === "bookwidgets" ? "URL of laat leeg bij een code" : "URL",
									value: link.url,
									onChange: (event) => patchLink(link.id, { url: event.target.value }),
									placeholder: link.kind === "bordboek" ? "https://… pagina in iDiddit, Scoodle of Plantyn" : "https://"
								}),
								link.kind === "bordboek" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted sm:col-span-2",
									children: "Plak de link van het bordboek. iDiddit, diddit, Scoodle, Plantyn en Die Keure openen in een nieuw tabblad. Inloggen blijft bij de uitgever."
								}) : null,
								link.kind === "bookwidgets" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									label: "BookWidgets-code",
									value: link.code,
									onChange: (event) => patchLink(link.id, { code: event.target.value })
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "self-end text-sm font-semibold text-ihh-orange",
									onClick: () => setLinks((current) => current.filter((item) => item.id !== link.id)),
									children: "Link weg"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassLink, { link })
					}, link.id)),
					staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "self-start text-sm font-semibold text-ihh-blue",
						onClick: () => setLinks((current) => [...current, blankLink()]),
						children: "Link toevoegen"
					}) : null
				]
			}),
			staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoalPicker, {
				selected: goalIds,
				onChange: setGoalIds,
				subject,
				knownGoals: goals
			}) : goals.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-wrap gap-1",
				children: goals.map((goal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-full bg-ihh-blue-soft px-2 py-1 text-xs text-ihh-blue",
					children: [
						goal.doelCode,
						" · ",
						goal.llinkid
					]
				}, goal.id))
			}) : null,
			staff && marks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkGoals, {
				marks,
				subject
			}) : null,
			staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky bottom-0 -mx-3 bg-page/95 px-3 py-2 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					loading: busy,
					onClick: () => {
						setBusy(true);
						saveLessonPack({ data: {
							slotId,
							occursOn: date,
							pupilText: pupil,
							teacherNote: note,
							links,
							goalIds
						} }).then(() => {
							load();
							onSaved?.();
						}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
					},
					children: "Lesinhoud bewaren"
				})
			}) : null,
			copyOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyDialog, {
				slotId,
				date,
				onClose: () => setCopyOpen(false)
			}) : null,
			sheetOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDialog, {
				subject,
				slotId,
				date,
				onClose: () => {
					setSheetOpen(false);
					load();
				}
			}) : null
		]
	});
}
function ClassLink({ link }) {
	const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `w-fit rounded-full px-2 py-0.5 text-xs font-semibold ${badge(link.kind)}`,
			children: kinds.find((item) => item.id === link.kind)?.label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-1 text-sm font-semibold text-ihh-blue",
			children: link.title || link.url || link.code
		}),
		link.code ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "text-xs text-muted",
			children: ["Code ", link.code]
		}) : null
	] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start justify-between gap-2",
		children: [link.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: link.url,
			target: "_blank",
			rel: "noreferrer",
			className: "flex min-w-0 flex-col",
			children: body
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex min-w-0 flex-col",
			children: body
		}), link.code ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "shrink-0 text-xs font-semibold text-ihh-blue",
			onClick: () => void navigator.clipboard?.writeText(link.code),
			children: "Kopieer code"
		}) : null]
	});
}
function MarkGoals({ marks, subject }) {
	const [open, setOpen] = (0, import_react.useState)("");
	const [goalIds, setGoalIds] = (0, import_react.useState)([]);
	const [note, setNote] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!open) return;
		getItemGoals({ data: open }).then(setGoalIds).catch(() => setGoalIds([]));
	}, [open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm font-semibold",
		children: "Leerplandoelen bij een taak of toets"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "mt-1 flex flex-col gap-1",
		children: marks.map((mark) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "rounded-xl bg-surface px-2 py-1.5 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "font-medium text-ihh-blue",
				onClick: () => {
					setOpen(open === mark.id ? "" : mark.id);
					setNote("");
				},
				children: mark.title
			}), open === mark.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoalPicker, {
						selected: goalIds,
						onChange: setGoalIds,
						subject
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setItemGoals({ data: {
							itemId: mark.id,
							goalIds
						} }).then(() => setNote("Gekoppeld.")).catch(() => setNote("Koppelen lukte niet.")),
						children: "Doelen koppelen"
					}),
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted",
						children: note
					}) : null
				]
			}) : null]
		}, mark.id))
	})] });
}
function targetKey(item) {
	return `${item.slotId}|${item.occursOn}`;
}
var dayHeads = [
	"",
	"ma",
	"di",
	"wo",
	"do",
	"vr"
];
function CopyDialog({ slotId, date, onClose }) {
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [chosen, setChosen] = (0, import_react.useState)([]);
	const [weekStart, setWeekStart] = (0, import_react.useState)("");
	const [className, setClassName] = (0, import_react.useState)("");
	const [parts, setParts] = (0, import_react.useState)({
		pupil: true,
		teacher: true,
		links: true,
		goals: true,
		sheet: true,
		files: true,
		agenda: true,
		marks: true
	});
	const [onlyEmpty, setOnlyEmpty] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [done, setDone] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		copyChoices({ data: {
			slotId,
			occursOn: date
		} }).then((next) => {
			setDesk(next);
			setClassName(next.className);
			const home = next.targets.find((item) => item.self)?.weekStart ?? next.targets[0]?.weekStart ?? "";
			setWeekStart(home);
		}).catch((caught) => setError(errorText(caught)));
	}, [slotId, date]);
	const partLabels = [
		["agenda", "Lesonderwerp en huistaak"],
		["marks", "Taken en toetsen"],
		["pupil", "Tekst voor de leerlingen"],
		["teacher", "Privé-lesnotitie"],
		["links", "Links"],
		["goals", "Leerplandoelen"],
		["sheet", "Lesfiche"],
		["files", "Bijlagen"]
	];
	const targets = desk?.targets ?? [];
	const weeks = [...new Map(targets.map((item) => [item.weekStart, item.week])).entries()];
	const weekIndex = Math.max(0, weeks.findIndex(([start]) => start === weekStart));
	const classes = [...new Set(targets.map((item) => item.className))];
	const visible = targets.filter((item) => item.weekStart === weekStart && (className === "" || item.className === className));
	const periods = [...new Set(visible.map((item) => item.period))].sort((a, b) => a - b);
	function toggle(item) {
		if (item.self || item.past) return;
		const key = targetKey(item);
		setChosen((current) => current.includes(key) ? current.filter((id) => id !== key) : [...current, key]);
	}
	function pickVisible(list) {
		const keys = list.filter((item) => !item.self && !item.past).map(targetKey);
		setChosen((current) => [.../* @__PURE__ */ new Set([...current, ...keys])]);
	}
	if (typeof document === "undefined") return null;
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[90] flex items-end justify-center bg-ink/40 sm:items-center sm:p-4",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Lesuren kiezen",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-[100dvh] max-h-[100dvh] w-full max-w-5xl flex-col overflow-hidden bg-surface shadow-soft sm:h-auto sm:max-h-[94vh] sm:rounded-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3 border-b border-line px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-ihh-blue",
							children: "Kopiëren"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "Kies de lesuren"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Klik de uren aan. Het lesonderwerp en de taken van dit uur komen daarop. Er wordt gekopieerd wat al bewaard is."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm font-medium text-ihh-blue",
						onClick: onClose,
						children: done ? "Klaar" : "Sluiten"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3",
					children: [
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-ihh-orange",
							children: error
						}) : null,
						done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-ok",
							children: done
						}) : null,
						!desk && !error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" }) : null,
						desk && targets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Geen ander lesmoment van dit vak in de komende weken."
						}) : null,
						desk && targets.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "h-9 rounded-xl border border-line px-3 text-sm font-medium",
										disabled: weekIndex <= 0,
										onClick: () => setWeekStart(weeks[weekIndex - 1]?.[0] ?? weekStart),
										children: "Vorige"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "min-w-36 text-sm font-semibold",
										children: weeks[weekIndex]?.[1] ?? "Week"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "h-9 rounded-xl border border-line px-3 text-sm font-medium",
										disabled: weekIndex >= weeks.length - 1,
										onClick: () => setWeekStart(weeks[weekIndex + 1]?.[0] ?? weekStart),
										children: "Volgende"
									}),
									classes.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: className,
										onChange: (event) => setClassName(event.target.value),
										className: "h-9 rounded-xl border border-line bg-surface px-2 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Alle klassen"
										}), classes.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: name,
											children: name
										}, name))]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-muted",
										children: [
											desk.className,
											" · ",
											desk.subject
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "h-9 rounded-full bg-ihh-blue-soft px-3 text-sm font-semibold text-ihh-blue",
										onClick: () => pickVisible(visible),
										children: "Deze week aanvinken"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "h-9 rounded-full px-3 text-sm font-semibold text-muted",
										onClick: () => setChosen([]),
										children: "Niets"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-col gap-3 sm:hidden",
								children: [
									1,
									2,
									3,
									4,
									5
								].map((day) => {
									const items = visible.filter((item) => item.day === day).sort((a, b) => a.period - b.period);
									if (items.length === 0) return null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold tracking-wide text-muted uppercase",
										children: dayHeads[day]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 flex flex-col gap-1",
										children: items.map((item) => {
											const key = targetKey(item);
											const on = chosen.includes(key);
											if (item.self) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "rounded-xl bg-ihh-blue-soft px-3 py-3 text-sm font-semibold text-ihh-blue",
												children: [
													"Uur ",
													item.period,
													" · dit uur"
												]
											}, key);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: item.past || Boolean(done),
												onClick: () => toggle(item),
												className: `flex h-12 items-center justify-between rounded-xl border px-3 text-left text-sm ${on ? "border-ihh-blue bg-ihh-blue font-semibold text-on-primary" : "border-line bg-surface"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Uur ",
													item.period,
													className === "" ? ` · ${item.className}` : ""
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: on ? "text-on-primary/80" : "text-muted",
													children: item.past ? "voorbij" : item.filled ? "al tekst" : on ? "gekozen" : "leeg"
												})]
											}, key);
										})
									})] }, day);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "hidden overflow-x-auto sm:block",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full min-w-[40rem] border-separate border-spacing-1 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "w-12 px-1 text-left text-xs font-medium text-muted",
										children: "Uur"
									}), dayHeads.slice(1).map((label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-1 text-left text-xs font-medium uppercase text-muted",
										children: label
									}, label))] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: periods.map((period) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "align-top",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-1 py-1 text-xs font-semibold text-muted",
											children: period
										}), [
											1,
											2,
											3,
											4,
											5
										].map((day) => {
											const items = visible.filter((item) => item.day === day && item.period === period);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-0.5 py-0.5",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex flex-col gap-1",
													children: items.map((item) => {
														const key = targetKey(item);
														const on = chosen.includes(key);
														if (item.self) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block rounded-xl border border-ihh-blue bg-ihh-blue-soft px-2 py-2 text-xs font-semibold text-ihh-blue",
															children: "Dit uur"
														}, key);
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															disabled: item.past || Boolean(done),
															onClick: () => toggle(item),
															className: `rounded-xl border px-2 py-2 text-left text-xs ${on ? "border-ihh-blue bg-ihh-blue font-semibold text-on-primary" : item.past ? "border-line bg-page text-muted" : "border-line bg-surface hover:border-ihh-blue"}`,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "block font-semibold",
																children: className === "" ? item.className : desk.subject
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: `block ${on ? "text-white/80" : "text-muted"}`,
																children: item.past ? "voorbij" : item.filled ? "al tekst" : "leeg uur"
															})]
														}, key);
													})
												})
											}, day);
										})]
									}, period)) })]
								})
							})
						] }) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-line px-4 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-x-3 gap-y-1",
							children: partLabels.map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: parts[key],
									onChange: () => setParts((current) => ({
										...current,
										[key]: !current[key]
									}))
								}), label]
							}, key))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-2 flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: onlyEmpty,
								onChange: () => setOnlyEmpty((value) => !value)
							}), "Alleen lege lesuren (uren met al tekst blijven staan)"]
						}),
						chosen.length > 48 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-ihh-orange",
							children: "Hoogstens 48 momenten per keer. Enkel de eerste 48 worden gekopieerd."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								loading: busy,
								disabled: chosen.length === 0 || Boolean(done),
								onClick: () => {
									setBusy(true);
									copyLesson({ data: {
										slotId,
										occursOn: date,
										onlyEmpty,
										targets: chosen.slice(0, 48).map((key) => {
											const split = key.indexOf("|");
											return {
												slotId: key.slice(0, split),
												occursOn: key.slice(split + 1)
											};
										}),
										parts
									} }).then((message) => setDone(message)).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
								},
								children: ["Kopiëren naar ", chosen.length === 0 ? "gekozen uren" : `${Math.min(chosen.length, 48)} uren`]
							})
						})
					]
				})
			]
		})
	}), document.body);
}
function SheetDialog({ subject, slotId, date, onClose }) {
	const [sheets, setSheets] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		listSheets({ data: { subject } }).then(setSheets).catch((caught) => setError(errorText(caught)));
	}, [subject]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-line bg-surface p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold",
				children: "Lesfiche koppelen"
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-ihh-orange",
				children: error
			}) : null,
			sheets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted",
				children: [
					"Nog geen fiche voor ",
					subject || "dit vak",
					". Maak er een onder Vakken."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 flex flex-col gap-1",
				children: sheets.map((sheet) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						sheet.title,
						sheet.theme ? ` · ${sheet.theme}` : "",
						" · ",
						sheet.duration === "2" ? "2 lesuren" : "1 lesuur"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "font-semibold text-ihh-blue",
						onClick: () => attachSheet({ data: {
							slotId,
							occursOn: date,
							sheetId: sheet.id
						} }).then(onClose).catch((caught) => setError(errorText(caught))),
						children: "Koppelen"
					})]
				}, sheet.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-2 text-sm font-semibold text-muted",
				onClick: onClose,
				children: "Sluiten"
			})
		]
	});
}
function GoalsDesk() {
	const [query, setQuery] = (0, import_react.useState)("");
	const [vak, setVak] = (0, import_react.useState)("");
	const [graad, setGraad] = (0, import_react.useState)("");
	const [rows, setRows] = (0, import_react.useState)([]);
	const [vakken, setVakken] = (0, import_react.useState)([]);
	const [graden, setGraden] = (0, import_react.useState)([]);
	const [admin, setAdmin] = (0, import_react.useState)(false);
	const [text, setText] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [hidden, setHidden] = (0, import_react.useState)(false);
	const [needle, setNeedle] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const handle = window.setTimeout(() => setNeedle(query), 200);
		return () => window.clearTimeout(handle);
	}, [query]);
	(0, import_react.useEffect)(() => {
		goalFilters().then((filters) => {
			if (!filters.admin && filters.vakken.length === 0) {
				setHidden(true);
				return;
			}
			setAdmin(filters.admin);
			setVakken(filters.vakken);
			setGraden(filters.graden);
		}).catch(() => setHidden(true));
	}, []);
	(0, import_react.useEffect)(() => {
		searchGoals({ data: {
			query: needle,
			vak,
			graad
		} }).then((next) => {
			setHidden(false);
			setRows(next);
		}).catch(() => setHidden(true));
	}, [
		needle,
		vak,
		graad
	]);
	if (hidden) return null;
	const vakChoices = vakken.length > 0 ? vakken : [
		"Techniek",
		"Aardrijkskunde",
		"Mens en samenleving",
		"Wiskunde",
		"Nederlands",
		"Frans",
		"Engels",
		"Natuurwetenschappen"
	];
	const graadChoices = graden.length > 0 ? graden : [
		"1ste graad",
		"2de graad",
		"3de graad"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Leerplandoelen (Llinkid)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Zoek op vak, graad, code of llinkid. De startset staat klaar. Een beheerder laadt een CSV of JSON bij: llinkid;vak;graad;doelCode;omschrijving;rubriek;isMinimumdoel."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-2 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Zoeken",
						value: query,
						onChange: (event) => setQuery(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Vak", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: vak,
							onChange: (event) => setVak(event.target.value),
							className: "mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Alle vakken"
							}), vakChoices.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: item }, item))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Graad", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: graad,
							onChange: (event) => setGraad(event.target.value),
							className: "mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Alle graden"
							}), graadChoices.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: item }, item))]
						})]
					})
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex max-h-96 flex-col gap-2 overflow-y-auto",
				children: rows.map((goal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl bg-page px-3 py-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-semibold",
							children: [
								goal.doelCode,
								" · ",
								goal.titel
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted",
							children: goal.omschrijving
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-ihh-blue",
							children: [
								goal.llinkid,
								" · ",
								goal.vak,
								" · ",
								goal.graad,
								" · ",
								goal.minimum ? "minimumdoel" : "verdiepingsdoel",
								goal.rubriek ? ` · ${goal.rubriek}` : ""
							]
						})
					]
				}, goal.id))
			}),
			rows.length >= 40 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted",
				children: "40 resultaten. Verfijn op vak, graad of een code."
			}) : null,
			admin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-col gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					importGoals({ data: { text } }).then((message) => {
						setNote(message);
						setText("");
						goalFilters().then((filters) => {
							setVakken(filters.vakken);
							setGraden(filters.graden);
						}).catch(() => void 0);
						searchGoals({ data: {
							query: needle,
							vak,
							graad
						} }).then(setRows).catch(() => void 0);
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["CSV of JSON importeren", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: text,
							onChange: (event) => setText(event.target.value),
							className: "mt-1 min-h-24 w-full rounded-xl border border-line bg-page px-3 py-2 font-normal",
							placeholder: "llinkid;vak;graad;doelCode;omschrijving;rubriek;ja"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "outline",
						children: "Importeren"
					}),
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-ok",
						children: note
					}) : null
				]
			}) : null
		]
	});
}
function CoverageBoard({ subject, classes }) {
	const [klas, setKlas] = (0, import_react.useState)("");
	const [rows, setRows] = (0, import_react.useState)([]);
	const choices = (classes ?? []).filter(Boolean);
	(0, import_react.useEffect)(() => {
		if (!subject) return;
		getCoverage({ data: {
			subject,
			className: klas
		} }).then(setRows).catch(() => setRows([]));
	}, [subject, klas]);
	if (!subject) return null;
	const done = rows.filter((row) => row.tone === "groen").length;
	const touched = rows.filter((row) => row.tone !== "grijs").length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Doelendekking (Llinkid)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					subject,
					klas ? ` · ${klas}` : " · alle klassen",
					" · ",
					done,
					" van ",
					rows.length,
					" behandeld en geëvalueerd, ",
					touched,
					" al in een les."
				]
			}),
			choices.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-2 block text-sm font-medium",
				children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: klas,
					onChange: (event) => setKlas(event.target.value),
					className: "mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Alle klassen"
					}), choices.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: name }, name))]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 h-2 overflow-hidden rounded-full bg-chip",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block h-full bg-ok",
					style: { width: `${done / Math.max(rows.length, 1) * 100}%` }
				})
			}),
			rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Nog geen leerplandoelen voor dit vak. Zoek of importeer ze onder Leerplandoelen."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-1",
				children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start justify-between gap-2 rounded-xl bg-page px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: row.doelCode
						}),
						" ",
						row.titel,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block text-xs text-muted",
							children: [
								row.llinkid,
								" · ",
								row.planned,
								" lessen · ",
								row.evaluated,
								" toetsen"
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${row.tone === "groen" ? "bg-ok-soft text-ok" : row.tone === "oranje" ? "bg-ihh-orange-soft text-ihh-orange-ink" : "bg-chip text-muted"}`,
						children: row.tone === "groen" ? "Behandeld en geëvalueerd" : row.tone === "oranje" ? "Enkel in de les" : "Nog niet ingepland"
					})]
				}, row.id))
			})
		]
	});
}
function SheetDesk({ subject }) {
	const [title, setTitle] = (0, import_react.useState)("");
	const [theme, setTheme] = (0, import_react.useState)("");
	const [duration, setDuration] = (0, import_react.useState)("1");
	const [startNote, setStartNote] = (0, import_react.useState)("");
	const [material, setMaterial] = (0, import_react.useState)("");
	const [instap, setInstap] = (0, import_react.useState)("");
	const [instapMin, setInstapMin] = (0, import_react.useState)("8");
	const [kern, setKern] = (0, import_react.useState)("");
	const [kernMin, setKernMin] = (0, import_react.useState)("30");
	const [slotText, setSlotText] = (0, import_react.useState)("");
	const [slotMin, setSlotMin] = (0, import_react.useState)("10");
	const [differentiation, setDifferentiation] = (0, import_react.useState)("");
	const [pupilText, setPupilText] = (0, import_react.useState)("");
	const [teacherNote, setTeacherNote] = (0, import_react.useState)("");
	const [attachments, setAttachments] = (0, import_react.useState)("");
	const [goalIds, setGoalIds] = (0, import_react.useState)([]);
	const [links, setLinks] = (0, import_react.useState)([]);
	const [saved, setSaved] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)(null);
	const [preview, setPreview] = (0, import_react.useState)("");
	function refresh() {
		listSheets({ data: { subject } }).then((rows) => setSaved(rows.map((row) => ({
			id: row.id,
			title: row.title
		})))).catch(() => setSaved([]));
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, [subject]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Lesfiches"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					"Een fiche hoort bij ",
					subject || "het vak",
					". Koppel ze later met één klik aan een lesuur."
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 grid gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					saveSheet({ data: {
						subject,
						title,
						theme,
						duration,
						startNote,
						material,
						instap,
						instapMin: Number(instapMin),
						kern,
						kernMin: Number(kernMin),
						slotText,
						slotMin: Number(slotMin),
						differentiation,
						pupilText,
						teacherNote,
						attachments,
						links,
						goalIds
					} }).then(() => {
						setTitle("");
						refresh();
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Titel",
						value: title,
						onChange: (event) => setTitle(event.target.value),
						placeholder: "Project Duurzaam Wonen — Les 2: Isolatie",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Thema / bundel",
						value: theme,
						onChange: (event) => setTheme(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Duur", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: duration,
							onChange: (event) => setDuration(event.target.value),
							className: "mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "1",
								children: "1 lesuur"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "2",
								children: "2 lesuren / blokuur"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: startNote,
						onChange: (event) => setStartNote(event.target.value),
						placeholder: "Beginsituatie",
						className: "min-h-16 rounded-xl border border-line px-3 py-2 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: material,
						onChange: (event) => setMaterial(event.target.value),
						placeholder: "Benodigd materiaal",
						className: "min-h-16 rounded-xl border border-line px-3 py-2 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-[1fr_6rem]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: instap,
							onChange: (event) => setInstap(event.target.value),
							placeholder: "Instap (oriëntatie)",
							className: "min-h-16 rounded-xl border border-line px-3 py-2 text-sm"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Minuten",
							value: instapMin,
							onChange: (event) => setInstapMin(event.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-[1fr_6rem]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: kern,
							onChange: (event) => setKern(event.target.value),
							placeholder: "Kern (verwerking)",
							className: "min-h-20 rounded-xl border border-line px-3 py-2 text-sm"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Minuten",
							value: kernMin,
							onChange: (event) => setKernMin(event.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-[1fr_6rem]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: slotText,
							onChange: (event) => setSlotText(event.target.value),
							placeholder: "Slot (synthese / reflectie)",
							className: "min-h-16 rounded-xl border border-line px-3 py-2 text-sm"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Minuten",
							value: slotMin,
							onChange: (event) => setSlotMin(event.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: differentiation,
						onChange: (event) => setDifferentiation(event.target.value),
						placeholder: "Differentiatie: remediëring en uitbreiding",
						className: "min-h-16 rounded-xl border border-line px-3 py-2 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: pupilText,
						onChange: (event) => setPupilText(event.target.value),
						placeholder: "Wat leerlingen zien in het lesuur",
						className: "min-h-16 rounded-xl border border-line px-3 py-2 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: teacherNote,
						onChange: (event) => setTeacherNote(event.target.value),
						placeholder: "Privé-notitie en verbetersleutel",
						className: "min-h-16 rounded-xl border border-ihh-orange/40 bg-ihh-orange-soft px-3 py-2 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: attachments,
						onChange: (event) => setAttachments(event.target.value),
						placeholder: "Bijlagen: één per regel, naam en link",
						className: "min-h-16 rounded-xl border border-line px-3 py-2 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoalPicker, {
						selected: goalIds,
						onChange: setGoalIds,
						subject
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "self-start text-sm font-semibold text-ihh-blue",
						onClick: () => setLinks((current) => [...current, blankLink()]),
						children: "Link op de fiche"
					}),
					links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm font-medium",
								children: ["Type", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: link.kind,
									onChange: (event) => setLinks((current) => current.map((item) => item.id === link.id ? {
										...item,
										kind: event.target.value
									} : item)),
									className: "mt-1 h-10 w-full rounded-xl border border-line bg-page px-2 font-normal",
									children: kinds.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: item.id,
										children: item.label
									}, item.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm font-medium",
								children: ["Zichtbaarheid", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: link.audience,
									onChange: (event) => setLinks((current) => current.map((item) => item.id === link.id ? {
										...item,
										audience: event.target.value
									} : item)),
									className: "mt-1 h-10 w-full rounded-xl border border-line bg-page px-2 font-normal",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "class",
										children: "Leerlingen + leerkracht"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "staff",
										children: "Enkel leerkracht"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Linktitel",
								value: link.title,
								onChange: (event) => setLinks((current) => current.map((item) => item.id === link.id ? {
									...item,
									title: event.target.value
								} : item))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "URL",
								value: link.url,
								onChange: (event) => setLinks((current) => current.map((item) => item.id === link.id ? {
									...item,
									url: event.target.value
								} : item)),
								placeholder: link.kind === "bordboek" ? "https://… pagina in het bordboek" : "https://"
							}),
							link.kind === "bordboek" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted sm:col-span-2",
								children: "De pagina opent bij de uitgever. Klopt haalt het bordboek niet binnen."
							}) : null,
							link.kind === "bookwidgets" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "BookWidgets-code",
								value: link.code,
								onChange: (event) => setLinks((current) => current.map((item) => item.id === link.id ? {
									...item,
									code: event.target.value
								} : item))
							}) : null
						]
					}, link.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Fiche bewaren"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-1",
				children: saved.map((sheet) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sheet.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "font-semibold text-ihh-blue",
						onClick: () => getSheet({ data: sheet.id }).then((full) => setPreview(full ? printSheet(full) : "")).catch((caught) => setError(errorText(caught))),
						children: "Afdrukken"
					})]
				}, sheet.id))
			}),
			preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lesson-print mt-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `@media print { body * { visibility: hidden !important; } .lesson-print, .lesson-print * { visibility: visible !important; } .lesson-print { position: absolute; left: 0; top: 0; width: 100%; background: white; color: black; } .lesson-print button { display: none !important; } }` }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm font-semibold text-ihh-blue",
						onClick: () => window.print(),
						children: "Afdrukken of bewaren als PDF"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
						className: "mt-2 whitespace-pre-wrap rounded-xl bg-page p-3 text-sm",
						children: preview
					})
				]
			}) : null
		]
	});
}
function printSheet(sheet) {
	const goals = sheet.goals.map((goal) => `${goal.doelCode} ${goal.titel} (${goal.llinkid})`).join("\n");
	return [
		sheet.title,
		sheet.theme,
		sheet.duration === "2" ? "2 lesuren" : "1 lesuur",
		"",
		"Leerplandoelen",
		goals,
		"",
		"Beginsituatie",
		sheet.start_note,
		"",
		"Materiaal",
		sheet.material,
		"",
		`Instap (${sheet.instap_min} min)`,
		sheet.instap,
		"",
		`Kern (${sheet.kern_min} min)`,
		sheet.kern,
		"",
		`Slot (${sheet.slot_min} min)`,
		sheet.slot_text,
		"",
		"Differentiatie",
		sheet.differentiation,
		"",
		"Voor de leerlingen",
		sheet.pupil_text,
		"",
		"Enkel leerkracht",
		sheet.teacher_note,
		"",
		"Bijlagen",
		sheet.attachments
	].filter((line) => line !== void 0).join("\n");
}
//#endregion
export { SheetDesk as a, LessonPack as i, GoalPicker as n, GoalsDesk as r, CoverageBoard as t };
