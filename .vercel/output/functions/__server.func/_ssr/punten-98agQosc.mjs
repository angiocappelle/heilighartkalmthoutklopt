import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as Input, t as Button } from "./input-CLiG3-95.mjs";
import { O as useCurrentUserState, n as SignInGate, t as PlatformShell } from "./shell-Dy6P3PvH.mjs";
import { t as OutlookSignIn } from "./outlook-sign-in-DzZHhDKL.mjs";
import { a as saveConduct, c as setScoreBlackout, i as saveAssessment, l as setScoreRelease, n as getScoreBook, o as savePeriod, r as publishPeriod, s as saveScores, t as deleteAssessment, u as weighted } from "./api-BrI_BBpW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/punten-98agQosc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var kindLabel = {
	permanent: "Permanent",
	task: "Taak",
	test: "Toets",
	exam: "Examen"
};
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function parseScore(raw) {
	const clean = raw.trim().replace(",", ".");
	if (!clean) return null;
	const value = Number(clean);
	if (!Number.isFinite(value)) return null;
	return Math.round(value * 10) / 10;
}
function cellKey(assessmentId, studentId) {
	return `${assessmentId}|${studentId}`;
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
function ScoresPage() {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Book, {})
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
function Book() {
	const [book, setBook] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [periodId, setPeriodId] = (0, import_react.useState)("");
	const [courseKey, setCourseKey] = (0, import_react.useState)("");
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
		load().catch((caught) => setError(errorText(caught)));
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
						children: [period.name, period.published ? " · rapport" : ""]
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
				blackout: book.hideScores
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
function PeriodForm({ compact, published, periodId, blackout, onDone }) {
	const [name, setName] = (0, import_react.useState)("");
	const [startsOn, setStartsOn] = (0, import_react.useState)("");
	const [endsOn, setEndsOn] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					savePeriod({ data: {
						name,
						startsOn,
						endsOn
					} }).then(() => {
						setName("");
						onDone();
					}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Naam",
						value: name,
						onChange: (event) => setName(event.target.value),
						placeholder: "Trimester 1",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Van",
						type: "date",
						value: startsOn,
						onChange: (event) => setStartsOn(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Tot",
						type: "date",
						value: endsOn,
						onChange: (event) => setEndsOn(event.target.value),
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
				onChange: (event) => onChild(event.target.value),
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
					const tone = markTone(subject.average, 20);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-line bg-surface p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: subject.subject
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: `rounded-2xl px-3 py-2 text-lg leading-none ${toneClass(tone)}`,
								children: [subject.average === null ? "—" : subject.average, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-medium",
									children: "/20"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 flex flex-col gap-1.5",
							children: subject.items.map((item) => {
								const itemTone = markTone(item.score, item.maxScore);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block truncate",
											children: item.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted",
											children: [
												kindLabel[item.kind],
												" · weging ",
												item.weight,
												item.hidden ? " · nog niet zichtbaar" : ""
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `shrink-0 rounded-full px-2 py-1 text-xs ${toneClass(itemTone)}`,
										children: item.hidden ? "verborgen" : item.score === null ? "—" : `${item.score}/${item.maxScore}`
									})]
								}, item.id);
							})
						})]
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
	const [kind, setKind] = (0, import_react.useState)("test");
	const [maxScore, setMaxScore] = (0, import_react.useState)("20");
	const [weight, setWeight] = (0, import_react.useState)("1");
	const [date, setDate] = (0, import_react.useState)("");
	const [visibleOn, setVisibleOn] = (0, import_react.useState)("");
	const [adding, setAdding] = (0, import_react.useState)(false);
	const [conductOpen, setConductOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const next = {};
		const notes = {};
		for (const cell of book.cells) {
			const key = cellKey(cell.assessmentId, cell.studentId);
			next[key] = cell.score === null ? "" : String(cell.score).replace(".", ",");
			notes[key] = cell.comment;
		}
		setDraft(next);
		setComments(notes);
	}, [book]);
	const stats = (0, import_react.useMemo)(() => book.columns.map((column) => {
		const scores = book.students.map((student) => parseScore(draft[cellKey(column.id, student.id)] ?? "")).filter((score) => score !== null);
		const average = scores.length ? Math.round(scores.reduce((sum, score) => sum + score / column.maxScore * 20, 0) / scores.length * 10) / 10 : null;
		const spread = [
			0,
			0,
			0,
			0,
			0
		];
		for (const score of scores) {
			const on20 = column.maxScore > 0 ? score / column.maxScore * 20 : 0;
			spread[Math.min(4, Math.floor(on20 / 4))] += 1;
		}
		return {
			average,
			lowest: scores.length ? Math.min(...scores) : null,
			highest: scores.length ? Math.max(...scores) : null,
			spread
		};
	}), [book, draft]);
	function saveCell(assessmentId, studentId) {
		const key = cellKey(assessmentId, studentId);
		const column = book.columns.find((item) => item.id === assessmentId);
		const score = parseScore(draft[key] ?? "");
		if (score !== null && column && (score < 0 || score > column.maxScore)) {
			setError(`Een cijfer moet tussen 0 en ${column.maxScore} liggen.`);
			return;
		}
		saveScores({ data: {
			assessmentId,
			marks: [{
				studentId,
				score,
				comment: comments[key] ?? ""
			}]
		} }).catch((caught) => setError(errorText(caught)));
	}
	const passed = book.students.filter((student) => {
		const average = weighted(book.columns.map((column) => ({
			score: parseScore(draft[cellKey(column.id, student.id)] ?? ""),
			max: column.maxScore,
			weight: column.weight
		})));
		return average !== null && average >= 10;
	}).length;
	const failed = book.students.filter((student) => {
		const average = weighted(book.columns.map((column) => ({
			score: parseScore(draft[cellKey(column.id, student.id)] ?? ""),
			max: column.maxScore,
			weight: column.weight
		})));
		return average !== null && average < 10;
	}).length;
	const focusedStudent = book.students.find((student) => student.id === focus?.studentId);
	const focusedColumn = book.columns.find((column) => column.id === focus?.assessmentId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: courseKey,
					onChange: (event) => onCourse(event.target.value),
					className: "h-10 rounded-xl border border-line bg-surface px-3 text-sm",
					children: book.courses.map((course) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: `${course.classId}|${course.subjectId}`,
						children: [
							course.className,
							" · ",
							course.subjectName
						]
					}, `${course.classId}|${course.subjectId}`))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Groen is minstens de helft. Rood ligt eronder."
				})]
			}),
			passed + failed > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-ok-soft px-3 py-1 text-sm font-semibold text-ok",
						children: [passed, " op koers"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-danger-soft px-3 py-1 text-sm font-semibold text-danger",
						children: [failed, " onder 10"]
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
			book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-sm font-semibold text-ihh-blue",
				onClick: () => setAdding((open) => !open),
				children: adding ? "Toets sluiten" : "Nieuwe toets"
			}), adding ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-2 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-6",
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
						children: ["Type", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: kind,
							onChange: (event) => setKind(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
							children: Object.keys(kindLabel).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item,
								children: kindLabel[item]
							}, item))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Maximum",
						value: maxScore,
						onChange: (event) => setMaxScore(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Weging",
						value: weight,
						onChange: (event) => setWeight(event.target.value)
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
						hint: "Leeg = meteen. Later = leerlingen zien het cijfer pas dan."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Toets"
						})
					})
				]
			}) : null] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-h-[70vh] overflow-auto rounded-2xl border border-line bg-surface",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[40rem] border-collapse text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "sticky top-0 z-20 bg-ihh-blue text-on-primary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "sticky left-0 z-30 bg-ihh-blue px-3 py-2 text-left font-semibold",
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
												kindLabel[column.kind],
												" · /",
												column.maxScore,
												" · ×",
												column.weight
											]
										}),
										book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											"aria-label": `Zichtbaar vanaf ${column.title}`,
											defaultValue: column.visibleOn,
											className: "mt-1 h-7 rounded bg-white/95 px-1 text-xs text-ink",
											onChange: (event) => setScoreRelease({ data: {
												id: column.id,
												visibleOn: event.target.value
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
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2 text-left font-semibold",
									children: "/20"
								})
							] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: book.students.map((student, row) => {
							const average = weighted(book.columns.map((column) => ({
								score: parseScore(draft[cellKey(column.id, student.id)] ?? ""),
								max: column.maxScore,
								weight: column.weight
							})));
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t border-line",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "sticky left-0 z-10 bg-surface px-3 py-1.5 text-left font-medium",
										children: student.name
									}),
									book.columns.map((column, col) => {
										const key = cellKey(column.id, student.id);
										const itemTone = markTone(parseScore(draft[key] ?? ""), column.maxScore);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-1 py-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: draft[key] ?? "",
												disabled: !book.canEdit,
												inputMode: "decimal",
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
												onKeyDown: (event) => {
													if (event.key !== "Enter") return;
													event.preventDefault();
													document.querySelector(`[data-col="${col}"][data-row="${row + 1}"]`)?.focus();
												},
												className: `h-9 w-full rounded-lg border border-transparent px-2 text-center ${toneClass(itemTone)}`
											})
										}, column.id);
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `inline-flex min-w-12 justify-center rounded-full px-2 py-1 ${toneClass(markTone(average, 20))}`,
											children: average === null ? "—" : average
										})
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
											className: stat.average !== null && stat.average < 10 ? "font-semibold text-danger" : "font-semibold text-ok",
											children: ["gem. ", stat.average === null ? "—" : stat.average]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
											"min ",
											stat.lowest ?? "—",
											" · max ",
											stat.highest ?? "—"
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 flex h-6 items-end gap-0.5",
											children: stat.spread.map((count, bucket) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-2 rounded-sm bg-ihh-blue",
												style: { height: `${Math.max(2, count * 6)}px` }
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
			focus && focusedStudent && focusedColumn && book.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm",
				children: [
					"Opmerking voor ",
					focusedStudent.name,
					" · ",
					focusedColumn.title,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: comments[cellKey(focus.assessmentId, focus.studentId)] ?? "",
						onChange: (event) => setComments((current) => ({
							...current,
							[cellKey(focus.assessmentId, focus.studentId)]: event.target.value
						})),
						onBlur: () => saveCell(focus.assessmentId, focus.studentId),
						className: "h-10 rounded-xl border border-line px-3"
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
var SplitComponent = ScoresPage;
//#endregion
export { SplitComponent as component };
