import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { $ as GraduationCap, M as MessageSquare, gt as ChevronLeft, ht as ChevronRight } from "../_libs/lucide-react.mjs";
import { n as DateField, r as Input, t as Button } from "./input-BRNOis38.mjs";
import { d as yearReport, i as median, l as spreadBuckets, o as parseMarkInput, t as countedPoints, u as subjectResult } from "./calc-CKUP2mai.mjs";
import { n as OutlookSignIn, t as HeadingMark } from "./outlook-sign-in-2-LPa9xN.mjs";
import { F as useCurrentUserState, b as rememberedChild, i as PlatformShell, o as SignInGate, y as rememberChild } from "./shell-B3fjkfdL.mjs";
import { t as HelpNote } from "./help-note-B1i3o52t.mjs";
import { r as GoalPicker } from "./panel-CYIwrhh9.mjs";
import { a as saveAssessment, c as savePeriodMeta, d as setScoreBlackout, f as setScoreRelease, i as publishPeriod, l as saveScoreRule, n as deletePeriod, o as saveConduct, r as getScoreBook, s as savePeriod, t as deleteAssessment, u as saveScores } from "./api-Cebl1SGE.mjs";
import { g as Route } from "./router-D6JIHT3i.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/punten-BPdPV4Dp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var reportKindLabel = {
	tussentijds: "Tussentijds",
	trimester: "Trimester",
	jaar: "Jaarrapport"
};
var kindLabel = {
	quiz: "Toets",
	synthesis: "Synthese",
	task: "Taak",
	practice: "Praktijk",
	exam: "Examen"
};
function ruleTitle(rule) {
	if (rule.noExam) return "Permanente evaluatie";
	return `Dagelijks werk ${rule.dwShare}% · examen ${100 - rule.dwShare}%`;
}
function weightHint(rule) {
	return rule.noExam ? "2 telt dubbel zo zwaar als 1. Het is geen procent van het rapport." : "2 telt dubbel zo zwaar als 1, alleen binnen dagelijks werk of binnen het examen.";
}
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: GraduationCap,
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
				className: "flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Punten"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
					icon: GraduationCap,
					className: "text-xl sm:text-2xl",
					children: book?.role === "student" || book?.role === "parent" ? "Resultaten" : "Puntenboek"
				})] }), book && book.periods.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: periodId,
					onChange: (event) => {
						setPeriodId(event.target.value);
						load({ periodId: event.target.value });
					},
					className: "h-11 w-full max-w-full rounded-xl border border-line bg-surface px-3 text-base sm:h-10 sm:w-auto sm:text-sm",
					children: book.periods.map((period) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: period.id,
						children: [
							period.name,
							" · ",
							reportKindLabel[period.kind],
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
				periodKind: book.periodKind,
				periods: book.periods,
				carry: book.carry,
				periodName: book.periods.find((period) => period.id === book.periodId)?.name ?? "",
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
function PeriodForm({ compact, published, periodId, periodName, blackout, frozen, periodWeight, periodKind, periods, carry, startsOn, endsOn, onDone }) {
	const [name, setName] = (0, import_react.useState)("");
	const [from, setFrom] = (0, import_react.useState)("");
	const [to, setTo] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)(periodKind ?? "trimester");
	const [sources, setSources] = (0, import_react.useState)(carry?.map((item) => item.id) ?? []);
	const [weight, setWeight] = (0, import_react.useState)(String(periodWeight ?? 1).replace(".", ","));
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [wipe, setWipe] = (0, import_react.useState)(false);
	const [typed, setTyped] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setWeight(String(periodWeight ?? 1).replace(".", ","));
	}, [periodWeight]);
	const carryKey = (carry ?? []).map((item) => item.id).join(",");
	(0, import_react.useEffect)(() => {
		setKind(periodKind ?? "trimester");
	}, [periodKind]);
	(0, import_react.useEffect)(() => {
		setSources(carryKey ? carryKey.split(",") : []);
	}, [periodId, carryKey]);
	function saveMeta(nextFrozen) {
		if (!periodId) return;
		setBusy(true);
		savePeriodMeta({ data: {
			periodId,
			weight: Number(weight.replace(",", ".")),
			frozen: nextFrozen,
			kind,
			sourceIds: sources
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
			compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-col gap-1 text-sm text-muted",
				children: [
					startsOn && endsOn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Deze periode loopt van ",
						nice(startsOn),
						" tot ",
						nice(endsOn),
						". Punten opent vanzelf de periode waarin vandaag valt."
					] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Publiceren toont het rapport aan leerlingen en ouders. Intrekken verbergt het weer. Per schooljaar stel je dat apart in bij Administratie, onder Rapporten. De punten zelf blijven staan." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Bevriezen sluit het puntenboek voor leerkrachten, na de deliberatie. Beheerder, secretariaat en directie kunnen nog wijzigen tot het boek weer open gaat." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Tussentijds en trimester gebruiken alleen de punten van die periode. Een jaarrapport neemt de aangevinkte periodes over, volgens hun gewicht, en telt de examens van het jaarrapport erbij. Een ontbrekende periode telt niet als nul." })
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
						endsOn: to,
						kind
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Soort", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: kind,
							onChange: (event) => setKind(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "tussentijds",
									children: "Tussentijds rapport"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "trimester",
									children: "Trimesterrapport"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "jaar",
									children: "Jaarrapport"
								})
							]
						})]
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
			compact && periodId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							setWipe((open) => !open);
							setTyped("");
							setError(null);
						},
						children: "Periode verwijderen"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1.5 text-sm font-medium",
					children: ["Soort rapport", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: kind,
						onChange: (event) => setKind(event.target.value),
						className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "tussentijds",
								children: "Tussentijds rapport"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "trimester",
								children: "Trimesterrapport"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "jaar",
								children: "Jaarrapport"
							})
						]
					})]
				}), kind === "jaar" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "text-sm font-medium",
						children: "Punten overnemen uit"
					}), (periods ?? []).filter((item) => item.id !== periodId && item.kind !== "jaar").map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: sources.includes(item.id),
							onChange: (event) => setSources((current) => event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id))
						}), item.name]
					}, item.id))]
				}) : null]
			})] }) : null,
			wipe && periodId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex flex-col gap-2 rounded-xl bg-danger-soft p-3",
				onSubmit: (event) => {
					event.preventDefault();
					if (typed !== "WISSEN") {
						setError("Typ WISSEN om deze periode te verwijderen.");
						return;
					}
					setBusy(true);
					deletePeriod({ data: {
						periodId,
						confirm: typed
					} }).then(() => {
						setWipe(false);
						setTyped("");
						onDone();
					}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm",
					children: [periodName ? `“${periodName}” verdwijnt.` : "Deze periode verdwijnt.", " De punten, vakcommentaren, rapporten en de klassenraad van deze periode gaan mee weg. Andere periodes blijven staan. Typ WISSEN om te bevestigen."]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Bevestiging",
						value: typed,
						onChange: (event) => setTyped(event.target.value),
						autoComplete: "off",
						placeholder: "WISSEN"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						disabled: typed !== "WISSEN",
						children: "Verwijderen"
					})]
				})]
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
				className: "h-11 w-full rounded-xl border border-line bg-surface px-3 text-base sm:h-10 sm:w-fit sm:text-sm",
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
									book.periodKind === "jaar" ? `Overgenomen ${subject.dw ?? "—"} · examen ${subject.exam ?? "—"}${subject.provisional ? " · examen nog niet meegeteld" : ""}` : subject.noExam ? "Permanente evaluatie" : `Dagelijks werk ${subject.dw ?? "—"} · examen ${subject.exam ?? "—"}`,
									book.periodKind === "jaar" ? "" : subject.provisional ? " · examen nog niet meegeteld" : "",
									book.periodKind === "jaar" ? "" : subject.year !== null ? ` · jaar ${subject.year}` : ""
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
	const [goalIds, setGoalIds] = (0, import_react.useState)([]);
	const [adding, setAdding] = (0, import_react.useState)(false);
	const [conductOpen, setConductOpen] = (0, import_react.useState)(false);
	const [rulesOpen, setRulesOpen] = (0, import_react.useState)(false);
	const [copyFrom, setCopyFrom] = (0, import_react.useState)("");
	const [copyTo, setCopyTo] = (0, import_react.useState)("");
	const [noteKey, setNoteKey] = (0, import_react.useState)("");
	const [undo, setUndo] = (0, import_react.useState)(null);
	const [view, setView] = (0, import_react.useState)("toets");
	const [columnId, setColumnId] = (0, import_react.useState)("");
	const beforeRef = (0, import_react.useRef)({});
	const noteBefore = (0, import_react.useRef)({});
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
	(0, import_react.useEffect)(() => {
		if (!book.columns.some((column) => column.id === columnId)) setColumnId(book.columns[0]?.id ?? "");
	}, [book, columnId]);
	(0, import_react.useEffect)(() => {
		if (book.periodKind === "jaar") setKind("exam");
	}, [book.periodKind]);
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
		const before = beforeRef.current[key];
		const note = noteBefore.current[key];
		const student = book.students.find((item) => item.id === studentId);
		if (before !== void 0 && (before !== (draft[key] ?? "") || (note ?? "") !== (comments[key] ?? ""))) setUndo({
			assessmentId,
			studentId,
			name: student?.name ?? "",
			before,
			comment: note ?? ""
		});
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
	function rememberCell(assessmentId, studentId) {
		const key = cellKey(assessmentId, studentId);
		beforeRef.current[key] = draft[key] ?? "";
		noteBefore.current[key] = comments[key] ?? "";
		setFocus({
			assessmentId,
			studentId
		});
	}
	function restoreUndo() {
		if (!undo) return;
		const parsed = parseMarkInput(undo.before);
		const key = cellKey(undo.assessmentId, undo.studentId);
		setDraft((current) => ({
			...current,
			[key]: undo.before
		}));
		setComments((current) => ({
			...current,
			[key]: undo.comment
		}));
		setUndo(null);
		if (parsed.error) return;
		saveScores({ data: {
			assessmentId: undo.assessmentId,
			marks: [{
				studentId: undo.studentId,
				score: parsed.score,
				comment: undo.comment,
				status: parsed.status,
				letter: parsed.letter
			}]
		} }).catch((caught) => setError(errorText(caught)));
	}
	function copyEmpty() {
		const source = book.columns.find((column) => column.id === copyFrom);
		const target = book.columns.find((column) => column.id === copyTo);
		if (!source || !target || source.id === target.id) return;
		const next = { ...draft };
		const marks = [];
		for (const student of book.students) {
			const targetKey = cellKey(target.id, student.id);
			if ((next[targetKey] ?? "").trim()) continue;
			const raw = (next[cellKey(source.id, student.id)] ?? "").trim();
			if (!raw) continue;
			const parsed = parseMarkInput(raw);
			if (parsed.error || parsed.score !== null && (parsed.score < 0 || parsed.score > target.maxScore)) continue;
			next[targetKey] = raw;
			marks.push({
				studentId: student.id,
				score: parsed.score,
				comment: comments[targetKey] ?? "",
				status: parsed.status,
				letter: parsed.letter
			});
		}
		setDraft(next);
		if (marks.length === 0) {
			setError("Geen lege cellen om te vullen.");
			return;
		}
		setError(null);
		saveScores({ data: {
			assessmentId: target.id,
			marks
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
	const outcomes = book.students.map((student) => {
		const marks = marksFor(student.id);
		if (book.periodKind !== "jaar") return subjectResult(marks, book.rule);
		const carried = book.carried.find((item) => item.studentId === student.id)?.total ?? null;
		return yearReport(book.rule, carried, marks);
	});
	const passed = outcomes.filter((item) => item.total !== null && item.total >= book.rule.reportBase / 2).length;
	const failed = outcomes.filter((item) => item.total !== null && item.total < book.rule.reportBase / 2).length;
	const focusedStudent = book.students.find((student) => student.id === focus?.studentId);
	const focusedColumn = book.columns.find((column) => column.id === focus?.assessmentId);
	const filledCells = book.students.reduce((sum, student) => sum + book.columns.filter((column) => (draft[cellKey(column.id, student.id)] ?? "").trim()).length, 0);
	const cellTotal = book.students.length * book.columns.length;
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
						const picked = key === courseKey;
						const open = course.total > 0 && course.done < course.total;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onCourse(key),
							className: `flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium ${picked ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								course.className,
								" · ",
								course.subjectName
							] }), course.total > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `rounded-full px-1.5 text-xs ${picked ? "bg-white/20" : open ? "bg-ihh-orange-soft text-ihh-orange-ink" : "bg-ok-soft text-ok"}`,
								children: [
									course.done,
									"/",
									course.total
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-xs ${picked ? "text-on-primary/80" : "text-muted"}`,
								children: "geen toets"
							})]
						}, key);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HelpNote, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "G is 80%, V is 60%, ONV is 40%. WA, OA, VRIJ en NA tellen niet als een nul. Groen is minstens de helft." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1",
							children: "Enter of pijltje omlaag gaat naar de volgende leerling. Plakken vanuit Excel mag. Het bolletje op een klas toont hoeveel cijfers al ingevuld zijn."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1",
							children: "Onder elke taak: klasgemiddelde, mediaan, laagste en hoogste. De staafjes zijn 0–50, 50–70, 70–85 en 85–100 procent."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ml-auto flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-10 rounded-full border border-line bg-surface px-4 text-sm font-semibold",
							onClick: () => setView((current) => current === "toets" ? "rooster" : "toets"),
							children: view === "toets" ? "Heel het rooster" : "Eén toets"
						}), book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-10 rounded-full bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
							onClick: () => setAdding((open) => !open),
							children: adding ? "Sluiten" : "Nieuwe evaluatie"
						}) : null]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rounded-2xl border border-line bg-surface px-4 py-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: ruleTitle(book.rule)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted",
						children: [
							" · rapport op ",
							book.rule.reportBase,
							book.periodWeight !== 1 ? ` · deze periode weegt ${String(book.periodWeight).replace(".", ",")} in het jaar` : "",
							book.ruleScope === "klas" ? " · eigen regel voor deze klas" : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1 block text-muted",
						children: [weightHint(book.rule), book.ruleScope === "klas" && book.role !== "admin" ? " De klasregel wijzig je bij Administratie, onder Puntenboeken." : ""]
					})
				]
			}),
			book.periodKind === "jaar" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rounded-2xl border border-line bg-surface px-4 py-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-semibold",
					children: "Jaarrapport. "
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-muted",
					children: [book.carry.length ? `De punten komen uit ${book.carry.map((item) => `${item.name} (gewicht ${String(item.weight).replace(".", ",")})`).join(", ")}. ` : "Er is nog geen periode om over te nemen. ", "Hier geef je alleen de examens in. Die tellen erbij volgens de vakregel. Een periode zonder punten telt niet als nul."]
				})]
			}) : null,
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
			cellTotal > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Ingevuld ",
					filledCells,
					" van ",
					cellTotal,
					filledCells < cellTotal ? ` · nog ${cellTotal - filledCells}` : " · volledig"
				]
			}) : null,
			undo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex flex-wrap items-center gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Cijfer van ",
					undo.name,
					" gewijzigd."
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "font-semibold text-ihh-blue",
					onClick: restoreUndo,
					children: "Ongedaan maken"
				})]
			}) : null,
			book.canEdit && book.columns.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "rounded-2xl border border-line bg-surface px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "cursor-pointer text-sm font-medium",
					children: "Lege cellen vullen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex flex-col gap-2 sm:flex-row sm:items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: copyFrom,
							onChange: (event) => setCopyFrom(event.target.value),
							className: "h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-2 text-base sm:text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Van deze toets"
							}), book.columns.map((column) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: column.id,
								children: column.title
							}, column.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: copyTo,
							onChange: (event) => setCopyTo(event.target.value),
							className: "h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-2 text-base sm:text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Naar deze toets"
							}), book.columns.map((column) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: column.id,
								children: column.title
							}, column.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							disabled: !copyFrom || !copyTo || copyFrom === copyTo,
							onClick: copyEmpty,
							children: "Kopiëren"
						})
					]
				})]
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			book.canEdit && adding ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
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
						visibleOn,
						goalIds
					} }).then(() => {
						setTitle("");
						setGoalIds([]);
						setAdding(false);
						onChanged();
					}).catch((caught) => setError(errorText(caught)));
				},
				children: book.periodKind === "jaar" && book.rule.noExam ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm sm:col-span-2 lg:col-span-6",
					children: "Dit vak is permanente evaluatie. Het jaarrapport is het gewogen gemiddelde van de gekozen periodes. Een examen telt niet mee."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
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
							children: (book.periodKind === "jaar" ? kinds.filter((item) => item === "exam") : kinds).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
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
						hint: book.periodKind === "jaar" ? "Meerdere examens: 2 telt dubbel binnen het examen." : weightHint(book.rule)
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
						className: "sm:col-span-2 lg:col-span-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoalPicker, {
							selected: goalIds,
							onChange: setGoalIds,
							subject: book.courses.find((course) => course.classId === book.classId && course.subjectId === book.subjectId)?.subjectName ?? "",
							classId: book.classId,
							subjectId: book.subjectId
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Toevoegen"
						})
					})
				] })
			}) : null,
			view === "toets" && book.columns.length > 0 ? (() => {
				const index = Math.max(0, book.columns.findIndex((column) => column.id === columnId));
				const column = book.columns[index];
				if (!column) return null;
				const stat = stats[index];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "overflow-hidden rounded-2xl border border-line bg-surface shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col gap-1 border-b border-line px-2 py-2",
							children: ["daily", "exam"].map((pool) => {
								const items = book.columns.filter((item) => pool === "exam" === (item.kind === "exam"));
								if (items.length === 0) return null;
								const label = pool === "exam" ? "Examen" : book.rule.noExam ? "Permanente evaluatie" : "Dagelijks werk";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 overflow-x-auto",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "shrink-0 text-xs font-semibold text-muted",
										children: label
									}), items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setColumnId(item.id),
										className: `inline-flex h-9 shrink-0 items-center rounded-full px-3 text-sm font-semibold ${item.id === column.id ? "bg-ihh-blue text-on-primary" : "bg-chip"}`,
										children: [
											item.title,
											" ×",
											String(item.weight).replace(".", ",")
										]
									}, item.id))]
								}, pool);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
							className: "flex flex-wrap items-start justify-between gap-3 px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base font-semibold",
								children: column.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted",
								children: [
									kindLabel[column.kind],
									" · ",
									column.kind === "exam" ? "telt in het examen" : book.rule.noExam ? "telt in de permanente evaluatie" : "telt in dagelijks werk",
									" · op ",
									column.maxScore,
									" · gewicht ",
									String(column.weight).replace(".", ","),
									column.date ? ` · ${nice(column.date)}` : ""
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateField, {
									ariaLabel: `Zichtbaar vanaf ${column.title}`,
									value: column.visibleOn,
									className: "h-10 rounded-xl border border-line px-2 text-sm",
									onChange: (iso) => setScoreRelease({ data: {
										id: column.id,
										visibleOn: iso
									} }).catch((caught) => setError(errorText(caught)))
								}) : null, book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-sm font-semibold text-danger",
									onClick: () => deleteAssessment({ data: column.id }).then(onChanged).catch((caught) => setError(errorText(caught))),
									children: "Schrappen"
								}) : null]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: book.students.map((student, row) => {
							const key = cellKey(column.id, student.id);
							const result = outcomes[row];
							const openNote = noteKey === key;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "border-t border-line px-4 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "min-w-0 flex-1 font-semibold",
											children: [student.alert ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												title: student.alert,
												className: "mr-1 text-ihh-orange",
												children: "●"
											}) : null, student.name]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `rounded-full px-2 py-1 text-sm ${toneClass(markTone(result?.total ?? null, book.rule.reportBase))}`,
											children: result?.total ?? "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: draft[key] ?? "",
											disabled: !book.canEdit,
											inputMode: "text",
											"aria-label": `${student.name} ${column.title}`,
											"data-col": index,
											"data-row": row,
											tabIndex: row + 1,
											onChange: (event) => setDraft((current) => ({
												...current,
												[key]: event.target.value
											})),
											onFocus: () => rememberCell(column.id, student.id),
											onBlur: () => saveCell(column.id, student.id),
											onPaste: (event) => {
												if (pasteGrid(index, row, event.clipboardData.getData("text"))) event.preventDefault();
											},
											onKeyDown: (event) => {
												if (event.key === "Enter" || event.key === "ArrowDown") {
													event.preventDefault();
													focusCell(index, row + 1);
												} else if (event.key === "ArrowUp" && row > 0) {
													event.preventDefault();
													focusCell(index, row - 1);
												}
											},
											className: `h-12 w-24 shrink-0 rounded-xl border text-center text-base ${toneFor(draft[key] ?? "", column.maxScore)} ${focus?.assessmentId === column.id && focus.studentId === student.id ? "border-ihh-blue ring-2 ring-ihh-blue" : "border-line"}`
										}),
										book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: `grid size-10 shrink-0 place-items-center rounded-xl ${comments[key] ? "text-ihh-blue" : "text-muted"}`,
											"aria-label": `Opmerking bij ${student.name}`,
											"aria-pressed": openNote,
											onClick: () => setNoteKey(openNote ? "" : key),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, {
												className: "size-5",
												"aria-hidden": true
											})
										}) : null
									]
								}), openNote || comments[key] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: comments[key] ?? "",
									placeholder: "Opmerking voor de ouder",
									onFocus: () => rememberCell(column.id, student.id),
									onChange: (event) => setComments((current) => ({
										...current,
										[key]: event.target.value
									})),
									onBlur: () => saveCell(column.id, student.id),
									className: "mt-2 h-10 w-full rounded-xl border border-line px-3 text-sm"
								}) : null]
							}, student.id);
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
							className: "flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted",
								children: [
									"Gemiddelde ",
									stat?.average ?? "—",
									" · mediaan ",
									stat?.median ?? "—",
									" · min ",
									stat?.lowest ?? "—",
									" · max ",
									stat?.highest ?? "—"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "inline-flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold disabled:opacity-40",
									disabled: index === 0,
									onClick: () => setColumnId(book.columns[index - 1]?.id ?? column.id),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
										className: "size-4",
										"aria-hidden": true
									}), "Vorige toets"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "inline-flex h-10 items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold disabled:opacity-40",
									disabled: index >= book.columns.length - 1,
									onClick: () => setColumnId(book.columns[index + 1]?.id ?? column.id),
									children: ["Volgende toets", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "size-4",
										"aria-hidden": true
									})]
								})]
							})]
						})
					]
				});
			})() : null,
			view === "rooster" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-sm font-medium",
												children: column.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "block text-xs text-muted",
												children: [
													kindLabel[column.kind],
													" · /",
													column.maxScore
												]
											}),
											book.canEdit && (noteKey === key || comments[key]) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: comments[key] ?? "",
												placeholder: "Opmerking voor de ouder",
												onFocus: () => rememberCell(column.id, student.id),
												onChange: (event) => setComments((current) => ({
													...current,
													[key]: event.target.value
												})),
												onBlur: () => saveCell(column.id, student.id),
												className: "mt-1 h-10 w-full rounded-xl border border-line px-2 text-base"
											}) : book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "mt-1 text-xs font-semibold text-ihh-blue",
												onClick: () => setNoteKey(key),
												children: "Opmerking"
											}) : comments[key] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-xs",
												children: comments[key]
											}) : null
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: draft[key] ?? "",
										disabled: !book.canEdit,
										inputMode: "text",
										"aria-label": `${student.name} ${column.title}`,
										onFocus: () => rememberCell(column.id, student.id),
										onChange: (event) => setDraft((current) => ({
											...current,
											[key]: event.target.value
										})),
										onBlur: () => saveCell(column.id, student.id),
										className: `h-12 w-24 shrink-0 rounded-xl border border-line text-center text-base ${toneFor(draft[key] ?? "", column.maxScore)}`
									})]
								}, column.id);
							})
						})]
					}, student.id);
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
												onFocus: () => rememberCell(column.id, student.id),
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
			})] }) : null,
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
	const [dwShare, setDwShare] = (0, import_react.useState)(String(book.subjectRule.dwShare));
	const [noExam, setNoExam] = (0, import_react.useState)(book.subjectRule.noExam);
	const [reportBase, setReportBase] = (0, import_react.useState)(book.subjectRule.reportBase);
	const [roundMode, setRoundMode] = (0, import_react.useState)(book.subjectRule.roundMode);
	const [roundTo, setRoundTo] = (0, import_react.useState)(book.subjectRule.roundTo);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setDwShare(String(book.subjectRule.dwShare));
		setNoExam(book.subjectRule.noExam);
		setReportBase(book.subjectRule.reportBase);
		setRoundMode(book.subjectRule.roundMode);
		setRoundTo(book.subjectRule.roundTo);
	}, [
		book.subjectId,
		book.subjectRule.dwShare,
		book.subjectRule.noExam,
		book.subjectRule.reportBase,
		book.subjectRule.roundMode,
		book.subjectRule.roundTo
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
				hint: "De rest is het examen. 40 betekent 40/60. Dit geldt voor elke klas van dit vak, tenzij een klas een eigen regel heeft."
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
			book.ruleScope === "klas" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted sm:col-span-2",
				children: "Deze klas volgt een eigen rekenregel. Die wijzig je bij Administratie, onder Puntenboeken. Opslaan hier past alleen de standaard van het vak aan."
			}) : null,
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
