import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as OutlookSignIn, t as Button } from "./input-CHcOzwuj.mjs";
import { n as SignInGate, t as PlatformShell, y as useCurrentUserState } from "./shell-EiclPCMm.mjs";
import { a as listReportPhrases, d as saveReportPhrase, f as saveSubjectComment, i as getReportPrint, l as saveCouncilComment, n as deleteReportPhrase, r as getReportHome, s as saveClassComment, t as ReportSheet } from "./sheet-CmLLbKRY.mjs";
import { i as Route } from "./router-Ce_puf0X.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rapporten-UgKR90Ff.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function ReportsPage({ period, classes, print }) {
	const { isPending } = useCurrentUserState();
	if (print) return isPending ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintDesk, {
			period,
			classes
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desk, { period })
	}) });
}
function SignedOut() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-4 px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
				children: "Rapporten"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan om een rapport te zien of commentaar te schrijven."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/rapporten" })
		]
	});
}
function Desk({ period }) {
	const [home, setHome] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [studentId, setStudentId] = (0, import_react.useState)("");
	function load(next) {
		getReportHome({ data: {
			periodId: next?.periodId ?? home?.periodId ?? period,
			classId: next?.classId ?? home?.classId ?? ""
		} }).then((data) => {
			setHome(data);
			setStudentId((current) => data.students.some((item) => item.id === current) ? current : data.students[0]?.id ?? "");
		}).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load({ periodId: period });
	}, []);
	if (!home) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-5xl px-4 py-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" })
	});
	const student = home.students.find((item) => item.id === studentId) ?? home.students[0] ?? null;
	const tutors = home.classes.find((item) => item.id === home.classId)?.tutorNames ?? "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Rapporten"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: home.role === "student" || home.role === "parent" ? "Mijn rapport" : "Commentaar en voorbeeld"
				})] }), home.role === "admin" || home.role === "teacher" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/rapporten",
					search: {
						period: home.periodId,
						classes: home.classId,
						afdruk: "1"
					},
					className: "inline-flex h-10 items-center rounded-xl border border-line bg-surface px-3 text-sm font-semibold",
					children: "Deze klas afdrukken"
				}) : null]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			home.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-4 text-sm text-muted",
				children: "Dit rapport is nog niet gepubliceerd."
			}) : null,
			home.role !== "student" && home.role !== "parent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: home.periodId,
					onChange: (event) => load({ periodId: event.target.value }),
					className: "h-10 rounded-xl border border-line bg-surface px-2 text-sm",
					children: home.periods.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.id,
						children: item.name
					}, item.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: home.classId,
					onChange: (event) => load({ classId: event.target.value }),
					className: "h-10 rounded-xl border border-line bg-surface px-2 text-sm",
					children: home.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.id,
						children: item.name
					}, item.id))
				})]
			}) : null,
			home.role === "admin" || home.role === "teacher" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Overview, {
				home,
				student,
				onStudent: setStudentId,
				onSaved: () => load(),
				onError: setError
			}) : null,
			student ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [home.students.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mb-2 flex max-w-xs flex-col gap-1 text-sm font-medium",
				children: ["Voorbeeld", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: student.id,
					onChange: (event) => setStudentId(event.target.value),
					className: "h-10 rounded-xl border border-line bg-surface px-2 font-normal",
					children: home.students.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.id,
						children: item.name
					}, item.id))
				})]
			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSheet, {
				layout: home.layout,
				student,
				subjects: home.subjects,
				tutors
			})] }) : !home.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Voor deze keuze staat er nog geen rapport."
			}) : null
		]
	});
}
function Overview({ home, student, onStudent, onSaved, onError }) {
	const mine = home.subjects.filter((item) => item.canEdit);
	const [phrases, setPhrases] = (0, import_react.useState)([]);
	const [share, setShare] = (0, import_react.useState)(false);
	function loadPhrases() {
		listReportPhrases().then(setPhrases).catch(() => setPhrases([]));
	}
	(0, import_react.useEffect)(() => {
		loadPhrases();
	}, []);
	function remember(body) {
		saveReportPhrase({ data: {
			body,
			shared: share && home.role === "admin"
		} }).then(loadPhrases).catch(onError);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Punten per leerling"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: ["Alle vakken van deze klas staan naast elkaar. Bij je eigen vak schrijf je feedback. Een standaardzin vul je in en pas je daarna nog aan. ", home.canCouncil ? "Als titularis schrijf je onderaan ook de algemene feedback." : "De algemene feedback is voor de titularis."]
			}),
			home.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-2 flex items-center gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: share,
					onChange: (event) => setShare(event.target.checked)
				}), "Nieuwe standaardzinnen gelden voor alle leerkrachten"]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 max-h-[24rem] overflow-auto rounded-xl border border-line",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[36rem] border-collapse text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "sticky top-0 z-10 bg-ihh-blue text-on-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "sticky left-0 z-20 bg-ihh-blue px-3 py-2 text-left font-semibold",
							children: "Leerling"
						}), home.subjects.map((subject) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							className: "px-2 py-2 text-left font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block max-w-28 truncate",
								children: subject.name
							}), subject.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs font-normal text-on-primary/80",
								children: "jouw vak"
							}) : null]
						}, subject.id))] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: home.students.map((item, row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: item.id === student?.id ? "bg-ihh-blue-soft" : row % 2 ? "bg-page" : "bg-surface",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "sticky left-0 z-10 bg-inherit px-3 py-1.5 text-left font-medium",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-left",
								onClick: () => onStudent(item.id),
								children: item.name
							})
						}), home.subjects.map((subject) => {
							const score = item.scores.find((entry) => entry.subjectId === subject.id);
							const low = score?.value !== null && score?.value !== void 0 && score.value < home.layout.failBelow;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-1.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onStudent(item.id),
									className: low ? "font-semibold text-danger" : "font-medium",
									children: score?.value === null || score?.value === void 0 ? "—" : score.value
								})
							}, subject.id);
						})]
					}, item.id)) })]
				})
			}),
			mine.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-col gap-2",
				children: mine.map((subject) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassFill, {
					periodId: home.periodId,
					classId: home.classId,
					subjectId: subject.id,
					subjectName: subject.name,
					onDone: onSaved,
					onError
				}, subject.id))
			}) : null,
			student ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: student.name
					}),
					mine.length === 0 && !home.canCouncil ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Je geeft in deze klas geen vak. De punten hierboven kun je wel bekijken."
					}) : null,
					mine.map((subject) => {
						const score = student.scores.find((entry) => entry.subjectId === subject.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-line p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-semibold",
								children: [
									subject.name,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-normal text-muted",
										children: score?.value === null || score?.value === void 0 ? "nog geen punten" : `${score.value}${home.layout.asPercent ? " %" : "/20"}`
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommentRow, {
								label: "Feedback voor dit vak",
								value: score?.comment ?? "",
								phrases,
								onRemember: remember,
								onForget: (id) => deleteReportPhrase({ data: id }).then(loadPhrases).catch(onError),
								onSave: (body) => saveSubjectComment({ data: {
									periodId: home.periodId,
									classId: home.classId,
									subjectId: subject.id,
									studentId: student.id,
									body
								} })
							})]
						}, subject.id);
					}),
					home.canCouncil ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl bg-ihh-orange-soft p-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommentRow, {
							label: "Algemene feedback, als titularis",
							value: student.council,
							phrases,
							onRemember: remember,
							onForget: (id) => deleteReportPhrase({ data: id }).then(loadPhrases).catch(onError),
							onSave: (body) => saveCouncilComment({ data: {
								periodId: home.periodId,
								classId: home.classId,
								studentId: student.id,
								body
							} })
						})
					}) : null
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Deze klas heeft nog geen leerlingen."
			})
		]
	});
}
function ClassFill({ periodId, classId, subjectId, subjectName, onDone, onError }) {
	const [body, setBody] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2 rounded-xl bg-page p-3 sm:flex-row sm:items-end",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "flex flex-1 flex-col gap-1 text-sm font-medium",
			children: [
				"Zelfde feedback voor ",
				subjectName,
				", hele klas",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: body,
					onChange: (event) => setBody(event.target.value),
					className: "min-h-16 rounded-xl border border-line bg-surface px-3 py-2 font-normal"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "outline",
			onClick: () => saveClassComment({ data: {
				periodId,
				classId,
				subjectId,
				body
			} }).then(onDone).catch((caught) => onError(errorText(caught))),
			children: "Voor iedereen zetten"
		})]
	});
}
function CommentRow({ label, value, onSave, phrases, onRemember, onForget }) {
	const [text, setText] = (0, import_react.useState)(value);
	(0, import_react.useEffect)(() => setText(value), [value]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-1 text-sm font-medium",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			value: text,
			onChange: (event) => setText(event.target.value),
			onBlur: () => {
				if (text !== value) onSave(text);
			},
			className: "min-h-16 rounded-xl border border-line bg-page px-3 py-2 font-normal"
		})]
	}), phrases ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2 flex flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				value: "",
				onChange: (event) => {
					const next = event.target.value;
					if (!next) return;
					setText(next);
					if (next !== value) onSave(next);
				},
				className: "h-9 max-w-full rounded-xl border border-line bg-surface px-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "",
					children: "Standaardzin kiezen"
				}), phrases.map((phrase) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
					value: phrase.body,
					children: [phrase.shared ? "School · " : "", phrase.body]
				}, phrase.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-sm font-medium text-ihh-blue",
				onClick: () => onRemember?.(text),
				children: "Deze zin bewaren"
			}),
			phrases.some((phrase) => phrase.mine && phrase.body === text) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-sm text-ihh-orange",
				onClick: () => {
					const own = phrases.find((phrase) => phrase.mine && phrase.body === text);
					if (own) onForget?.(own.id);
				},
				children: "Deze zin schrappen"
			}) : null
		]
	}) : null] });
}
function PrintDesk({ period, classes }) {
	const [pack, setPack] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getReportPrint({ data: {
			periodId: period,
			classIds: classes
		} }).then(setPack).catch((caught) => setError(errorText(caught)));
	}, [period, classes]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-page px-3 py-4 print:bg-white print:p-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "no-print mx-auto mb-4 flex max-w-[820px] items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/rapporten",
					search: {
						period,
						classes,
						afdruk: ""
					},
					className: "text-sm font-medium text-ihh-blue",
					children: "Terug"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-10 rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
					onClick: () => window.print(),
					children: "Afdrukken of opslaan als PDF"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			!pack ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto h-64 max-w-[820px] animate-pulse rounded-2xl bg-chip" }) : pack.sheets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mx-auto max-w-[820px] text-sm text-muted",
				children: "Geen rapporten voor deze keuze. Maak ze eerst aan, of het rapport is nog niet gepubliceerd."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-8 print:gap-0",
				children: pack.sheets.map((sheet) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSheet, {
					layout: pack.layout,
					student: sheet.student,
					subjects: sheet.subjects,
					tutors: sheet.tutors
				}, sheet.student.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `@media print { .no-print { display: none !important; } .sheet { break-after: page; box-shadow: none; } }` })
		]
	});
}
var SplitComponent = function RapportenRoute() {
	const search = Route.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportsPage, {
		period: search.period,
		classes: search.classes,
		print: search.afdruk === "1"
	});
};
//#endregion
export { SplitComponent as component };
