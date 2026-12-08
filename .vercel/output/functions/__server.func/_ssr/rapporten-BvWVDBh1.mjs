import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { S as Printer, at as FileText } from "../_libs/lucide-react.mjs";
import { t as Button } from "./input-BRNOis38.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as OutlookSignIn, t as HeadingMark } from "./outlook-sign-in-CQ8kfMwK.mjs";
import { F as useCurrentUserState, b as rememberedChild, i as PlatformShell, o as SignInGate } from "./shell-CzPkhMOJ.mjs";
import { a as getDeliberation, c as listReportPhrases, f as saveCouncilComment, g as saveSubjectComment, h as saveReportPhrase, i as deleteReportPhrase, n as ReportSheet, o as getReportHome, p as saveDeliberation, r as classTotal, s as getReportPrint, t as ReportRelease, u as saveClassComment } from "./sheet-CmA5oPqf.mjs";
import { t as HelpNote } from "./help-note-B1i3o52t.mjs";
import { h as Route } from "./router-DY2J-1D2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rapporten-BvWVDBh1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function errorText$1(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
var attestLabel = {
	"": "Nog niet",
	A: "A-attest",
	B: "B-attest",
	C: "C-attest"
};
function Deliberation({ classId, periodId }) {
	const [sheet, setSheet] = (0, import_react.useState)(null);
	const [rows, setRows] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [openId, setOpenId] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!classId || !periodId) return;
		getDeliberation({ data: {
			classId,
			periodId
		} }).then((next) => {
			setSheet(next);
			setRows(next.rows);
			setOpenId(next.rows.length === 1 ? next.rows[0].studentId : "");
		}).catch((caught) => setError(errorText$1(caught)));
	}, [classId, periodId]);
	if (!sheet?.visible) return null;
	const single = rows.length === 1 && !sheet.canEdit;
	function patch(studentId, next) {
		setRows((current) => current.map((row) => row.studentId === studentId ? {
			...row,
			...next
		} : row));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Deliberatie en attesten"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-muted",
					children: [
						sheet.className,
						" · ",
						sheet.periodName,
						". Onder ",
						sheet.failBelow,
						" is een tekort. Het voorstel is automatisch. De klassenraad beslist A, B of C, een clausulering, een waarschuwing of een vakantietaak."
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-sm font-medium text-ihh-blue",
					onClick: () => window.print(),
					children: "Fiche afdrukken"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			single ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnResult, { row: rows[0] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 overflow-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[42rem] border-collapse text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-line text-left text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2 font-medium",
								children: "Leerling"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2 font-medium",
								children: "Gemiddelde"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2 font-medium",
								children: "Tekorten"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2 font-medium",
								children: "Voorstel"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2 font-medium",
								children: "Attest"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 font-medium",
								children: "Klassenraad"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-line align-top",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2 font-medium",
								children: row.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: row.average ?? "–"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: row.fails
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: row.suggestion
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: sheet.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: row.attest,
									onChange: (event) => patch(row.studentId, { attest: event.target.value }),
									className: "h-9 rounded-lg border border-line bg-surface px-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Nog niet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "A",
											children: "A"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "B",
											children: "B"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "C",
											children: "C"
										})
									]
								}) : attestLabel[row.attest]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-ihh-blue",
									onClick: () => setOpenId(openId === row.studentId ? "" : row.studentId),
									children: openId === row.studentId ? "Sluiten" : "Fiche"
								})
							})
						]
					}, row.studentId)) })]
				})
			}),
			rows.filter((row) => single || row.studentId === openId).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "mt-3 rounded-xl bg-page p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: row.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 grid gap-1 sm:grid-cols-2",
						children: row.marks.map((mark) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: mark.fail ? "text-sm text-danger" : "text-sm",
							children: [
								mark.name,
								": ",
								mark.value ?? "–"
							]
						}, mark.name))
					}),
					sheet.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Clausulering (bij een B-attest)",
								value: row.clause,
								onChange: (clause) => patch(row.studentId, { clause })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Waarschuwing",
								value: row.warning,
								onChange: (warning) => patch(row.studentId, { warning })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Vakantietaak",
								value: row.holidayTask,
								onChange: (holidayTask) => patch(row.studentId, { holidayTask })
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-col gap-1 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Attest: ", attestLabel[row.attest]] }),
							row.clause ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Clausulering: ", row.clause] }) : null,
							row.warning ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Waarschuwing: ", row.warning] }) : null,
							row.holidayTask ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Vakantietaak: ", row.holidayTask] }) : null
						]
					})
				]
			}, `${row.studentId}-fiche`)),
			sheet.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					loading: busy,
					onClick: () => {
						setBusy(true);
						setError(null);
						saveDeliberation({ data: {
							periodId: sheet.periodId,
							classId: sheet.classId,
							rows
						} }).catch((caught) => setError(errorText$1(caught))).finally(() => setBusy(false));
					},
					children: busy ? "Bezig met controleren…" : "Beslissing bewaren"
				})
			}) : null
		]
	});
}
function OwnResult({ row }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-lg font-semibold",
				children: attestLabel[row.attest]
			}),
			row.clause ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1",
				children: ["Clausulering: ", row.clause]
			}) : null,
			row.warning ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1",
				children: ["Waarschuwing: ", row.warning]
			}) : null,
			row.holidayTask ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1",
				children: ["Vakantietaak: ", row.holidayTask]
			}) : null,
			!row.attest && !row.clause && !row.warning && !row.holidayTask ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted",
				children: "De klassenraad heeft nog niets genoteerd."
			}) : null
		]
	});
}
function Field({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-1 text-sm font-medium",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			value,
			onChange: (event) => onChange(event.target.value),
			className: "h-10 rounded-xl border border-line bg-surface px-3 font-normal"
		})]
	});
}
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: FileText,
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
			classId: next?.classId ?? home?.classId ?? "",
			childId: next?.childId ?? rememberedChild()
		} }).then((data) => {
			setHome(data);
			setStudentId((current) => data.students.some((item) => item.id === current) ? current : data.students[0]?.id ?? "");
		}).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load({ periodId: period });
	}, []);
	function patchReport(studentId, subjectId, body) {
		setHome((current) => {
			if (!current) return current;
			return {
				...current,
				students: current.students.map((item) => {
					if (item.id !== studentId) return item;
					if (!subjectId) return {
						...item,
						council: body
					};
					const scores = item.scores.some((score) => score.subjectId === subjectId) ? item.scores.map((score) => score.subjectId === subjectId ? {
						...score,
						comment: body
					} : score) : [...item.scores, {
						subjectId,
						value: null,
						comment: body
					}];
					return {
						...item,
						scores
					};
				})
			};
		});
	}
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
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
					icon: FileText,
					children: home.role === "student" || home.role === "parent" ? "Mijn rapport" : "Commentaar en voorbeeld"
				})] }), home.role === "admin" || home.role === "teacher" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/rapporten",
					search: {
						period: home.periodId,
						classes: home.classId,
						afdruk: "1"
					},
					className: "inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {
						className: "size-4",
						"aria-hidden": true
					}), "Deze klas afdrukken"]
				}) : null]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			home.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportRelease, {}) : null,
			home.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-4 text-sm text-muted",
				children: "Er is nog geen rapport vrijgegeven. Je ziet het hier zodra de school het publiceert."
			}) : null,
			home.role === "student" || home.role === "parent" ? home.periods.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				value: home.periodId,
				onChange: (event) => load({ periodId: event.target.value }),
				className: "h-10 w-fit rounded-xl border border-line bg-surface px-2 text-sm",
				children: home.periods.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
					value: item.id,
					children: [item.name, item.year_label ? ` · ${item.year_label}` : ""]
				}, item.id))
			}) : null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: home.periodId,
					onChange: (event) => load({ periodId: event.target.value }),
					className: "h-10 rounded-xl border border-line bg-surface px-2 text-sm",
					children: home.periods.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: item.id,
						children: [
							item.name,
							item.year_label ? ` · ${item.year_label}` : "",
							item.published ? "" : " · nog niet vrij"
						]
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
			}),
			home.role === "admin" || home.role === "teacher" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Overview, {
				home,
				student,
				tutors,
				onStudent: setStudentId,
				onPatched: patchReport,
				onReload: () => load(),
				onError: setError
			}) : null,
			!home.locked && home.classId && home.periodId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Deliberation, {
				classId: home.classId,
				periodId: home.periodId
			}) : null,
			home.role !== "admin" && home.role !== "teacher" && student ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSheet, {
				layout: home.layout,
				student,
				subjects: home.subjects,
				tutors
			}) }) : home.role !== "admin" && home.role !== "teacher" && !home.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Voor deze keuze staat er nog geen rapport."
			}) : null
		]
	});
}
function Overview({ home, student, tutors, onStudent, onPatched, onReload, onError }) {
	const mine = home.subjects.filter((item) => item.canEdit);
	const [phrases, setPhrases] = (0, import_react.useState)([]);
	const [share, setShare] = (0, import_react.useState)(false);
	const [open, setOpen] = (0, import_react.useState)(false);
	const scroller = (0, import_react.useRef)(null);
	function loadPhrases() {
		listReportPhrases().then(setPhrases).catch(() => setPhrases([]));
	}
	(0, import_react.useEffect)(() => {
		loadPhrases();
	}, []);
	(0, import_react.useEffect)(() => {
		scroller.current?.scrollTo(0, 0);
	}, [student?.id]);
	function remember(body) {
		saveReportPhrase({ data: {
			body,
			shared: share && home.role === "admin"
		} }).then(loadPhrases).catch(onError);
	}
	function openStudent(id) {
		onStudent(id);
		setOpen(true);
	}
	const index = student ? home.students.findIndex((item) => item.id === student.id) : -1;
	const previous = index > 0 ? home.students[index - 1] : null;
	const next = index >= 0 && index < home.students.length - 1 ? home.students[index + 1] : null;
	const total = student ? classTotal(student, home.subjects, home.layout) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Punten per leerling"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelpNote, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Klik een leerling. Bovenaan zie je meteen alle punten. Feedback bewaart zichzelf wanneer je het vak verlaat, en het voorbeeld eronder past zich meteen aan. Vorige en volgende blijven bovenaan staan." }) })]
			}),
			home.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-2 flex items-center gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: share,
					onChange: (event) => setShare(event.target.checked)
				}), "Nieuwe standaardzinnen gelden voor alle leerkrachten"]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-2 lg:hidden",
				children: home.students.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => openStudent(item.id),
					className: "flex min-h-12 w-full items-center justify-between rounded-xl border border-line bg-page px-3 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: item.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-medium text-ihh-blue",
						children: "Openen"
					})]
				}) }, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 hidden max-h-[70vh] overflow-auto rounded-xl border border-line lg:block",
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
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: home.students.map((item, row) => {
						const rowBg = open && item.id === student?.id ? "bg-ihh-blue-soft" : row % 2 ? "bg-page" : "bg-surface";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: rowBg,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: `sticky left-0 z-10 px-3 py-1.5 text-left font-medium ${rowBg}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-left",
									onClick: () => openStudent(item.id),
									children: item.name
								})
							}), home.subjects.map((subject) => {
								const score = item.scores.find((entry) => entry.subjectId === subject.id);
								const low = score?.value !== null && score?.value !== void 0 && score.value < home.layout.failBelow;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-2 py-1.5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => openStudent(item.id),
										className: low ? "font-semibold text-danger" : "font-medium",
										children: score?.value === null || score?.value === void 0 ? "—" : score.value
									})
								}, subject.id);
							})]
						}, item.id);
					}) })]
				})
			}),
			mine.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "mt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "cursor-pointer text-sm font-semibold text-ihh-blue",
					children: "Zelfde feedback voor de hele klas"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 flex flex-col gap-2",
					children: mine.map((subject) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassFill, {
						periodId: home.periodId,
						classId: home.classId,
						subjectId: subject.id,
						subjectName: subject.name,
						onDone: onReload,
						onError
					}, subject.id))
				})]
			}) : null,
			home.students.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Deze klas heeft nog geen leerlingen."
			}) : null,
			open && student ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-40 flex items-end justify-center bg-ink/30 sm:items-stretch sm:justify-end",
				role: "presentation",
				onClick: () => setOpen(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					ref: scroller,
					role: "dialog",
					"aria-label": `Rapport van ${student.name}`,
					className: "flex max-h-[92dvh] w-full max-w-xl flex-col gap-3 overflow-y-auto rounded-t-3xl bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-card sm:h-full sm:max-h-none sm:rounded-none",
					onClick: (event) => event.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sticky top-0 z-10 -mx-4 flex flex-col gap-2 border-b border-line bg-surface px-4 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-lg font-semibold",
									children: student.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted",
									children: [
										index + 1,
										" van ",
										home.students.length,
										total === null ? "" : ` · totaal ${total}${home.layout.asPercent ? " %" : ""}`
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-sm font-semibold text-ihh-blue",
									onClick: () => setOpen(false),
									children: "Sluiten"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									disabled: !previous,
									onClick: () => previous && openStudent(previous.id),
									children: "Vorige leerling"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									disabled: !next,
									onClick: () => next && openStudent(next.id),
									children: "Volgende leerling"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "grid grid-cols-2 gap-1",
							children: home.subjects.map((subject) => {
								const score = student.scores.find((entry) => entry.subjectId === subject.id);
								const low = score?.value !== null && score?.value !== void 0 && score.value < home.layout.failBelow;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-baseline justify-between gap-2 rounded-lg bg-page px-2 py-1.5 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: subject.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: low ? "font-semibold text-danger" : "font-semibold",
										children: score?.value === null || score?.value === void 0 ? "—" : score.value
									})]
								}, subject.id);
							})
						}),
						mine.length === 0 && !home.canCouncil ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Je geeft in deze klas geen vak. De punten kun je wel bekijken."
						}) : null,
						mine.map((subject) => {
							const score = student.scores.find((entry) => entry.subjectId === subject.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-line p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold",
									children: subject.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommentRow, {
									label: "Feedback voor dit vak",
									value: score?.comment ?? "",
									phrases,
									onRemember: remember,
									onForget: (id) => deleteReportPhrase({ data: id }).then(loadPhrases).catch(onError),
									onSave: (body) => {
										onPatched(student.id, subject.id, body);
										return saveSubjectComment({ data: {
											periodId: home.periodId,
											classId: home.classId,
											subjectId: subject.id,
											studentId: student.id,
											body
										} }).catch((caught) => onError(errorText(caught)));
									}
								})]
							}, `${student.id}-${subject.id}`);
						}),
						home.canCouncil ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-xl bg-ihh-orange-soft p-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommentRow, {
								label: "Algemene feedback, als titularis",
								value: student.council,
								phrases,
								onRemember: remember,
								onForget: (id) => deleteReportPhrase({ data: id }).then(loadPhrases).catch(onError),
								onSave: (body) => {
									onPatched(student.id, "", body);
									return saveCouncilComment({ data: {
										periodId: home.periodId,
										classId: home.classId,
										studentId: student.id,
										body
									} }).catch((caught) => onError(errorText(caught)));
								}
							})
						}, `${student.id}-council`) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSheet, {
							layout: home.layout,
							student,
							subjects: home.subjects,
							tutors
						})
					]
				})
			}) : null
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
