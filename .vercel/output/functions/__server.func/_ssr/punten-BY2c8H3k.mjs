import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-3qKb-xG7.mjs";
import { i as OutlookSignIn, n as DateField, r as Input, t as Button } from "./input-Dylnom8c.mjs";
import { S as useCurrentUserState, d as rememberChild, f as rememberedChild, n as PlatformShell, r as SignInGate } from "./shell-fFRoR8qJ.mjs";
import { t as HelpNote } from "./help-note-B1i3o52t.mjs";
import { a as normalizeKind, i as median, l as spreadBuckets, o as parseMarkInput, t as countedPoints, u as subjectResult } from "./calc-BZNqgwMK.mjs";
import { a as Route } from "./router-BLIiu0Ov.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/punten-BY2c8H3k.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var kindInput = /* @__PURE__ */ new Set([
	"quiz",
	"synthesis",
	"task",
	"practice",
	"exam",
	"permanent",
	"test"
]);
var statuses = /* @__PURE__ */ new Set([
	"",
	"WA",
	"OA",
	"VRIJ",
	"NA"
]);
var letters = /* @__PURE__ */ new Set([
	"",
	"V",
	"G",
	"ONV"
]);
function iso(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Datum is ongeldig.");
	return value;
}
function optionalIso(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function scoreOf(value) {
	if (value === null || value === void 0 || value === "") return null;
	const parsed = typeof value === "number" ? value : Number(String(value).replace(",", "."));
	if (!Number.isFinite(parsed)) throw new Error("Geen geldig cijfer.");
	return Math.round(parsed * 10) / 10;
}
var getScoreBook = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input?.periodId === "string" ? input.periodId : "",
	classId: typeof input?.classId === "string" ? input.classId : "",
	subjectId: typeof input?.subjectId === "string" ? input.subjectId : "",
	childId: typeof input?.childId === "string" ? input.childId : ""
})).handler(createSsrRpc("0045f6f218c0a5c1436617dc8bce91dbc884abeaaeafe8d5d2095e94063f1828"));
var savePeriod = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = plain(input.name, 80);
	if (name.length < 2) throw new Error("Geef de periode een naam.");
	const startsOn = iso(input.startsOn);
	const endsOn = iso(input.endsOn);
	if (endsOn < startsOn) throw new Error("De einddatum ligt voor de startdatum.");
	return {
		name,
		startsOn,
		endsOn
	};
}).handler(createSsrRpc("163d0aa158c11488b2f31d3158cb1d986a2d09e4d8ded90ca856a00dae0741f3"));
var savePeriodMeta = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const weight = scoreOf(input.weight);
	if (!weight || weight <= 0 || weight > 100) throw new Error("Het gewicht moet tussen 0,1 en 100 liggen.");
	const periodId = typeof input.periodId === "string" ? input.periodId : "";
	if (!periodId) throw new Error("Periode ontbreekt.");
	return {
		periodId,
		weight,
		frozen: Boolean(input.frozen)
	};
}).handler(createSsrRpc("65db01d87a1d05838e13cc8d232e70ba22a93909cbaf15f0a1dcc58e3019d6b4"));
var publishPeriod = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	published: Boolean(input.published)
})).handler(createSsrRpc("f810c58d509f56695e003e8a25d435cf6f840de835f8d324e35a703950151845"));
var saveScoreRule = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const subjectId = typeof input.subjectId === "string" ? input.subjectId : "";
	if (subjectId.length < 4) throw new Error("Vak ontbreekt.");
	const dwShare = Math.round(Number(input.dwShare));
	if (!Number.isFinite(dwShare) || dwShare < 0 || dwShare > 100) throw new Error("Dagelijks werk moet tussen 0 en 100 procent liggen.");
	const reportBase = Number(input.reportBase) === 100 ? 100 : 20;
	const roundMode = input.roundMode === "up" || input.roundMode === "down" ? input.roundMode : "math";
	const roundTo = input.roundTo === "whole" ? "whole" : "tenth";
	return {
		subjectId,
		dwShare,
		noExam: Boolean(input.noExam),
		reportBase,
		roundMode,
		roundTo
	};
}).handler(createSsrRpc("05a1aeceb8531eef4280b0e0736fa460536d2d024e19781775f448d381dc9b47"));
var saveAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 120);
	if (title.length < 2) throw new Error("Geef de toets een titel.");
	if (!kindInput.has(input.kind)) throw new Error("Kies een soort evaluatie.");
	const maxScore = scoreOf(input.maxScore);
	const weight = scoreOf(input.weight);
	if (maxScore === null || maxScore <= 0 || maxScore > 1e3) throw new Error("Maximum moet tussen 1 en 1000 liggen.");
	if (weight === null || weight <= 0 || weight > 100) throw new Error("Weging moet tussen 0,1 en 100 liggen.");
	return {
		periodId: input.periodId,
		classId: input.classId,
		subjectId: input.subjectId,
		title,
		kind: normalizeKind(input.kind),
		maxScore,
		weight,
		date: iso(input.date),
		visibleOn: optionalIso(input.visibleOn)
	};
}).handler(createSsrRpc("c00a6b4e7f020024d68f782976d3a7fe366613712bc0e5116af5ab4d6a894730"));
var setScoreRelease = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: typeof input.id === "string" ? input.id : "",
	visibleOn: optionalIso(input.visibleOn)
})).handler(createSsrRpc("5ca605c5c329e9a2279c95e5483c48526c3dbc956dd2a70da7f36295e51b2673"));
var setScoreBlackout = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((hide) => Boolean(hide)).handler(createSsrRpc("9265f41cec117ac4955984a4aa6a7f1e6ceac348c6356a98a95fbc346ec336cc"));
var deleteAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Toets ontbreekt.");
	return id;
}).handler(createSsrRpc("451745a56bfa869ac6fd766038bdf29860b19c63a87d4597c7745b97860164ec"));
var saveScores = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (typeof input?.assessmentId !== "string" || !Array.isArray(input.marks) || input.marks.length === 0 || input.marks.length > 80) throw new Error("Cijfers ontbreken.");
	return {
		assessmentId: input.assessmentId,
		marks: input.marks.map((mark) => {
			const status = typeof mark.status === "string" ? mark.status.trim().toUpperCase() : "";
			const letter = typeof mark.letter === "string" ? mark.letter.trim().toUpperCase() : "";
			if (!statuses.has(status)) throw new Error("Die code ken ik niet. Gebruik WA, OA, VRIJ of NA.");
			if (!letters.has(letter)) throw new Error("Die letter ken ik niet. Gebruik V, G of ONV.");
			const scored = status || letter ? null : scoreOf(mark.score);
			return {
				studentId: typeof mark.studentId === "string" ? mark.studentId : "",
				score: scored,
				comment: plain(mark.comment, 240),
				status,
				letter: status ? "" : letter
			};
		})
	};
}).handler(createSsrRpc("695d163d824779d8937a31d981f2d56c8f50b5e1e3cc7c4ae2d09b923eafc098"));
var saveConduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	studentId: typeof input.studentId === "string" ? input.studentId : "",
	conduct: plain(input.conduct, 400)
})).handler(createSsrRpc("ce5011cb5aab6512681a36891d437b181b71bc05692ef506c06cb89efb42170b"));
var kindLabel = {
	quiz: "Overhoring",
	synthesis: "Synthese",
	task: "Taak",
	practice: "Praktijk",
	exam: "Examen"
};
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function cellKey(assessmentId, studentId) {
	return `${assessmentId}|${studentId}`;
}
function cellText(cell) {
	if (cell.status) return cell.status;
	if (cell.letter) return cell.letter;
	if (cell.score === null) return "";
	return String(cell.score).replace(".", ",");
}
function markTone(score, max) {
	if (score === null || max <= 0) return "empty";
	return score / max >= .5 ? "pass" : "fail";
}
function toneClass(tone) {
	if (tone === "pass") return "bg-ok-soft font-semibold text-ok";
	if (tone === "fail") return "bg-danger-soft font-semibold text-danger";
	return "bg-page text-muted";
}
function toneFor(raw, max) {
	const parsed = parseMarkInput(raw);
	if (parsed.error || parsed.status) return "empty";
	return toneClass(markTone(countedPoints(parsed, max), max));
}
function nice(iso) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
	const [year, month, day] = iso.split("-");
	return `${day}-${month}-${year}`;
}
function shownItem(item) {
	if (item.hidden) return "verborgen";
	if (item.status) return item.status;
	if (item.letter) return item.letter;
	if (item.score === null) return "—";
	return `${item.score}/${item.maxScore}`;
}
function ScoresPage({ klas = "", vak = "" }) {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Book, {
			klas,
			vak
		})
	}) });
}
function SignedOut() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-4 px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
				children: "Punten"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan om het puntenboek of je rapport te zien."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/punten" })
		]
	});
}
function Book({ klas, vak }) {
	const [book, setBook] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [periodId, setPeriodId] = (0, import_react.useState)("");
	const [courseKey, setCourseKey] = (0, import_react.useState)(klas && vak ? `${klas}|${vak}` : "");
	const [childId, setChildId] = (0, import_react.useState)("");
	async function load(next) {
		const course = (next?.courseKey ?? courseKey).split("|");
		const data = await getScoreBook({ data: {
			periodId: next?.periodId ?? periodId,
			classId: course[0] ?? "",
			subjectId: course[1] ?? "",
			childId: next?.childId ?? childId
		} });
		setBook(data);
		setPeriodId(data.periodId);
		setCourseKey(data.classId ? `${data.classId}|${data.subjectId}` : "");
		setChildId(data.childId);
	}
	(0, import_react.useEffect)(() => {
		load({ childId: rememberedChild() }).catch((caught) => setError(errorText(caught)));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Punten"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: book?.role === "student" || book?.role === "parent" ? "Resultaten" : "Puntenboek"
				})] }), book && book.periods.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: periodId,
					onChange: (event) => {
						setPeriodId(event.target.value);
						load({ periodId: event.target.value });
					},
					className: "h-10 rounded-xl border border-line bg-surface px-3 text-sm",
					children: book.periods.map((period) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: period.id,
						children: [
							period.name,
							period.published ? " · rapport" : "",
							period.frozen ? " · bevroren" : "",
							period.weight !== 1 ? ` · gewicht ${period.weight}` : ""
						]
					}, period.id))
				}) : null]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			!book ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" }) : book.role === "member" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: "Dit account hangt nog niet aan een klas, een leerkracht of een kind."
			}) : book.role === "admin" && book.periods.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodForm, { onDone: () => load().catch((caught) => setError(errorText(caught))) }) : book.role === "student" || book.role === "parent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Results, {
				book,
				onChild: (id) => {
					setChildId(id);
					load({ childId: id });
				}
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [book.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodForm, {
				compact: true,
				onDone: () => load().catch((caught) => setError(errorText(caught))),
				published: book.published,
				periodId: book.periodId,
				blackout: book.hideScores,
				frozen: book.frozen,
				periodWeight: book.periodWeight,
				startsOn: book.periodStarts,
				endsOn: book.periodEnds
			}) : null, book.periods.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: "De school heeft nog geen evaluatieperiode. Een beheerder maakt die hier aan."
			}) : book.courses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: "Koppel eerst een vak aan een klas bij de leerkrachten. Daarna verschijnt het puntenboek."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Matrix, {
				book,
				courseKey,
				onCourse: (key) => {
					setCourseKey(key);
					load({ courseKey: key });
				},
				onChanged: () => load().catch((caught) => setError(errorText(caught)))
			})] })
		]
	});
}
function PeriodForm({ compact, published, periodId, blackout, frozen, periodWeight, startsOn, endsOn, onDone }) {
	const [name, setName] = (0, import_react.useState)("");
	const [from, setFrom] = (0, import_react.useState)("");
	const [to, setTo] = (0, import_react.useState)("");
	const [weight, setWeight] = (0, import_react.useState)(String(periodWeight ?? 1).replace(".", ","));
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setWeight(String(periodWeight ?? 1).replace(".", ","));
	}, [periodWeight]);
	function saveMeta(nextFrozen) {
		if (!periodId) return;
		setBusy(true);
		savePeriodMeta({ data: {
			periodId,
			weight: Number(weight.replace(",", ".")),
			frozen: nextFrozen
		} }).then(onDone).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: compact ? "Evaluatieperiode" : "Eerste periode"
				}), compact && periodId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "secondary",
						onClick: () => {
							setBusy(true);
							publishPeriod({ data: {
								periodId,
								published: !published
							} }).then(onDone).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
						},
						children: published ? "Rapport intrekken" : "Rapport publiceren"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							setBusy(true);
							setScoreBlackout({ data: !blackout }).then(onDone).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
						},
						children: blackout ? "Punten weer tonen" : "Tijdens examens geen punten tonen"
					})]
				}) : null]
			}),
			compact && startsOn && endsOn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted",
				children: [
					"Deze periode loopt van ",
					nice(startsOn),
					" tot ",
					nice(endsOn),
					". Bevriezen sluit het boek voor leerkrachten."
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					savePeriod({ data: {
						name,
						startsOn: from,
						endsOn: to
					} }).then(() => {
						setName("");
						onDone();
					}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Nieuwe periode",
						value: name,
						onChange: (event) => setName(event.target.value),
						placeholder: "Trimester 1",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Van",
						type: "date",
						value: from,
						onChange: (event) => setFrom(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Tot",
						type: "date",
						value: to,
						onChange: (event) => setTo(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Periode"
						})
					})
				]
			}),
			compact && periodId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap items-end gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Gewicht in het jaar",
						value: weight,
						onChange: (event) => setWeight(event.target.value),
						hint: "30, 30 en 40 telt zo mee in het jaartotaal."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "secondary",
						loading: busy,
						onClick: () => saveMeta(Boolean(frozen)),
						children: "Gewicht bewaren"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: frozen ? "secondary" : "outline",
						loading: busy,
						onClick: () => saveMeta(!frozen),
						children: frozen ? "Puntenboek openen" : "Puntenboek bevriezen"
					})
				]
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-ihh-orange",
				children: error
			}) : null
		]
	});
}
function Results({ book, onChild }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			book.role === "parent" && book.children.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				value: book.childId,
				onChange: (event) => {
					rememberChild(event.target.value);
					onChild(event.target.value);
				},
				className: "h-10 w-fit rounded-xl border border-line bg-surface px-3 text-sm",
				children: book.children.map((child) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: child.id,
					children: child.name
				}, child.id))
			}) : null,
			book.hideScores && (book.role === "student" || book.role === "parent") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl bg-ihh-orange-soft px-4 py-3 text-sm",
				children: "Tijdens de examens toont de school de punten niet. Het rapport volgt wanneer het gepubliceerd is."
			}) : null,
			book.published ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-ihh-orange/40 bg-ihh-orange-soft p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-ihh-orange-ink",
						children: "Rapport gepubliceerd"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm",
						children: "Dit is het officiële rapport van deze periode, goedgekeurd door de klassenraad."
					}),
					book.conduct ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm",
						children: ["Gedrag: ", book.conduct]
					}) : null
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "De punten worden nog ingevuld. Het officiële rapport volgt wanneer de school het publiceert."
			}),
			book.subjects.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: "Nog geen toetsen in deze periode."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: book.subjects.map((subject) => {
					const tone = markTone(subject.average, subject.base);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-line bg-surface p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold",
									children: subject.subject
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: `rounded-2xl px-3 py-2 text-lg leading-none ${toneClass(tone)}`,
									children: [subject.average === null ? "—" : subject.average, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-medium",
										children: ["/", subject.base]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted",
								children: [
									subject.noExam ? "Enkel dagelijks werk" : `Dagelijks werk ${subject.dw ?? "—"} · examen ${subject.exam ?? "—"}`,
									subject.provisional ? " · examen nog niet meegeteld" : "",
									subject.year !== null ? ` · jaar ${subject.year}` : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 flex flex-col gap-1.5",
								children: subject.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block truncate",
												children: item.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs text-muted",
												children: [
													kindLabel[item.kind],
													" · weging ",
													item.weight,
													item.hidden ? " · nog niet zichtbaar" : ""
												]
											}),
											item.comment ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-xs text-ink",
												children: item.comment
											}) : null
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `shrink-0 rounded-full px-2 py-1 text-xs ${toneClass(item.status ? "empty" : markTone(item.letter ? countedPoints({
											score: null,
											letter: item.letter
										}, item.maxScore) : item.score, item.maxScore))}`,
										children: shownItem(item)
									})]
								}, item.id))
							})
						]
					}, subject.subject);
				})
			})
		]
	});
}
function Matrix({ book, courseKey, onCourse, onChanged }) {
	const [draft, setDraft] = (0, import_react.useState)({});
	const [comments, setComments] = (0, import_react.useState)({});
	const [focus, setFocus] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [title, setTitle] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("quiz");
	const [maxScore, setMaxScore] = (0, import_react.useState)("20");
	const [weight, setWeight] = (0, import_react.useState)("1");
	const [date, setDate] = (0, import_react.useState)("");
	const [visibleOn, setVisibleOn] = (0, import_react.useState)("");
	const [adding, setAdding] = (0, import_react.useState)(false);
	const [conductOpen, setConductOpen] = (0, import_react.useState)(false);
	const [rulesOpen, setRulesOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const next = {};
		const notes = {};
		for (const cell of book.cells) {
			const key = cellKey(cell.assessmentId, cell.studentId);
			next[key] = cellText(cell);
			notes[key] = cell.comment;
		}
		setDraft(next);
		setComments(notes);
	}, [book]);
	function marksFor(studentId) {
		return book.columns.map((column) => {
			const parsed = parseMarkInput(draft[cellKey(column.id, studentId)] ?? "");
			return {
				kind: column.kind,
				score: parsed.error ? null : parsed.score,
				max: column.maxScore,
				weight: column.weight,
				status: parsed.error ? "" : parsed.status,
				letter: parsed.error ? "" : parsed.letter
			};
		});
	}
	const stats = (0, import_react.useMemo)(() => book.columns.map((column) => {
		const points = book.students.map((student) => {
			const parsed = parseMarkInput(draft[cellKey(column.id, student.id)] ?? "");
			if (parsed.error) return null;
			return countedPoints(parsed, column.maxScore);
		}).filter((score) => score !== null);
		const average = points.length ? Math.round(points.reduce((sum, score) => sum + score, 0) / points.length * 10) / 10 : null;
		const percents = column.maxScore > 0 ? points.map((score) => score / column.maxScore) : [];
		return {
			average,
			median: median(points),
			lowest: points.length ? Math.min(...points) : null,
			highest: points.length ? Math.max(...points) : null,
			spread: spreadBuckets(percents)
		};
	}), [book, draft]);
	function saveCell(assessmentId, studentId) {
		const key = cellKey(assessmentId, studentId);
		const column = book.columns.find((item) => item.id === assessmentId);
		const parsed = parseMarkInput(draft[key] ?? "");
		if (parsed.error) {
			setError(parsed.error);
			return;
		}
		if (parsed.score !== null && column && (parsed.score < 0 || parsed.score > column.maxScore)) {
			setError(`Een cijfer moet tussen 0 en ${column.maxScore} liggen.`);
			return;
		}
		setError(null);
		saveScores({ data: {
			assessmentId,
			marks: [{
				studentId,
				score: parsed.score,
				comment: comments[key] ?? "",
				status: parsed.status,
				letter: parsed.letter
			}]
		} }).catch((caught) => setError(errorText(caught)));
	}
	function focusCell(col, row) {
		const next = document.querySelector(`[data-col="${col}"][data-row="${row}"]`);
		if (next instanceof HTMLElement) next.focus();
		else if (row !== 0) focusCell(col + 1, 0);
	}
	function pasteGrid(startCol, startRow, text) {
		const grid = text.replace(/\r/g, "").replace(/\n$/, "").split("\n").map((line) => line.split("	"));
		if (grid.length === 1 && grid[0]?.length === 1) return false;
		const next = { ...draft };
		const byColumn = /* @__PURE__ */ new Map();
		for (let row = 0; row < grid.length; row += 1) {
			const student = book.students[startRow + row];
			if (!student) break;
			for (let col = 0; col < (grid[row]?.length ?? 0); col += 1) {
				const column = book.columns[startCol + col];
				if (!column) break;
				const raw = grid[row]?.[col]?.trim() ?? "";
				const parsed = parseMarkInput(raw);
				if (parsed.error || parsed.score !== null && (parsed.score < 0 || parsed.score > column.maxScore)) {
					setError(parsed.error ?? `Een cijfer moet tussen 0 en ${column.maxScore} liggen.`);
					continue;
				}
				const key = cellKey(column.id, student.id);
				next[key] = raw;
				const list = byColumn.get(column.id) ?? [];
				list.push({
					studentId: student.id,
					score: parsed.score,
					comment: comments[key] ?? "",
					status: parsed.status,
					letter: parsed.letter
				});
				byColumn.set(column.id, list);
			}
		}
		setDraft(next);
		for (const [assessmentId, marks] of byColumn) {
			if (marks.length === 0) continue;
			saveScores({ data: {
				assessmentId,
				marks
			} }).catch((caught) => setError(errorText(caught)));
		}
		return true;
	}
	const outcomes = book.students.map((student) => subjectResult(marksFor(student.id), book.rule));
	const passed = outcomes.filter((item) => item.total !== null && item.total >= book.rule.reportBase / 2).length;
	const failed = outcomes.filter((item) => item.total !== null && item.total < book.rule.reportBase / 2).length;
	const focusedStudent = book.students.find((student) => student.id === focus?.studentId);
	const focusedColumn = book.columns.find((column) => column.id === focus?.assessmentId);
	const kinds = Object.keys(kindLabel).filter((item) => !(book.rule.noExam && item === "exam"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-2 overflow-x-auto pb-1",
					children: book.courses.map((course) => {
						const key = `${course.classId}|${course.subjectId}`;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onCourse(key),
							className: `h-10 shrink-0 rounded-full px-4 text-sm font-medium ${key === courseKey ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`,
							children: [
								course.className,
								" · ",
								course.subjectName
							]
						}, key);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HelpNote, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							book.rule.noExam ? `Dit vak heeft geen examen. Alles is dagelijks werk, op ${book.rule.reportBase}.` : `Dagelijks werk telt voor ${book.rule.dwShare}%, het examen voor ${100 - book.rule.dwShare}%. Het rapport staat op ${book.rule.reportBase}.`,
							" ",
							"G is 80%, V is 60%, ONV is 40%. WA, OA, VRIJ en NA tellen niet als een nul."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1",
							children: "Groen is minstens de helft. Enter of pijltje omlaag gaat naar de volgende leerling. Plakken vanuit Excel mag."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1",
							children: "Onder elke taak: klasgemiddelde, mediaan, laagste en hoogste. De staafjes zijn 0–50, 50–70, 70–85 en 85–100 procent."
						})
					] }), book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ml-auto h-10 rounded-full bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
						onClick: () => setAdding((open) => !open),
						children: adding ? "Sluiten" : "Nieuwe evaluatie"
					}) : null]
				})]
			}),
			book.frozen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl bg-ihh-orange-soft px-4 py-3 text-sm",
				children: book.role === "admin" ? "Dit puntenboek is bevroren. Jij kan nog wijzigen, leerkrachten niet." : "Dit puntenboek is bevroren na de deliberatie. Vraag de directie om het te openen."
			}) : null,
			book.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-sm font-semibold text-ihh-blue",
				onClick: () => setRulesOpen((open) => !open),
				children: rulesOpen ? "Vakregels sluiten" : "Regels voor dit vak"
			}), rulesOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RuleForm, {
				book,
				onDone: onChanged
			}) : null] }) : null,
			passed + failed > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-ok-soft px-3 py-1 text-sm font-semibold text-ok",
						children: [passed, " op koers"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-danger-soft px-3 py-1 text-sm font-semibold text-danger",
						children: [failed, " onder de helft"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "h-2 min-w-32 flex-1 overflow-hidden rounded-full bg-chip",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block h-full bg-ok",
							style: { width: `${passed / Math.max(passed + failed, 1) * 100}%` }
						})
					})
				]
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			book.canEdit && adding ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-6",
				onSubmit: (event) => {
					event.preventDefault();
					saveAssessment({ data: {
						periodId: book.periodId,
						classId: book.classId,
						subjectId: book.subjectId,
						title,
						kind,
						maxScore: Number(maxScore.replace(",", ".")),
						weight: Number(weight.replace(",", ".")),
						date,
						visibleOn
					} }).then(() => {
						setTitle("");
						setAdding(false);
						onChanged();
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Titel",
						value: title,
						onChange: (event) => setTitle(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Soort", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: kind,
							onChange: (event) => setKind(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
							children: kinds.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: item,
								children: [kindLabel[item], item === "exam" ? " · examen" : " · dagelijks werk"]
							}, item))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Maximum",
						value: maxScore,
						onChange: (event) => setMaxScore(event.target.value),
						hint: "Op 10, 20, 50 of 100."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Gewicht",
						value: weight,
						onChange: (event) => setWeight(event.target.value),
						hint: "Zwaarder telt meer in zijn groep."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Datum",
						type: "date",
						value: date,
						onChange: (event) => setDate(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Zichtbaar vanaf",
						type: "date",
						value: visibleOn,
						onChange: (event) => setVisibleOn(event.target.value),
						hint: "Leeg = meteen."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Toevoegen"
						})
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-2 lg:hidden",
				children: book.students.map((student, row) => {
					const result = outcomes[row];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "rounded-2xl border border-line bg-surface",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
							className: "flex cursor-pointer items-center justify-between gap-3 px-3 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold",
								children: [student.alert ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: student.alert,
									className: "mr-1 text-ihh-orange",
									children: "●"
								}) : null, student.name]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `rounded-full px-2 py-1 text-sm ${toneClass(markTone(result?.total ?? null, book.rule.reportBase))}`,
								children: result?.total ?? "—"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col gap-2 border-t border-line px-3 py-3",
							children: book.columns.map((column) => {
								const key = cellKey(column.id, student.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-sm font-medium",
											children: column.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block text-xs text-muted",
											children: [
												kindLabel[column.kind],
												" · /",
												column.maxScore
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: draft[key] ?? "",
										disabled: !book.canEdit,
										inputMode: "text",
										"aria-label": `${student.name} ${column.title}`,
										onChange: (event) => setDraft((current) => ({
											...current,
											[key]: event.target.value
										})),
										onBlur: () => saveCell(column.id, student.id),
										className: `h-12 w-24 rounded-xl border border-line text-center text-base ${toneFor(draft[key] ?? "", column.maxScore)}`
									})]
								}, column.id);
							})
						})]
					}, student.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hidden max-h-[70vh] overflow-auto rounded-2xl border border-line bg-surface lg:block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[40rem] border-collapse text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "sticky top-0 z-20 bg-ihh-blue text-on-primary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "sticky left-0 z-30 min-w-44 bg-ihh-blue px-3 py-3 text-left font-semibold",
									children: "Leerling"
								}),
								book.columns.map((column) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
									className: "min-w-36 px-2 py-2 text-left font-semibold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block",
											children: column.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block text-xs font-normal text-on-primary/80",
											children: [
												column.kind === "exam" ? "Examen" : "Dagelijks werk",
												" · ",
												kindLabel[column.kind],
												" · /",
												column.maxScore,
												" · ×",
												column.weight
											]
										}),
										book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateField, {
											ariaLabel: `Zichtbaar vanaf ${column.title}`,
											value: column.visibleOn,
											className: "mt-1 h-7 w-full rounded bg-white/95 px-1 text-xs text-ink",
											onChange: (iso) => setScoreRelease({ data: {
												id: column.id,
												visibleOn: iso
											} }).catch((caught) => setError(errorText(caught)))
										}) : null,
										book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-xs underline",
											onClick: () => deleteAssessment({ data: column.id }).then(onChanged).catch((caught) => setError(errorText(caught))),
											children: "schrappen"
										}) : null
									]
								}, column.id)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
									className: "min-w-28 px-3 py-2 text-left font-semibold",
									children: ["/", book.rule.reportBase]
								})
							] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: book.students.map((student, row) => {
							const result = outcomes[row];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: `border-t border-line ${row % 2 === 1 ? "bg-page/70" : "bg-surface"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
										className: `sticky left-0 z-10 px-3 py-2 text-left font-medium ${row % 2 === 1 ? "bg-page" : "bg-surface"}`,
										children: [student.alert ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											title: student.alert,
											className: "mr-1 text-ihh-orange",
											children: "●"
										}) : null, student.name]
									}),
									book.columns.map((column, col) => {
										const key = cellKey(column.id, student.id);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-1 py-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: draft[key] ?? "",
												disabled: !book.canEdit,
												inputMode: "text",
												"aria-label": `${student.name} ${column.title}`,
												"data-col": col,
												"data-row": row,
												tabIndex: col * 100 + row + 1,
												onChange: (event) => setDraft((current) => ({
													...current,
													[key]: event.target.value
												})),
												onFocus: () => setFocus({
													assessmentId: column.id,
													studentId: student.id
												}),
												onBlur: () => saveCell(column.id, student.id),
												onPaste: (event) => {
													if (pasteGrid(col, row, event.clipboardData.getData("text"))) event.preventDefault();
												},
												onKeyDown: (event) => {
													if (event.key === "Enter" || event.key === "ArrowDown") {
														event.preventDefault();
														focusCell(col, row + 1);
													} else if (event.key === "ArrowUp" && row > 0) {
														event.preventDefault();
														focusCell(col, row - 1);
													}
												},
												className: `h-11 w-full rounded-lg border px-2 text-center text-base ${focus?.assessmentId === column.id && focus.studentId === student.id ? "border-ihh-blue ring-2 ring-ihh-blue" : "border-transparent"} ${toneFor(draft[key] ?? "", column.maxScore)}`
											})
										}, column.id);
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `inline-flex min-w-12 justify-center rounded-full px-2 py-1 ${toneClass(markTone(result?.total ?? null, book.rule.reportBase))}`,
											children: result?.total ?? "—"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "mt-1 block text-[10px] leading-tight text-muted",
											children: [
												"DW ",
												result?.dw ?? "—",
												book.rule.noExam ? "" : ` · EX ${result?.exam ?? "—"}`,
												result?.provisional ? " · voorlopig" : "",
												student.year !== null ? ` · jaar ${student.year}` : ""
											]
										})]
									})
								]
							}, student.id);
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tfoot", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-line text-xs text-muted",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "sticky left-0 bg-surface px-3 py-2",
									children: "Klas"
								}),
								stats.map((stat, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-2 py-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: stat.average !== null && book.columns[index] && stat.average < book.columns[index].maxScore / 2 ? "font-semibold text-danger" : "font-semibold text-ok",
											children: ["gem. ", stat.average ?? "—"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["mediaan ", stat.median ?? "—"] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
											"min ",
											stat.lowest ?? "—",
											" · max ",
											stat.highest ?? "—"
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 flex h-8 items-end gap-0.5",
											title: "0–50, 50–70, 70–85, 85–100",
											children: stat.spread.map((count, bucket) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-2 rounded-sm bg-ihh-blue",
												style: { height: `${Math.max(2, count * 8)}px` }
											}, bucket))
										})
									]
								}, book.columns[index]?.id ?? index)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {})
							]
						}) })
					]
				})
			}),
			focus && focusedStudent && focusedColumn && book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: focusedStudent.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							focusedColumn.title,
							" · maximum ",
							focusedColumn.maxScore,
							". Ouders zien deze zin bij het cijfer."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-3 flex flex-col gap-1 text-sm",
						children: ["Korte opmerking of reden", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: comments[cellKey(focus.assessmentId, focus.studentId)] ?? "",
							onChange: (event) => setComments((current) => ({
								...current,
								[cellKey(focus.assessmentId, focus.studentId)]: event.target.value
							})),
							onBlur: () => saveCell(focus.assessmentId, focus.studentId),
							className: "h-11 rounded-xl border border-line px-3"
						})]
					})
				]
			}) : null,
			book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-sm font-semibold text-ihh-blue",
				onClick: () => setConductOpen((open) => !open),
				children: conductOpen ? "Gedrag sluiten" : "Gedrag op het rapport"
			}), conductOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4",
				children: book.students.map((student) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "grid gap-1 text-sm sm:grid-cols-[12rem_1fr] sm:items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: student.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						defaultValue: student.conduct,
						onBlur: (event) => saveConduct({ data: {
							periodId: book.periodId,
							studentId: student.id,
							conduct: event.target.value
						} }).catch((caught) => setError(errorText(caught))),
						className: "h-10 rounded-xl border border-line px-3"
					})]
				}, student.id))
			}) : null] }) : null
		]
	});
}
function RuleForm({ book, onDone }) {
	const [dwShare, setDwShare] = (0, import_react.useState)(String(book.rule.dwShare));
	const [noExam, setNoExam] = (0, import_react.useState)(book.rule.noExam);
	const [reportBase, setReportBase] = (0, import_react.useState)(book.rule.reportBase);
	const [roundMode, setRoundMode] = (0, import_react.useState)(book.rule.roundMode);
	const [roundTo, setRoundTo] = (0, import_react.useState)(book.rule.roundTo);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setDwShare(String(book.rule.dwShare));
		setNoExam(book.rule.noExam);
		setReportBase(book.rule.reportBase);
		setRoundMode(book.rule.roundMode);
		setRoundTo(book.rule.roundTo);
	}, [
		book.subjectId,
		book.rule.dwShare,
		book.rule.noExam,
		book.rule.reportBase,
		book.rule.roundMode,
		book.rule.roundTo
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-2 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-3",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			saveScoreRule({ data: {
				subjectId: book.subjectId,
				dwShare: Number(dwShare),
				noExam,
				reportBase,
				roundMode,
				roundTo
			} }).then(onDone).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Dagelijks werk (%)",
				value: dwShare,
				onChange: (event) => setDwShare(event.target.value),
				hint: "De rest is het examen. 40 betekent 40/60."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-center gap-2 pt-6 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: noExam,
					onChange: (event) => setNoExam(event.target.checked)
				}), "Geen examen, enkel permanente evaluatie"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1.5 text-sm font-medium",
				children: ["Rapport op", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: reportBase,
					onChange: (event) => setReportBase(event.target.value === "100" ? 100 : 20),
					className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "20",
						children: "20"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "100",
						children: "100"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1.5 text-sm font-medium",
				children: ["Afronden", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: roundMode,
					onChange: (event) => setRoundMode(event.target.value),
					className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "math",
							children: "Wiskundig"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "up",
							children: "Altijd naar boven"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "down",
							children: "Altijd naar beneden"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1.5 text-sm font-medium",
				children: ["Op", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: roundTo,
					onChange: (event) => setRoundTo(event.target.value),
					className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "tenth",
						children: "1 decimaal"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "whole",
						children: "een geheel getal"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					loading: busy,
					children: "Regels bewaren"
				})
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange sm:col-span-2",
				children: error
			}) : null
		]
	});
}
var SplitComponent = function PuntenRoute() {
	const search = Route.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScoresPage, {
		klas: search.klas,
		vak: search.vak
	});
};
//#endregion
export { SplitComponent as component };
