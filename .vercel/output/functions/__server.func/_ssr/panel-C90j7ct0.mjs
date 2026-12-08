import { o as __toESM } from "../_runtime.mjs";
import { l as require_react_dom, u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as Input, t as Button } from "./input-BRNOis38.mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { f as matchPlans, l as graadKey, n as SCHOOL_SCOPE } from "./llinkid-ChelgitT.mjs";
import { a as listPlanHints, c as reviewCurriculumPlan, i as lessonPlanChoice, l as saveClassTrack, n as confirmCurriculumPlan, r as getCurriculumDesk, s as previewCurriculumImport, t as commitCurriculumImport } from "./plans-api-JZ90i1Ba.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/panel-C90j7ct0.js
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
	graad: plain(input?.graad, 40),
	planId: plain(input?.planId, 80)
})).handler(createSsrRpc("5d9c15538a8cf418ef65475bd1c0fcb26db66d35b71d9ff3154ab25447bf1ba5"));
var goalFilters = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("49a95bcfb7e2afccf5a939e87e82b6a34ce115526e8659f0f8e966bd14dd1003"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ text: typeof input.text === "string" ? input.text.slice(0, 2e5) : "" })).handler(createSsrRpc("43c4a5a5d49d8a9ea2b88ed1dd7e4075b6960eb374ea65e949bff6419caf3e7a"));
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
	className: plain(input?.className, 40),
	planId: plain(input?.planId, 80)
})).handler(createSsrRpc("36c5135c3476c23fc90a7937ac7cdfcf5e37a7d4e8e19a3b238adbdbb43c7277"));
function errorText$1(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function when(value) {
	if (!value) return "onbekend";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "onbekend";
	return new Intl.DateTimeFormat("nl-BE", {
		dateStyle: "medium",
		timeStyle: "short"
	}).format(date);
}
function asPlan(card) {
	return {
		id: card.id,
		schoolId: SCHOOL_SCOPE,
		subjectId: card.subjectId,
		subjectName: card.subjectName,
		graad: card.graad,
		stroom: card.stroom,
		finaliteit: card.finaliteit,
		richting: card.richting,
		title: card.title,
		planCode: card.planCode,
		versionLabel: card.versionLabel,
		validFrom: card.validFrom,
		validUntil: card.validUntil,
		sourceUrl: card.sourceUrl,
		status: card.status === "gecontroleerd" || card.status === "controle" || card.status === "bron" ? card.status : "bron",
		active: card.active,
		supersededBy: card.active ? "" : "vervangen",
		goalCount: card.goalCount
	};
}
function CurriculumLinks() {
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	function load() {
		getCurriculumDesk().then(setDesk).catch((caught) => setError(errorText$1(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	if (!desk) return error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-danger",
		children: error
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Leerplankoppelingen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Eén keer per vak en onderwijscontext. Daarna geldt die koppeling voor elke passende klas. Een vaknaam alleen volstaat niet."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: desk.sync
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-danger",
						children: error
					}) : null,
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-ok",
						children: note
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-3 flex flex-col gap-1",
						children: [desk.subjects.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted",
							children: "Nog geen schoolvakken. Maak die eerst bij de leerkrachten."
						}) : null, desk.subjects.map((subject) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: subject.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted",
								children: subject.statusText
							})]
						}, subject.id))]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkForm, {
				desk,
				onDone: (message) => {
					setNote(message);
					setError(null);
					load();
				},
				onError: setError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassTrack, {
				desk,
				onDone: () => {
					setNote("Klascontext bewaard.");
					load();
				},
				onError: setError
			}),
			desk.plans.map((plan) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanBlock, {
				plan,
				onDone: (message) => {
					setNote(message);
					load();
				},
				onError: setError
			}, plan.id))
		]
	});
}
function LinkForm({ desk, onDone, onError }) {
	const [subjectId, setSubjectId] = (0, import_react.useState)(desk.subjects[0]?.id ?? "");
	const [graad, setGraad] = (0, import_react.useState)("");
	const [stroom, setStroom] = (0, import_react.useState)("");
	const [finaliteit, setFinaliteit] = (0, import_react.useState)("");
	const [richting, setRichting] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [planCode, setPlanCode] = (0, import_react.useState)("");
	const [versionLabel, setVersionLabel] = (0, import_react.useState)("");
	const [validFrom, setValidFrom] = (0, import_react.useState)("");
	const [validUntil, setValidUntil] = (0, import_react.useState)("");
	const [sourceUrl, setSourceUrl] = (0, import_react.useState)("");
	const [hints, setHints] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [needs, setNeeds] = (0, import_react.useState)(null);
	const subject = desk.subjects.find((item) => item.id === subjectId);
	(0, import_react.useEffect)(() => {
		listPlanHints({ data: {
			subjectName: subject?.name ?? "",
			graad,
			stroom,
			finaliteit
		} }).then(setHints).catch(() => setHints([]));
	}, [
		subject?.name,
		graad,
		stroom,
		finaliteit
	]);
	const covered = (0, import_react.useMemo)(() => {
		if (!subject) return {
			automatic: [],
			choice: []
		};
		const plans = [asPlan({
			id: "draft",
			subjectId: subject.id,
			subjectName: subject.name,
			title: title || subject.name,
			planCode,
			versionLabel,
			validFrom,
			validUntil,
			sourceUrl: sourceUrl || "https://llinkid.be/",
			status: "bron",
			statusText: "",
			context: "",
			active: true,
			goalCount: 0,
			confirmedName: "",
			confirmedAt: "",
			versionKnown: Boolean(versionLabel),
			periodKnown: Boolean(validFrom || validUntil),
			graad: graadKey(graad),
			stroom: stroom === "A-stroom" ? "A" : stroom === "B-stroom" ? "B" : "",
			finaliteit: finaliteit === "doorstroom" ? "D" : finaliteit === "dubbele finaliteit" ? "DA" : finaliteit === "arbeidsmarkt" ? "A" : "",
			richting
		}), ...desk.plans.map(asPlan)];
		const automatic = [];
		const choice = [];
		for (const klas of desk.classes) {
			const hit = matchPlans(plans, {
				schoolId: SCHOOL_SCOPE,
				subjectId: subject.id,
				subjectName: subject.name,
				graad: graadKey(klas.graad),
				stroom: klas.stroom === "A" || klas.stroom === "B" ? klas.stroom : "",
				finaliteit: klas.finaliteit,
				richting: klas.richting
			});
			if (hit.kind === "one" && hit.plan.id === "draft") automatic.push(klas);
			else if (hit.kind === "many" && hit.plans.some((plan) => plan.id === "draft")) choice.push(klas);
		}
		return {
			automatic,
			choice
		};
	}, [
		desk,
		subject,
		graad,
		stroom,
		finaliteit,
		richting,
		title,
		planCode,
		versionLabel,
		validFrom,
		validUntil,
		sourceUrl
	]);
	function send(acceptVersion) {
		setBusy(true);
		setNeeds(null);
		confirmCurriculumPlan({ data: {
			subjectId,
			graad,
			stroom,
			finaliteit,
			richting,
			title,
			planCode,
			versionLabel,
			validFrom,
			validUntil,
			sourceUrl,
			acceptVersion
		} }).then((result) => {
			if (!result.ok) {
				setNeeds(result);
				return;
			}
			setTitle("");
			setSourceUrl("");
			if (result.placed === "alongside") onDone("Koppeling bevestigd naast het andere leerplan voor deze context. Leerkrachten kiezen expliciet. De doelen zijn nog niet ingelezen.");
			else if (result.placed === "version") onDone("Nieuwe versie bevestigd voor nieuwe lessen. Bestaande leskoppelingen blijven op de vorige versie. De doelen van deze versie zijn nog niet ingelezen.");
			else onDone("Koppeling bevestigd. Ze geldt voor de passende klassen. De doelen zelf zijn nog niet ingelezen.");
		}).catch((caught) => onError(errorText$1(caught))).finally(() => setBusy(false));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4",
		onSubmit: (event) => {
			event.preventDefault();
			send(false);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Nieuwe koppeling"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "text-sm font-medium",
				children: ["Schoolvak", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: subjectId,
					onChange: (event) => setSubjectId(event.target.value),
					className: "mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal",
					children: desk.subjects.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.id,
						children: item.name
					}, item.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Graad", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: graad,
							onChange: (event) => setGraad(event.target.value),
							className: "mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Alle graden"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "1ste graad" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "2de graad" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "3de graad" })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Stroom", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: stroom,
							onChange: (event) => setStroom(event.target.value),
							className: "mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Niet van toepassing"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "A-stroom" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "B-stroom" })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Finaliteit", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: finaliteit,
							onChange: (event) => setFinaliteit(event.target.value),
							className: "mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Niet van toepassing"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "doorstroom",
									children: "Doorstroom"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "dubbele finaliteit",
									children: "Dubbele finaliteit"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "arbeidsmarkt",
									children: "Arbeidsmarkt"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Studierichting",
						value: richting,
						onChange: (event) => setRichting(event.target.value),
						placeholder: "Leeg als het leerplan niet aan één richting hangt"
					})
				]
			}),
			hints.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl bg-page p-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: "Voorstel, nog niet bewaard"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 flex flex-col gap-2",
					children: hints.map((hint) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "text-left font-semibold text-ihh-blue",
						onClick: () => {
							setPlanCode(hint.code);
							setTitle(hint.title);
							if (!versionLabel && hint.version) setVersionLabel(hint.version);
						},
						children: [
							hint.title,
							" · ",
							hint.code
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-0.5 block text-xs text-muted",
						children: hint.note
					})] }, hint.code))
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Titel van het leerplan",
				value: title,
				onChange: (event) => setTitle(event.target.value),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Leerplancode",
						value: planCode,
						onChange: (event) => setPlanCode(event.target.value),
						placeholder: "Onbekend als je die niet hebt"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Versie",
						value: versionLabel,
						onChange: (event) => setVersionLabel(event.target.value),
						placeholder: "Onbekend als je die niet hebt"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Geldig van",
						type: "date",
						value: validFrom,
						onChange: (event) => setValidFrom(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Geldig tot",
						type: "date",
						value: validUntil,
						onChange: (event) => setValidUntil(event.target.value)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Officiële bronlink",
				value: sourceUrl,
				onChange: (event) => setSourceUrl(event.target.value),
				placeholder: "https://llinkid.be/…",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Enkel https van llinkid.be of katholiekonderwijs.vlaanderen. Klopt haalt die pagina niet zelf op."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [
					covered.automatic.length === 0 && covered.choice.length === 0 ? "Nog geen klas krijgt deze koppeling automatisch. Controleer graad en klascontext." : "",
					covered.automatic.length > 0 ? `Daarna automatisch voor: ${covered.automatic.map((klas) => klas.name).join(", ")}.` : "",
					covered.choice.length > 0 ? ` Leerkracht kiest expliciet bij: ${covered.choice.map((klas) => klas.name).join(", ")}.` : "",
					" Een klas met een andere context krijgt ze niet."
				]
			}),
			needs ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl bg-ihh-orange-soft p-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Er is al een koppeling voor ditzelfde leerplan: ",
						needs.previousTitle,
						". Versie: ",
						needs.previousVersion || "onbekend",
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1",
						children: [
							"Klopt kan niet zelf zien of LLinkid een nieuwere versie publiceerde. ",
							needs.lessonLinks,
							" leskoppelingen, ",
							needs.itemLinks,
							" toetsen of taken en ",
							needs.sheetLinks,
							" lesfiches blijven op de vorige versie. Een ander leerplan in dezelfde context vervangt dit niet: geef dan een andere leerplancode."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						className: "mt-2",
						loading: busy,
						onClick: () => send(true),
						children: "Bevestig deze versie voor nieuwe lessen"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "Koppeling bevestigen"
			})
		]
	});
}
function ClassTrack({ desk, onDone, onError }) {
	const [classId, setClassId] = (0, import_react.useState)(desk.classes[0]?.id ?? "");
	const chosen = desk.classes.find((item) => item.id === classId);
	const [stroom, setStroom] = (0, import_react.useState)(chosen?.stroom ?? "");
	const [finaliteit, setFinaliteit] = (0, import_react.useState)(chosen?.finaliteit ?? "");
	const [richting, setRichting] = (0, import_react.useState)(chosen?.richting ?? "");
	const [busy, setBusy] = (0, import_react.useState)(false);
	if (desk.classes.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			saveClassTrack({ data: {
				classId,
				stroom,
				finaliteit,
				richting
			} }).then(onDone).catch((caught) => onError(errorText$1(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Klascontext"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Alleen invullen als een leerplan niet voor elke klas van die graad geldt. De graad komt uit de klas. Leeg betekent onbekend, niet een gok."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "text-sm font-medium",
				children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: classId,
					onChange: (event) => {
						const next = desk.classes.find((item) => item.id === event.target.value);
						setClassId(event.target.value);
						setStroom(next?.stroom ?? "");
						setFinaliteit(next?.finaliteit ?? "");
						setRichting(next?.richting ?? "");
					},
					className: "mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal",
					children: desk.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: item.id,
						children: [item.name, item.graad ? ` · ${item.graad}` : ""]
					}, item.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Stroom", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: stroom,
							onChange: (event) => setStroom(event.target.value),
							className: "mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Onbekend"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "A",
									children: "A-stroom"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "B",
									children: "B-stroom"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Finaliteit", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: finaliteit,
							onChange: (event) => setFinaliteit(event.target.value),
							className: "mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Onbekend"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "D",
									children: "Doorstroom"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "DA",
									children: "Dubbele finaliteit"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "A",
									children: "Arbeidsmarkt"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Studierichting",
						value: richting,
						onChange: (event) => setRichting(event.target.value),
						placeholder: "Onbekend"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				variant: "outline",
				loading: busy,
				children: "Klascontext bewaren"
			})
		]
	});
}
function PlanBlock({ plan, onDone, onError }) {
	const [text, setText] = (0, import_react.useState)("");
	const [markMissing, setMarkMissing] = (0, import_react.useState)(false);
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-semibold",
					children: [
						plan.subjectName,
						" · ",
						plan.title
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: plan.context
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full bg-chip px-2 py-1 text-xs font-semibold",
					children: plan.statusText
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm",
				children: [
					"Code: ",
					plan.planCode || "onbekend",
					" · Versie: ",
					plan.versionKnown ? plan.versionLabel : "onbekend",
					" · Geldig van ",
					plan.validFrom || "onbekend",
					" tot ",
					plan.validUntil || "onbekend"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [
					"Bevestigd door ",
					plan.confirmedName,
					" op ",
					when(plan.confirmedAt),
					". ",
					plan.goalCount,
					" doelen in dit leerplan."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: plan.sourceUrl,
				className: "mt-1 inline-block text-sm font-medium text-ihh-blue underline",
				target: "_blank",
				rel: "noreferrer",
				children: "Bronlink"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: "De link is bewaard. Klopt leest de doelen niet automatisch uit die pagina."
			}),
			plan.active && plan.goalCount > 0 && plan.status !== "gecontroleerd" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "outline",
				className: "mt-3",
				onClick: () => reviewCurriculumPlan({ data: plan.id }).then(onDone).catch((caught) => onError(errorText$1(caught))),
				children: "Ik heb de doelen nagekeken"
			}) : null,
			plan.active ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-medium",
						children: ["Bestand met doelen van dit leerplan", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: text,
							onChange: (event) => {
								setText(event.target.value);
								setPreview(null);
							},
							className: "mt-1 min-h-24 w-full rounded-xl border border-line bg-page px-3 py-2 text-base font-normal",
							placeholder: "llinkid;doelCode;titel;omschrijving;rubriek;ja"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "Eerst een voorbeeld. Annuleren bewaart niets. Bestaande lessen blijven aan hetzelfde doel hangen."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							loading: busy,
							onClick: () => {
								setBusy(true);
								previewCurriculumImport({ data: {
									planId: plan.id,
									text
								} }).then(setPreview).catch((caught) => onError(errorText$1(caught))).finally(() => setBusy(false));
							},
							children: "Voorbeeld"
						}), preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							onClick: () => setPreview(null),
							children: "Annuleren"
						}) : null]
					}),
					preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-page p-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-semibold",
								children: [
									preview.subject,
									" · ",
									preview.plan
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted",
								children: [
									preview.context,
									" · ",
									preview.version
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2",
								children: [
									preview.createdCount,
									" nieuw, ",
									preview.changedCount,
									" gewijzigd, ",
									preview.unchangedCount,
									" ongewijzigd, ",
									preview.missingCount,
									" niet in het bestand."
								]
							}),
							preview.created.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 list-disc pl-5",
								children: preview.created.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
							}) : null,
							preview.changed.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 list-disc pl-5",
								children: preview.changed.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
							}) : null,
							preview.duplicates.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-ihh-orange-ink",
								children: [
									"Dubbele codes: ",
									preview.duplicates.join(", "),
									". De eerste blijft."
								]
							}) : null,
							preview.blocked.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 list-disc pl-5 text-danger",
								children: preview.blocked.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item.reason }, item.reason))
							}) : null,
							preview.missing.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2",
								children: ["Niet in het bestand: ", preview.missing.join(", ")]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "mt-2 flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: markMissing,
									onChange: (event) => setMarkMissing(event.target.checked)
								}), " Markeer ontbrekende doelen van dit leerplan als vervallen. Ze blijven bestaan."]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								className: "mt-3",
								loading: busy,
								disabled: preview.createdCount + preview.changedCount + preview.unchangedCount === 0,
								onClick: () => {
									setBusy(true);
									commitCurriculumImport({ data: {
										planId: plan.id,
										text,
										markMissing
									} }).then((message) => {
										setPreview(null);
										setText("");
										onDone(message);
									}).catch((caught) => onError(errorText$1(caught))).finally(() => setBusy(false));
								},
								children: "Overnemen"
							})
						]
					}) : null
				]
			}) : null
		]
	});
}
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
function GoalPicker({ selected, onChange, subject, knownGoals, slotId, classId, subjectId }) {
	const vak = (subject ?? "").split("·")[0]?.trim() ?? "";
	const [query, setQuery] = (0, import_react.useState)("");
	const [onlyMine, setOnlyMine] = (0, import_react.useState)(Boolean(vak));
	const [hits, setHits] = (0, import_react.useState)([]);
	const [known, setKnown] = (0, import_react.useState)(() => /* @__PURE__ */ new Map());
	const [choice, setChoice] = (0, import_react.useState)(null);
	const [planId, setPlanId] = (0, import_react.useState)("");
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
		if (!slotId && !classId && !subject) return;
		lessonPlanChoice({ data: {
			slotId,
			classId,
			subjectId,
			subject
		} }).then((next) => {
			setChoice(next);
			setPlanId(next.kind === "one" ? next.plans[0]?.id ?? "" : "");
		}).catch(() => setChoice(null));
	}, [
		slotId,
		classId,
		subjectId,
		subject
	]);
	(0, import_react.useEffect)(() => {
		const needle = query.trim();
		if (needle.length < 2 || choice?.kind === "many" && !planId) {
			setHits([]);
			return;
		}
		const handle = window.setTimeout(() => {
			searchGoals({ data: {
				query: needle,
				vak: planId ? "" : onlyMine ? vak : "",
				planId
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
		onlyMine,
		planId,
		choice?.kind
	]);
	function toggle(goal) {
		onChange(selected.includes(goal.id) ? selected.filter((id) => id !== goal.id) : [...selected, goal.id]);
	}
	const picked = selected.map((id) => known.get(id)).filter((goal) => Boolean(goal));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2",
		children: [
			choice?.kind === "none" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Nog niet gekoppeld. Een beheerder doet dat één keer onder Leerplankoppelingen. De doelen hieronder zijn niet officieel geverifieerd."
			}) : null,
			choice?.kind === "one" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted",
				children: [
					choice.plans[0]?.title,
					" · ",
					choice.plans[0]?.statusText,
					". Je hoeft de koppeling niet opnieuw te maken."
				]
			}) : null,
			choice?.kind === "many" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "text-sm font-medium",
				children: ["Kies het leerplan", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: planId,
					onChange: (event) => setPlanId(event.target.value),
					className: "mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Kies expliciet"
					}), choice.plans.map((plan) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: plan.id,
						children: [
							plan.title,
							" · ",
							plan.context
						]
					}, plan.id))]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Leerplandoel zoeken",
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "Naam, code of vak"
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
			}) : hits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: planId ? "Geen doelen in dit leerplan. Importeren gebeurt onder Leerplankoppelingen, na een voorbeeld. Klopt valt niet terug op de startset." : "Geen doelen zonder bevestigd leerplan. De startset is niet officieel."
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
								goal.graad,
								" ·",
								" ",
								goal.reviewState === "gecontroleerd" ? "gecontroleerd" : goal.reviewState === "vervallen" ? "vervallen" : "controle nodig"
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
			staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Bewaar de lesinhoud. Een doel dat je hier koppelt, komt afgevinkt op de pagina Leerplandoelen."
			}) : null,
			staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoalPicker, {
				selected: goalIds,
				onChange: setGoalIds,
				subject,
				knownGoals: goals,
				slotId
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
				subject,
				slotId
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
	const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [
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
function MarkGoals({ marks, subject, slotId }) {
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
						subject,
						slotId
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
var dayNamesCopy = [
	"",
	"Maandag",
	"Dinsdag",
	"Woensdag",
	"Donderdag",
	"Vrijdag"
];
function CopyDialog({ slotId, date, onClose }) {
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [chosen, setChosen] = (0, import_react.useState)([]);
	const [weekStart, setWeekStart] = (0, import_react.useState)("");
	const [className, setClassName] = (0, import_react.useState)("");
	const [subject, setSubject] = (0, import_react.useState)("");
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
	const [dayFocus, setDayFocus] = (0, import_react.useState)(1);
	const [error, setError] = (0, import_react.useState)(null);
	const [done, setDone] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		copyChoices({ data: {
			slotId,
			occursOn: date
		} }).then((next) => {
			setDesk(next);
			setClassName("");
			setSubject(next.subject);
			setDayFocus(next.day >= 1 && next.day <= 5 ? next.day : 1);
			const home = next.targets.find((item) => item.self)?.weekStart ?? next.targets[0]?.weekStart ?? "";
			setWeekStart(home);
		}).catch((caught) => setError(errorText(caught)));
	}, [slotId, date]);
	const partLabels = [
		["agenda", "Onderwerp"],
		["marks", "Taken"],
		["pupil", "Tekst leerlingen"],
		["teacher", "Privé-notitie"],
		["links", "Links"],
		["goals", "Doelen"],
		["sheet", "Fiche"],
		["files", "Bijlagen"]
	];
	const targets = desk?.targets ?? [];
	const weeks = [...new Map(targets.map((item) => [item.weekStart, item.week])).entries()];
	const weekIndex = Math.max(0, weeks.findIndex(([start]) => start === weekStart));
	const classes = [...new Set(targets.map((item) => item.className))];
	const subjectNames = [...new Set(targets.filter((item) => className === "" || item.className === className).map((item) => item.subject))];
	const visible = targets.filter((item) => item.weekStart === weekStart && (className === "" || item.className === className) && (subject === "" || item.subject === subject));
	const highest = visible.reduce((max, item) => Math.max(max, Number(item.period) || 0), 0);
	const hours = Array.from({ length: Math.max(highest, 7) }, (_, index) => index + 1);
	function toggle(item) {
		if (item.self || item.past) return;
		const key = targetKey(item);
		setChosen((current) => current.includes(key) ? current.filter((id) => id !== key) : [...current, key]);
	}
	function pickVisible(list) {
		const keys = list.filter((item) => !item.self && !item.past).map(targetKey);
		setChosen((current) => [.../* @__PURE__ */ new Set([...current, ...keys])]);
	}
	function pickClass(next) {
		setClassName(next);
		const names = new Set(targets.filter((item) => next === "" || item.className === next).map((item) => item.subject));
		if (subject && !names.has(subject)) setSubject(desk?.subject && names.has(desk.subject) ? desk.subject : "");
	}
	function caption(item) {
		return [className === "" ? item.className : "", subject === "" ? item.subject : ""].filter(Boolean).join(" · ");
	}
	if (typeof document === "undefined") return null;
	const pill = "h-7 rounded-full px-2.5 text-xs font-semibold";
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[90] flex items-end justify-center bg-ink/40 sm:items-center sm:p-4",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Lesuren kiezen",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-[100dvh] max-h-[100dvh] w-full max-w-6xl flex-col overflow-hidden bg-surface shadow-soft sm:h-auto sm:max-h-[92vh] sm:rounded-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 border-b border-line px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "truncate text-base font-semibold",
							children: ["Kopiëren", desk ? ` · ${desk.subject}${desk.className ? ` · ${desk.className}` : ""}` : ""]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-xs text-muted",
							children: "Vink de uren aan. Ze staan per dag onder elkaar. Andere klassen neemt enkel dit vak. Een tweede vak kies je zelf."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "shrink-0 text-sm font-medium text-ihh-blue",
						onClick: onClose,
						children: done ? "Klaar" : "Sluiten"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-2",
					children: [
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-ihh-orange",
							children: error
						}) : null,
						done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-ok",
							children: done
						}) : null,
						!desk && !error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-28 animate-pulse rounded-xl bg-chip" }) : null,
						desk && targets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Geen ander lesmoment van dit vak in de komende weken."
						}) : null,
						desk && targets.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "h-8 rounded-lg border border-line px-2 text-xs font-medium",
										disabled: weekIndex <= 0,
										onClick: () => setWeekStart(weeks[weekIndex - 1]?.[0] ?? weekStart),
										children: "Vorige"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "min-w-28 text-xs font-semibold",
										children: weeks[weekIndex]?.[1] ?? "Week"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "h-8 rounded-lg border border-line px-2 text-xs font-medium",
										disabled: weekIndex >= weeks.length - 1,
										onClick: () => setWeekStart(weeks[weekIndex + 1]?.[0] ?? weekStart),
										children: "Volgende"
									}),
									classes.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: className,
										onChange: (event) => pickClass(event.target.value),
										className: "h-8 rounded-lg border border-line bg-surface px-2 text-xs",
										"aria-label": "Klas",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Alle klassen"
										}), classes.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: name,
											children: name
										}, name))]
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "h-8 rounded-full bg-ihh-blue-soft px-2.5 text-xs font-semibold text-ihh-blue",
										onClick: () => pickVisible(visible),
										children: "Deze week"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "h-8 rounded-full bg-ihh-blue-soft px-2.5 text-xs font-semibold text-ihh-blue",
										onClick: () => pickVisible(visible.filter((item) => item.kind === "parallel")),
										children: "Andere klassen"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "h-8 rounded-full px-2 text-xs font-semibold text-muted",
										onClick: () => setChosen([]),
										children: "Niets"
									})
								]
							}),
							subjectNames.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted",
										children: className ? `Vakken van ${className}` : "Vak"
									}),
									subjectNames.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `${pill} ${subject === name ? "bg-ihh-blue text-on-primary" : "bg-chip"}`,
										onClick: () => setSubject(name),
										children: name
									}, name)),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `${pill} ${subject === "" ? "bg-ihh-blue text-on-primary" : "bg-chip"}`,
										onClick: () => setSubject(""),
										children: "Alle vakken"
									})
								]
							}) : null,
							visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "Geen uren in deze week voor deze keuze."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-5 gap-1 lg:hidden",
								children: dayNamesCopy.slice(1).map((label, index) => {
									const day = index + 1;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setDayFocus(day),
										className: `h-11 rounded-xl text-sm font-semibold ${dayFocus === day ? "bg-ihh-blue text-on-primary" : "bg-page text-muted"}`,
										children: label.slice(0, 2)
									}, label);
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-3 lg:grid-cols-5",
								children: [
									1,
									2,
									3,
									4,
									5
								].map((day) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: day === dayFocus ? "flex flex-col gap-1" : "hidden flex-col gap-1 lg:flex",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "hidden text-sm font-semibold lg:block",
										children: dayNamesCopy[day]
									}), hours.map((period) => {
										const items = visible.filter((item) => item.day === day && item.period === period).sort((a, b) => a.className.localeCompare(b.className, "nl") || a.subject.localeCompare(b.subject, "nl"));
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex min-h-12 flex-col gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] font-semibold text-muted",
												children: ["Uur ", period]
											}), items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-lg border border-dashed border-line px-2 py-2 text-xs text-muted",
												children: "—"
											}) : items.map((item) => {
												const key = targetKey(item);
												const on = chosen.includes(key);
												const name = caption(item);
												if (item.self) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "rounded-lg border border-ihh-blue bg-ihh-blue-soft px-2 py-2 text-xs font-semibold text-ihh-blue",
													children: ["Dit uur", name ? ` · ${name}` : ""]
												}, key);
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: item.past || Boolean(done),
													onClick: () => toggle(item),
													className: `min-h-11 rounded-lg border px-2 py-2 text-left text-xs ${on ? "border-ihh-blue bg-ihh-blue font-semibold text-on-primary" : item.past ? "border-line bg-page text-muted" : "border-line bg-surface hover:border-ihh-blue"}`,
													children: [name ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "block truncate font-semibold",
														children: name
													}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `block ${on ? "text-white/80" : "text-muted"}`,
														children: item.past ? "voorbij" : item.filled ? "heeft tekst" : on ? "gekozen" : "leeg"
													})]
												}, key);
											})]
										}, period);
									})]
								}, day))
							})] })
						] }) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-line px-3 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-x-3 gap-y-0.5 sm:grid-cols-4",
							children: partLabels.map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1.5 text-xs",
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
							className: "mt-1.5 flex items-center gap-1.5 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: onlyEmpty,
								onChange: () => setOnlyEmpty((value) => !value)
							}), "Alleen lege uren"]
						}),
						chosen.length > 48 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-ihh-orange",
							children: "Hoogstens 48 momenten per keer. Enkel de eerste 48 worden gekopieerd."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2",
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
								children: [
									"Kopiëren naar",
									" ",
									chosen.length === 0 ? "gekozen uren" : `${Math.min(chosen.length, 48)} uren`
								]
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
						" ·",
						" ",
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [admin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CurriculumLinks, {}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border border-line bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Leerplandoelen"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Zoek op naam, code of vak. De startset is niet officieel gecontroleerd. Nieuwe doelen komen binnen via een bevestigd leerplan, na een voorbeeld."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid gap-2 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Zoeken",
							value: query,
							onChange: (event) => setQuery(event.target.value),
							placeholder: "Naam, code of vak"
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
				needle.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-muted",
					children: [rows.length, " resultaten"]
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
									" ·",
									" ",
									goal.minimum ? "minimumdoel" : "verdiepingsdoel",
									goal.rubriek ? ` · ${goal.rubriek}` : "",
									" ·",
									" ",
									goal.reviewState === "gecontroleerd" ? "gecontroleerd" : goal.reviewState === "vervallen" ? "vervallen" : "controle nodig"
								]
							})
						]
					}, goal.id))
				}),
				rows.length >= 40 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-muted",
					children: "40 resultaten. Verfijn op naam, code of vak."
				}) : null
			]
		})]
	});
}
function CoverageBoard({ subject, classes }) {
	const [klas, setKlas] = (0, import_react.useState)("");
	const [planId, setPlanId] = (0, import_react.useState)("");
	const [show, setShow] = (0, import_react.useState)("alle");
	const [desk, setDesk] = (0, import_react.useState)(null);
	const choices = (classes ?? []).filter(Boolean);
	(0, import_react.useEffect)(() => {
		if (!subject) return;
		getCoverage({ data: {
			subject,
			className: klas,
			planId
		} }).then(setDesk).catch(() => setDesk(null));
	}, [
		subject,
		klas,
		planId
	]);
	if (!subject) return null;
	const rows = desk?.rows ?? [];
	const checked = rows.filter((row) => row.planned > 0).length;
	const evaluated = rows.filter((row) => row.tone === "groen").length;
	const visible = rows.filter((row) => show === "alle" || (show === "open" ? row.planned === 0 : row.planned > 0));
	const groups = /* @__PURE__ */ new Map();
	for (const row of visible) {
		const key = row.graad || "Overige";
		const list = groups.get(key) ?? [];
		list.push(row);
		groups.set(key, list);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-semibold",
				children: ["Leerplandoelen · ", subject]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					klas ? klas : "Alle klassen",
					" · ",
					checked,
					" van ",
					rows.length,
					" afgevinkt in de agenda.",
					" ",
					evaluated,
					" ook geëvalueerd met een toets of taak."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm",
				children: desk?.note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Een groen vinkje betekent: dit doel hangt aan minstens één lesuur. Dat gebeurt in de agenda, bij Lesinhoud, of als je een lesfiche met dat doel koppelt."
			}),
			choices.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-2 block text-sm font-medium",
				children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: klas,
					onChange: (event) => {
						setKlas(event.target.value);
						setPlanId("");
					},
					className: "mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 text-base font-normal",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Alle klassen"
					}), choices.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: name }, name))]
				})]
			}) : null,
			desk?.needsChoice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-2 block text-sm font-medium",
				children: ["Leerplan", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: planId,
					onChange: (event) => setPlanId(event.target.value),
					className: "mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 text-base font-normal",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Kies expliciet"
					}), desk.plans.map((plan) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: plan.id,
						children: [
							plan.title,
							" · ",
							plan.context
						]
					}, plan.id))]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 h-2 overflow-hidden rounded-full bg-chip",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block h-full bg-ok",
					style: { width: `${checked / Math.max(rows.length, 1) * 100}%` }
				})
			}),
			rows.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					["alle", "Alle"],
					["open", "Nog open"],
					["af", "Afgevinkt"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setShow(id),
					className: `h-9 rounded-full px-3 text-sm font-semibold ${show === id ? "bg-ihh-blue text-on-primary" : "bg-page text-ink"}`,
					children: label
				}, id))
			}) : null,
			rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: desk?.needsChoice && !planId ? "Kies het leerplan. Zonder keuze toont Klopt geen doelen." : "Nog geen leerplandoelen voor deze keuze. Importeer ze onder Leerplankoppelingen, na een voorbeeld."
			}) : visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Niets in deze filter."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-col gap-4",
				children: [...groups.entries()].map(([graad, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [groups.size > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold tracking-wide text-muted uppercase",
					children: graad
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 flex flex-col gap-1",
					children: list.map((row) => {
						const planned = row.planned > 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-start gap-3 rounded-xl bg-page px-3 py-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": true,
									className: `mt-0.5 flex size-6 shrink-0 items-center justify-center rounded border text-sm font-bold ${planned ? "border-ok bg-ok text-white" : "border-line bg-surface text-transparent"}`,
									children: "✓"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 flex-1",
									children: [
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
												" ",
												row.planned === 1 ? "les" : "lessen",
												" ·",
												" ",
												row.evaluated,
												" ",
												row.evaluated === 1 ? "toets" : "toetsen"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${row.tone === "groen" ? "bg-ok-soft text-ok" : row.tone === "oranje" ? "bg-ihh-orange-soft text-ihh-orange-ink" : "bg-chip text-muted"}`,
									children: row.tone === "groen" ? "Ingepland en geëvalueerd" : planned ? "Ingepland" : "Nog open"
								})
							]
						}, row.id);
					})
				})] }, graad))
			})
		]
	});
}
function FieldArea({ label, value, onChange, hint, warm }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "text-sm font-medium",
		children: [
			label,
			hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-0.5 block text-xs font-normal text-muted",
				children: hint
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				value,
				onChange: (event) => onChange(event.target.value),
				className: `mt-1 min-h-16 w-full rounded-xl border px-3 py-2 text-sm font-normal ${warm ? "border-ihh-orange/40 bg-ihh-orange-soft" : "border-line bg-page"}`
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
	const [knownGoals, setKnownGoals] = (0, import_react.useState)([]);
	const [links, setLinks] = (0, import_react.useState)([]);
	const [sheetId, setSheetId] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)(false);
	const [saved, setSaved] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)(null);
	const [preview, setPreview] = (0, import_react.useState)("");
	function refresh() {
		listSheets({ data: { subject } }).then((rows) => setSaved(rows.map((row) => ({
			id: row.id,
			title: row.title,
			theme: row.theme,
			duration: row.duration
		})))).catch(() => setSaved([]));
	}
	function blank() {
		setSheetId("");
		setTitle("");
		setTheme("");
		setDuration("1");
		setStartNote("");
		setMaterial("");
		setInstap("");
		setInstapMin("8");
		setKern("");
		setKernMin("30");
		setSlotText("");
		setSlotMin("10");
		setDifferentiation("");
		setPupilText("");
		setTeacherNote("");
		setAttachments("");
		setGoalIds([]);
		setKnownGoals([]);
		setLinks([]);
	}
	(0, import_react.useEffect)(() => {
		setOpen(false);
		blank();
		refresh();
	}, [subject]);
	function openExisting(id) {
		setError(null);
		getSheet({ data: id }).then((full) => {
			if (!full) return;
			setSheetId(full.id);
			setTitle(full.title);
			setTheme(full.theme);
			setDuration(full.duration === "2" ? "2" : "1");
			setStartNote(full.start_note);
			setMaterial(full.material);
			setInstap(full.instap);
			setInstapMin(String(full.instap_min || 0));
			setKern(full.kern);
			setKernMin(String(full.kern_min || 0));
			setSlotText(full.slot_text);
			setSlotMin(String(full.slot_min || 0));
			setDifferentiation(full.differentiation);
			setPupilText(full.pupil_text);
			setTeacherNote(full.teacher_note);
			setAttachments(full.attachments);
			setGoalIds(full.goals.map((goal) => goal.id));
			setKnownGoals(full.goals);
			setLinks(full.links);
			setOpen(true);
		}).catch((caught) => setError(errorText(caught)));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-semibold",
					children: ["Lesfiches · ", subject || "vak"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-muted",
					children: [
						"Eén fiche per les, voor ",
						subject || "dit vak",
						". In de agenda koppel je ze aan een uur. De doelen op de fiche komen dan afgevinkt bij Leerplandoelen."
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: () => {
						blank();
						setPreview("");
						setOpen(true);
					},
					children: "Nieuwe lesfiche"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			saved.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Nog geen fiche. Maak er een, bewaar ze, en koppel ze daarna in de agenda."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-2",
				children: saved.map((sheet) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold",
							children: sheet.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted",
							children: [sheet.theme, sheet.duration === "2" ? "2 lesuren" : "1 lesuur"].filter(Boolean).join(" · ")
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-sm font-semibold text-ihh-blue",
							onClick: () => openExisting(sheet.id),
							children: "Bewerken"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-sm font-semibold text-ihh-blue",
							onClick: () => getSheet({ data: sheet.id }).then((full) => setPreview(full ? printSheet(full) : "")).catch((caught) => setError(errorText(caught))),
							children: "Afdrukken"
						})]
					})]
				}, sheet.id))
			}),
			open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 grid gap-3 border-t border-line pt-4",
				onSubmit: (event) => {
					event.preventDefault();
					saveSheet({ data: {
						id: sheetId,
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
						blank();
						setOpen(false);
						refresh();
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: sheetId ? "Fiche aanpassen" : "Nieuwe fiche"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Titel",
						value: title,
						onChange: (event) => setTitle(event.target.value),
						placeholder: "Project Duurzaam Wonen — Les 2: Isolatie",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Thema of bundel",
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
								children: "2 lesuren of blokuur"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldArea, {
						label: "Beginsituatie",
						value: startNote,
						onChange: setStartNote
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldArea, {
						label: "Materiaal",
						value: material,
						onChange: setMaterial
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-[1fr_6rem]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldArea, {
							label: "Instap",
							value: instap,
							onChange: setInstap,
							hint: "Oriëntatie, aan het begin."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Minuten",
							value: instapMin,
							onChange: (event) => setInstapMin(event.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-[1fr_6rem]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldArea, {
							label: "Kern",
							value: kern,
							onChange: setKern,
							hint: "De verwerking."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Minuten",
							value: kernMin,
							onChange: (event) => setKernMin(event.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-[1fr_6rem]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldArea, {
							label: "Slot",
							value: slotText,
							onChange: setSlotText,
							hint: "Synthese of reflectie."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Minuten",
							value: slotMin,
							onChange: (event) => setSlotMin(event.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldArea, {
						label: "Differentiatie",
						value: differentiation,
						onChange: setDifferentiation,
						hint: "Remediëring en uitbreiding."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldArea, {
						label: "Voor de leerlingen",
						value: pupilText,
						onChange: setPupilText,
						hint: "Dit zien ze in het lesuur."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldArea, {
						label: "Enkel voor jou",
						value: teacherNote,
						onChange: setTeacherNote,
						hint: "Privé-notitie en verbetersleutel. Leerlingen zien dit niet.",
						warm: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldArea, {
						label: "Bijlagen",
						value: attachments,
						onChange: setAttachments,
						hint: "Eén per regel: naam en link."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoalPicker, {
						selected: goalIds,
						onChange: setGoalIds,
						subject,
						knownGoals
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "self-start text-sm font-semibold text-ihh-blue",
						onClick: () => setLinks((current) => [...current, blankLink()]),
						children: "Link op de fiche"
					}),
					links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 rounded-xl bg-page p-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm font-medium",
								children: ["Type", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: link.kind,
									onChange: (event) => setLinks((current) => current.map((item) => item.id === link.id ? {
										...item,
										kind: event.target.value
									} : item)),
									className: "mt-1 h-10 w-full rounded-xl border border-line bg-surface px-2 font-normal",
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
									className: "mt-1 h-10 w-full rounded-xl border border-line bg-surface px-2 font-normal",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "class",
										children: "Leerlingen en leerkracht"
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
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "self-end text-sm font-semibold text-ihh-orange",
								onClick: () => setLinks((current) => current.filter((item) => item.id !== link.id)),
								children: "Link weg"
							})
						]
					}, link.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: sheetId ? "Wijzigingen bewaren" : "Fiche bewaren"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => {
								blank();
								setOpen(false);
							},
							children: "Annuleren"
						})]
					})
				]
			}) : null,
			preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lesson-print mt-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: "@media print { body * { visibility: hidden !important; } .lesson-print, .lesson-print * { visibility: visible !important; } .lesson-print { position: absolute; left: 0; top: 0; width: 100%; background: white; color: black; } .lesson-print button { display: none !important; } }" }),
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
export { LessonPack as a, GoalsDesk as i, CoverageBoard as n, SheetDesk as o, GoalPicker as r, getCoverage as s, CopyDialog as t };
