import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BTLLP3WT.mjs";
import { t as Button } from "./input-Dol_2MCQ.mjs";
import { t as assertReportLogo } from "./safe-file-UZEZ05e-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sheet-MxKAsIk3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var fallbackLayout = {
	schoolYear: "2026 – 2027",
	title: "Voortgangsrapport: Dagelijks werk 1",
	footerLeft: "IHH, Kapellensteenweg 190, 2920 Kalmthout | hhartkalmthout.be",
	footerRight: "Vzw KOBA Noorderkempen | Nooittrust 4, 2390 Malle",
	failBelow: 50,
	showHours: true,
	asPercent: true,
	councilLabel: "Klassenraad commentaar:",
	tutorLabel: "Handtekening klassenleraar",
	parentLabel: "Handtekening ouders",
	preset: "classic",
	blocks: "header,vakken,totaal,afwezig,noot,klassenraad,handtekeningen,voet",
	logo: ""
};
function logoOf(value) {
	if (typeof value !== "string" || value === "") return "";
	return assertReportLogo(value);
}
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").replace(/\r/g, "").slice(0, max).trim();
}
var blockIds = [
	"header",
	"vakken",
	"totaal",
	"afwezig",
	"noot",
	"klassenraad",
	"handtekeningen",
	"voet"
];
function blocksOf(value) {
	const kept = (typeof value === "string" ? value.split(",").map((item) => item.trim()) : []).filter((item) => blockIds.includes(item));
	for (const id of ["vakken", "totaal"]) if (!kept.includes(id)) kept.push(id);
	if (!kept.includes("afwezig")) {
		const after = kept.indexOf("totaal");
		kept.splice(after === -1 ? kept.length : after + 1, 0, "afwezig");
	}
	return kept.join(",");
}
var getReportHome = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input?.periodId === "string" ? input.periodId : "",
	classId: typeof input?.classId === "string" ? input.classId : "",
	childId: typeof input?.childId === "string" ? input.childId : ""
})).handler(createSsrRpc("f95742cd24922235e8792e1c1e211d948b14603a6baf96a9c5bb71881006c2d1"));
var getReportPrint = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input?.periodId === "string" ? input.periodId : "",
	classIds: typeof input?.classIds === "string" ? input.classIds.split(",").map((id) => id.trim()).filter(Boolean).slice(0, 40) : []
})).handler(createSsrRpc("79fc62bf9ba2d22e99812425bffbbe7ba257c6d95e6fff32cf3b9f4557a727a2"));
var saveReportLayout = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	schoolYear: plain(input.schoolYear, 40) || fallbackLayout.schoolYear,
	title: plain(input.title, 120) || fallbackLayout.title,
	footerLeft: plain(input.footerLeft, 180),
	footerRight: plain(input.footerRight, 180),
	failBelow: Math.min(100, Math.max(0, Math.round(Number(input.failBelow) || 50))),
	showHours: Boolean(input.showHours),
	asPercent: Boolean(input.asPercent),
	councilLabel: plain(input.councilLabel, 80) || fallbackLayout.councilLabel,
	tutorLabel: plain(input.tutorLabel, 80) || fallbackLayout.tutorLabel,
	parentLabel: plain(input.parentLabel, 80) || fallbackLayout.parentLabel,
	preset: input.preset === "compact" ? "compact" : "classic",
	blocks: blocksOf(input.blocks),
	logo: logoOf(input.logo)
})).handler(createSsrRpc("5bb03477c4bd032180f73921ed71b26ed72250eb53b1cee9e047bbc803a29f17"));
var saveClassDesk = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: typeof input.classId === "string" ? input.classId : "",
	grade: plain(input.grade, 20),
	tutorA: typeof input.tutorA === "string" ? input.tutorA : "",
	tutorB: typeof input.tutorB === "string" ? input.tutorB : ""
})).handler(createSsrRpc("f00c790f35dc9196a08f9a70c37801c94b005ae29f700ec20c608064c1b9a6e8"));
var saveSubjectComment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	classId: typeof input.classId === "string" ? input.classId : "",
	subjectId: typeof input.subjectId === "string" ? input.subjectId : "",
	studentId: typeof input.studentId === "string" ? input.studentId : "",
	body: plain(input.body, 800)
})).handler(createSsrRpc("b070482e9ac59019226a94cae5b90e00a4738c505f38d88628e57d2a011db7b0"));
var saveClassComment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	classId: typeof input.classId === "string" ? input.classId : "",
	subjectId: typeof input.subjectId === "string" ? input.subjectId : "",
	body: plain(input.body, 800)
})).handler(createSsrRpc("7dfe5e59ad06098abc0cdc58aef180fac03d3e1b2548435822a3227982da8cda"));
var saveCouncilComment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	classId: typeof input.classId === "string" ? input.classId : "",
	studentId: typeof input.studentId === "string" ? input.studentId : "",
	body: plain(input.body, 1200)
})).handler(createSsrRpc("882a2859953c84a977a21c61b46ce64d819d4931cc3799a623695395e1d29f01"));
var prepareReports = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	classIds: Array.isArray(input.classIds) ? input.classIds.filter((id) => typeof id === "string").slice(0, 40) : []
})).handler(createSsrRpc("5b2240eaded7db8761c5665d24d168fda03c69d767cce932a544bdabe6d8cbe8"));
var listReportPhrases = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("bf25fd79e8ef44d8abbe022ec1603e40983cfceeb7677883d32ab8093381a7c2"));
var saveReportPhrase = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const body = plain(input.body, 400);
	if (body.length < 2) throw new Error("De zin is te kort.");
	return {
		body,
		shared: Boolean(input.shared)
	};
}).handler(createSsrRpc("192182b0fc14e61da2ff30da70ce922078bd1c4fda1c491463b8703d885e416a"));
var deleteReportPhrase = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Zin ontbreekt.");
	return id;
}).handler(createSsrRpc("e6573679cd37222488018e10a59b9912a9027ab5650434c7f50878bd0657b424"));
function attestOf(value) {
	return value === "A" || value === "B" || value === "C" ? value : "";
}
var getDeliberation = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input?.periodId === "string" ? input.periodId : "",
	classId: typeof input?.classId === "string" ? input.classId : ""
})).handler(createSsrRpc("2916572314944381032f4327bc5ce080ac4fb638b00aa22638c564f3e244c2a9"));
var saveDeliberation = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const rows = (Array.isArray(input.rows) ? input.rows : []).slice(0, 60).map((row) => ({
		studentId: plain(row.studentId, 80),
		attest: attestOf(row.attest),
		clause: plain(row.clause, 400),
		warning: plain(row.warning, 400),
		holidayTask: plain(row.holidayTask, 400)
	})).filter((row) => row.studentId);
	return {
		periodId: plain(input.periodId, 80),
		classId: plain(input.classId, 80),
		rows
	};
}).handler(createSsrRpc("5f52b518ad1d64f0a4b63093a5242b88054804bd08714a0ae7f968e7c06fdeda"));
var getReportRelease = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("a99a220cd8cbabd2712320af515eef4f9b73b1cd8f8ad2e21c0bfcccc03f1af5"));
var setReportVisible = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const periodId = typeof input.periodId === "string" ? input.periodId.trim() : "";
	if (!periodId) throw new Error("Periode ontbreekt.");
	return {
		periodId,
		published: Boolean(input.published)
	};
}).handler(createSsrRpc("fdf231c2d475cd5d9e51ba5dc36703a7d62efe822765258c3fbf593aae44ac1e"));
var setYearReports = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const label = typeof input.label === "string" ? input.label.trim() : "";
	if (!label) throw new Error("Schooljaar ontbreekt.");
	return {
		label,
		published: Boolean(input.published)
	};
}).handler(createSsrRpc("5825b20140f4b18a5b69f874a3b94e4400d1e928c9a18721ab27bd571350c4c9"));
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
var phaseLabel = {
	open: "Lopend jaar",
	archive: "Archief",
	next: "Volgend jaar",
	loose: "Zonder schooljaar"
};
function ReportRelease() {
	const [years, setYears] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)("");
	function load() {
		getReportRelease().then(setYears).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	function run(key, job) {
		setBusy(key);
		setError(null);
		job.then(load).catch((caught) => setError(errorText(caught))).finally(() => setBusy(""));
	}
	if (!years) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-2xl bg-chip" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Zichtbaar voor leerlingen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Een leerling of ouder ziet een rapport pas wanneer die periode vrijgegeven is. Elk schooljaar staat apart: een oud jaar intrekken verbergt het nieuwe niet. Losse punten op Punten blijven zichtbaar, tenzij je “tijdens examens geen punten tonen” aanzet."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-col gap-3",
				children: years.map((year) => {
					const visible = year.periods.filter((period) => period.published).length;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-page p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold tracking-wide text-ihh-blue uppercase",
								children: phaseLabel[year.phase]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold",
								children: year.label
							})] }), year.periods.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								loading: busy === year.label,
								onClick: () => run(year.label, setYearReports({ data: {
									label: year.label,
									published: visible < year.periods.length
								} })),
								children: visible === year.periods.length ? "Heel dit jaar verbergen" : "Heel dit jaar tonen"
							}) : null]
						}), year.periods.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "Nog geen rapportperiode in dit jaar. Die maak je bij Punten."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 flex flex-col gap-2",
							children: year.periods.map((period) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: period.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted",
									children: period.published ? "Leerlingen en ouders zien dit rapport." : "Nog niet vrijgegeven."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: period.published ? "secondary" : "outline",
									loading: busy === period.id,
									onClick: () => run(period.id, setReportVisible({ data: {
										periodId: period.id,
										published: !period.published
									} })),
									children: period.published ? "Intrekken" : "Vrijgeven"
								})]
							}, period.id))
						})]
					}, `${year.phase}-${year.label}`);
				})
			})
		]
	});
}
function isLow(value, layout) {
	if (value === null) return false;
	return (layout.asPercent ? value : value / 20 * 100) < layout.failBelow;
}
function classTotal(student, subjects, layout) {
	let total = 0;
	let weight = 0;
	for (const subject of subjects) {
		const score = student.scores.find((item) => item.subjectId === subject.id);
		if (!score || score.value === null) continue;
		const hours = subject.hours > 0 ? subject.hours : 1;
		total += score.value * hours;
		weight += hours;
	}
	if (weight === 0) return null;
	return layout.asPercent ? Math.round(total / weight) : Math.round(total / weight * 10) / 10;
}
function ReportSheet({ layout, student, subjects, tutors }) {
	const total = classTotal(student, subjects, layout);
	const compact = layout.preset === "compact";
	const blocks = (layout.blocks || "header,vakken,totaal,noot,klassenraad,handtekeningen,voet").split(",");
	const foot = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "mt-auto flex justify-between gap-4 pt-8 text-[11px] text-[#6f8f9e]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: layout.footerLeft }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-right",
			children: layout.footerRight
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		className: `sheet mx-auto flex w-full max-w-[820px] flex-col bg-white px-8 py-8 text-ink shadow-card print:shadow-none ${compact ? "" : "min-h-[1040px] print:min-h-0"}`,
		children: blocks.map((block) => {
			if (block === "header") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "grid grid-cols-[88px_1fr_180px] items-start gap-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: layout.logo || "/logo-ihh.png",
						alt: "",
						className: "h-14 w-auto object-contain"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "pt-3 text-center",
						children: ["Schooljaar: ", layout.schoolYear]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Naam: ", student.name] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Klas: ", student.className] })]
					})
				]
			}, block);
			if (block === "vakken") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-6 text-center text-base font-bold",
				children: layout.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "mt-4 w-full border-collapse text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
						className: "border border-ink px-2 py-1 text-left font-semibold",
						children: ["Vak", layout.showHours ? " (aantal uren)" : ""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "w-24 border border-ink px-2 py-1 text-left font-semibold",
						children: "Behaald"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "border border-ink px-2 py-1 text-left font-semibold",
						children: "Vakkencommentaar"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: subjects.map((subject) => {
					const score = student.scores.find((item) => item.subjectId === subject.id);
					const value = score?.value ?? null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: "border border-ink px-2 py-1 align-top",
							children: [subject.name, layout.showHours && subject.hours > 0 ? ` (${subject.hours})` : ""]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `border border-ink px-2 py-1 align-top ${isLow(value, layout) ? "bg-[#d9d9d9]" : ""}`,
							children: value === null ? "" : value
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "border border-ink px-2 py-1 align-top whitespace-pre-wrap",
							children: score?.comment ?? ""
						})
					] }, subject.id);
				}) })]
			})] }, block);
			if (block === "totaal") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
				className: "mt-3 w-64 border-collapse text-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					className: "border border-ink px-2 py-1 font-semibold",
					children: "Totaal"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					className: `w-16 border border-ink px-2 py-1 ${isLow(total, layout) ? "bg-[#d9d9d9]" : ""}`,
					children: total ?? ""
				})] }) })
			}, block);
			if (block === "afwezig") {
				const absences = student.absences ?? {
					unexcused: 0,
					excused: 0,
					late: 0
				};
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: "Afwezigheden"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
							className: "mt-1 w-full max-w-md border-collapse",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-ink px-2 py-1",
									children: "Ongewettigd"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "w-28 border border-ink px-2 py-1",
									children: [absences.unexcused, " lesuren"]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-ink px-2 py-1",
									children: "Gewettigd"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "border border-ink px-2 py-1",
									children: [absences.excused, " lesuren"]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-ink px-2 py-1",
									children: "Te laat"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "border border-ink px-2 py-1",
									children: absences.late
								})] })
							] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[11px] text-muted",
							children: "Lesuren in deze periode. Gewettigd is een afwezigheid met attest of code Z, B of R."
						})
					]
				}, block);
			}
			if (block === "noot") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-center text-[11px] text-muted",
				children: "Gedetailleerde punten staan bij Punten."
			}, block);
			if (block === "voet") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: foot }, block);
			if (block === "klassenraad") {
				if (!student.council.trim()) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: compact ? "mt-8" : "mt-16 break-before-page",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: layout.councilLabel
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 min-h-16 whitespace-pre-wrap text-sm",
						children: student.council
					})]
				}, block);
			}
			if (block === "handtekeningen") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 grid grid-cols-2 gap-8 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: layout.tutorLabel
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-10",
					children: tutors
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: layout.parentLabel
				}) })]
			}, block);
			return null;
		})
	});
}
//#endregion
export { getDeliberation as a, listReportPhrases as c, saveClassDesk as d, saveCouncilComment as f, saveSubjectComment as g, saveReportPhrase as h, deleteReportPhrase as i, prepareReports as l, saveReportLayout as m, ReportSheet as n, getReportHome as o, saveDeliberation as p, classTotal as r, getReportPrint as s, ReportRelease as t, saveClassComment as u };
