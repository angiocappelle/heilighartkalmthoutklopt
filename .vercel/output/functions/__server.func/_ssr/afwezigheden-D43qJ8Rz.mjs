import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BTLLP3WT.mjs";
import { r as Input, t as Button } from "./input-Dol_2MCQ.mjs";
import { n as assertSafeUpload } from "./safe-file-UZEZ05e-.mjs";
import { n as useCurrentUserState } from "./use-current-user-gcP8Fdx1.mjs";
import { t as OutlookSignIn } from "./outlook-sign-in-BFRHgPAf.mjs";
import { b as rememberChild, i as PlatformShell, o as SignInGate, x as rememberedChild } from "./shell-vz1LXvcd.mjs";
import { _ as Route } from "./router-Bhjeylp7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/afwezigheden-D43qJ8Rz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var statuses = /* @__PURE__ */ new Set([
	"present",
	"late",
	"absent",
	"excused"
]);
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function iso(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
function todayIso() {
	return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(/* @__PURE__ */ new Date());
}
var getAttendance = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	date: iso(input?.date) || todayIso(),
	slotId: typeof input?.slotId === "string" ? input.slotId : "",
	classId: typeof input?.classId === "string" ? input.classId : "",
	period: typeof input?.period === "number" ? input.period : 0,
	childId: typeof input?.childId === "string" ? input.childId : "",
	from: iso(input?.from),
	to: iso(input?.to)
})).handler(createSsrRpc("dc7b9ccca67912bb75c517714919ed9e9c0d26f5c070b7e86b85dd462ca2c1e6"));
var saveAttendance = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!statuses.has(input.status)) throw new Error("Die status bestaat niet.");
	const minutes = input.status === "late" ? Number(input.minutesLate ?? 0) : null;
	if (input.status === "late" && (!Number.isInteger(minutes) || (minutes ?? 0) < 1 || (minutes ?? 0) > 180)) throw new Error("Geef het aantal minuten te laat, tussen 1 en 180.");
	const allowed = /* @__PURE__ */ new Set([
		"",
		"Z",
		"B",
		"R",
		"O"
	]);
	const raw = typeof input.code === "string" ? input.code.trim().toUpperCase() : "";
	let code = allowed.has(raw) ? raw : "";
	if (input.status === "absent" && !code) code = "O";
	if (input.status === "excused" && (code === "" || code === "O")) code = "B";
	if (input.status === "present" || input.status === "late") code = "";
	return {
		rollId: plain(input.rollId, 80),
		studentId: plain(input.studentId, 80),
		status: input.status,
		code,
		minutesLate: minutes,
		note: plain(input.note, 240)
	};
}).handler(createSsrRpc("848d6071f5f021677eaa42336aef47289aee1f5477540488c6377a703b45cc5d"));
var confirmRoll = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((rollId) => plain(rollId, 80)).handler(createSsrRpc("88573a8d55dcd06f65d00acda83849a2bbecf1bdd1333e306a9764ab87a1e319"));
var saveAbsenceNotice = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const reason = plain(input.reason, 400);
	if (reason.length < 3) throw new Error("Schrijf kort waarom de leerling afwezig is.");
	const startsOn = iso(input.startsOn);
	const endsOn = iso(input.endsOn);
	if (!startsOn || !endsOn || endsOn < startsOn) throw new Error("De datums kloppen niet.");
	const file = fileOf(input.fileName, input.fileMime, input.fileBase64);
	return {
		studentId: plain(input.studentId, 80),
		startsOn,
		endsOn,
		reason,
		file
	};
}).handler(createSsrRpc("58aa1b81502471d87987775ae9d8f7d5996d2ae8e653e8943cdc173839f9775b"));
function fileOf(name, mime, content) {
	if (typeof content !== "string" || !content) return null;
	const raw = content.includes(",") ? content.slice(content.indexOf(",") + 1) : content;
	return assertSafeUpload(plain(name, 120) || "attest", plain(mime, 120), raw);
}
var exportAttendance = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const from = iso(input.from);
	const to = iso(input.to);
	if (!from || !to || to < from) throw new Error("Kies een geldige periode.");
	return {
		from,
		to
	};
}).handler(createSsrRpc("b7315406b1e6a204fe24a2956151de61d55355b8755aaf61a9c18d1dd71cd04e"));
var exportEnrolments = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(() => ({})).handler(createSsrRpc("c09a6132022df0141218e5ceb1cc41ce0a9e3767f200d4600766b590b631d64b"));
var labels = {
	present: "Aanwezig",
	late: "Te laat",
	absent: "Afwezig",
	excused: "Gewettigd"
};
function tone(status) {
	if (status === "present") return "bg-ok-soft text-ok";
	if (status === "late") return "bg-ihh-orange-soft text-ihh-orange-ink";
	if (status === "absent") return "bg-danger-soft text-danger";
	return "bg-ihh-blue-soft text-ihh-blue";
}
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function AttendancePage({ slotId, date }) {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desk, {
			initialSlot: slotId,
			initialDate: date
		})
	}) });
}
function SignedOut() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-4 px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
				children: "Afwezigheden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan om de klaslijst of je overzicht te zien."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/afwezigheden" })
		]
	});
}
function Desk({ initialSlot, initialDate }) {
	const [home, setHome] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [date, setDate] = (0, import_react.useState)(initialDate);
	const [slotId, setSlotId] = (0, import_react.useState)(initialSlot);
	const [childId, setChildId] = (0, import_react.useState)("");
	const [from, setFrom] = (0, import_react.useState)("");
	const [to, setTo] = (0, import_react.useState)("");
	async function load(next) {
		const data = await getAttendance({ data: {
			date: next?.date ?? date,
			slotId: next?.slotId ?? slotId,
			childId: next?.childId ?? childId,
			from: next?.from ?? from,
			to: next?.to ?? to,
			classId: next?.classId ?? "",
			period: next?.period ?? 0
		} });
		setHome(data);
		setDate(data.date);
		if (data.childId) setChildId(data.childId);
	}
	(0, import_react.useEffect)(() => {
		load({ childId: rememberedChild() }).catch((caught) => setError(errorText(caught)));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Klasboek"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: "Afwezigheden"
				})] }), home && home.role !== "student" && home.role !== "parent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Datum",
					type: "date",
					value: date,
					onChange: (event) => {
						setDate(event.target.value);
						setSlotId("");
						load({
							date: event.target.value,
							slotId: ""
						});
					}
				}) : null]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			!home ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" }) : home.role === "member" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: "Dit account hangt nog niet aan een klas of een kind."
			}) : home.role === "student" || home.role === "parent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Family, {
				home,
				from,
				to,
				onRange: (nextFrom, nextTo) => {
					setFrom(nextFrom);
					setTo(nextTo);
					load({
						from: nextFrom,
						to: nextTo
					});
				},
				onChild: (id) => {
					setChildId(id);
					load({ childId: id });
				},
				onSent: () => load().catch((caught) => setError(errorText(caught)))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				home.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Office, {
					home,
					onChanged: () => load().catch((caught) => setError(errorText(caught))),
					onOpenClass: (classId, period) => load({
						classId,
						period,
						slotId: ""
					}).catch((caught) => setError(errorText(caught)))
				}) : null,
				home.lessons.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: home.lessons.map((lesson) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setSlotId(lesson.slotId);
							load({ slotId: lesson.slotId });
						},
						className: `rounded-2xl border px-3 py-2 text-left text-sm ${slotId === lesson.slotId ? "border-ihh-blue bg-ihh-blue-soft" : "border-line bg-surface"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block font-semibold",
							children: [
								lesson.period,
								"e uur · ",
								lesson.className
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted",
							children: [lesson.subject, lesson.confirmed ? " · bevestigd" : ""]
						})]
					}, lesson.slotId))
				}) : home.role === "teacher" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Vandaag staan er geen lessen van jou op het rooster. Open een lesuur vanuit de agenda."
				}) : null,
				home.roll ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RollCard, {
					roll: home.roll,
					onChanged: () => load().catch((caught) => setError(errorText(caught)))
				}) : null
			] })
		]
	});
}
function RollCard({ roll, onChanged }) {
	const [students, setStudents] = (0, import_react.useState)(roll.students);
	const [picked, setPicked] = (0, import_react.useState)(roll.students[0]?.id ?? "");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setStudents(roll.students);
		setPicked((current) => roll.students.some((student) => student.id === current) ? current : roll.students[0]?.id ?? "");
	}, [roll]);
	function patch(studentId, next) {
		setStudents((current) => current.map((student) => student.id === studentId ? {
			...student,
			...next
		} : student));
	}
	function save(student, next) {
		const merged = {
			...student,
			...next
		};
		let code = merged.code;
		if (merged.status === "absent") code = "O";
		else if (merged.status === "excused") code = code === "Z" || code === "B" || code === "R" ? code : "B";
		else code = "";
		patch(student.id, {
			...next,
			code
		});
		saveAttendance({ data: {
			rollId: roll.id,
			studentId: student.id,
			status: merged.status,
			code,
			minutesLate: merged.minutesLate,
			note: merged.note
		} }).catch((caught) => setError(errorText(caught)));
	}
	const order = [
		"present",
		"late",
		"absent",
		"excused"
	];
	const counts = {
		present: students.filter((student) => student.status === "present").length,
		late: students.filter((student) => student.status === "late").length,
		absent: students.filter((student) => student.status === "absent").length,
		excused: students.filter((student) => student.status === "excused").length
	};
	const focus = students.find((student) => student.id === picked) ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-baseline justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "text-lg font-semibold",
					children: [
						roll.className,
						" · ",
						roll.period,
						"e uur",
						roll.subject ? ` · ${roll.subject}` : ""
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [
						counts.present,
						" aanwezig · ",
						counts.late,
						" te laat · ",
						counts.absent,
						" afwezig · ",
						counts.excused,
						" gewettigd"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: "Tik een leerling om de status te wisselen. Vijf per rij. Groen is aanwezig, oranje te laat, rood afwezig, blauw gewettigd."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 grid grid-cols-2 gap-2 min-[520px]:grid-cols-3 md:grid-cols-5",
				children: students.map((student) => {
					const initials = student.name.split(" ").map((part) => part[0] ?? "").join("").slice(0, 2);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							const next = order[(order.indexOf(student.status) + 1) % order.length];
							setPicked(student.id);
							save(student, {
								status: next,
								minutesLate: next === "late" ? student.minutesLate ?? 5 : null
							});
						},
						className: `flex w-full flex-col overflow-hidden rounded-2xl border-2 text-left ${picked === student.id ? "ring-2 ring-ihh-blue ring-offset-2" : ""} ${tileTone(student.status)}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "relative block aspect-square bg-chip",
							children: [student.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: student.photo,
								alt: "",
								className: "size-full object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex size-full items-center justify-center text-2xl font-semibold text-ihh-blue",
								children: initials
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `absolute inset-x-0 bottom-0 px-1 py-1 text-center text-[11px] font-semibold ${tone(student.status)}`,
								children: [labels[student.status], student.status === "late" && student.minutesLate ? ` · ${student.minutesLate}'` : ""]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "truncate px-2 py-1.5 text-center text-xs font-semibold",
							children: [student.alert ? "● " : "", student.name]
						})]
					}) }, student.id);
				})
			}),
			focus ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 rounded-xl bg-page p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: focus.name
					}),
					focus.notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-ihh-orange-ink",
						children: ["Melding van thuis: ", focus.notice]
					}) : null,
					focus.alert ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs font-medium text-ihh-orange-ink",
						children: ["Afspraken: ", focus.alert]
					}) : null,
					focus.status === "absent" || focus.status === "excused" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 flex flex-wrap gap-1",
						children: (focus.status === "absent" ? ["O"] : [
							"Z",
							"B",
							"R"
						]).map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => save(focus, { code }),
							className: `h-8 rounded-full px-2.5 text-xs font-medium ${focus.code === code ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`,
							children: code === "O" ? "O ongewettigd" : code === "Z" ? "Z ziekte" : code === "B" ? "B bewijs" : "R van rechtswege"
						}, code))
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 flex flex-wrap gap-1",
						children: order.map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => save(focus, {
								status,
								minutesLate: status === "late" ? focus.minutesLate ?? 5 : null
							}),
							className: `h-8 rounded-full px-2.5 text-xs font-medium ${focus.status === status ? tone(status) : "border border-line bg-surface"}`,
							children: labels[status]
						}, status))
					}),
					focus.status === "late" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-2 flex items-center gap-2 text-xs text-muted",
						children: ["Minuten", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 1,
							max: 180,
							value: focus.minutesLate ?? 5,
							onChange: (event) => patch(focus.id, { minutesLate: Number(event.target.value) }),
							onBlur: (event) => save(focus, { minutesLate: Number(event.target.value) }),
							className: "h-8 w-20 rounded-lg border border-line px-2"
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: focus.note,
						onChange: (event) => patch(focus.id, { note: event.target.value }),
						onBlur: (event) => save(focus, { note: event.target.value }),
						placeholder: "Korte opmerking, optioneel",
						className: "mt-2 h-9 w-full rounded-lg border border-line bg-surface px-2 text-sm"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-4",
				loading: busy,
				onClick: () => {
					setBusy(true);
					confirmRoll({ data: roll.id }).then(onChanged).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
				},
				children: roll.confirmed ? "Opnieuw bevestigen" : "Bevestig dit lesuur"
			})
		]
	});
}
function tileTone(status) {
	if (status === "present") return "border-ok bg-ok-soft";
	if (status === "late") return "border-ihh-orange bg-ihh-orange-soft";
	if (status === "absent") return "border-danger bg-danger-soft";
	return "border-ihh-blue bg-ihh-blue-soft";
}
function Office({ home, onChanged, onOpenClass }) {
	const [from, setFrom] = (0, import_react.useState)(home.date.slice(0, 8) + "01");
	const [to, setTo] = (0, import_react.useState)(home.date);
	const [classId, setClassId] = (0, import_react.useState)("");
	const [period, setPeriod] = (0, import_react.useState)(1);
	const [error, setError] = (0, import_react.useState)(null);
	const classes = home.classes;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Secretariaat"
			}),
			home.openFirstHour.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-ihh-orange-ink",
				children: ["Eerste uur nog niet bevestigd: ", home.openFirstHour.map((item) => `${item.className} (${item.subject})`).join(", ")]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ok",
				children: "Het eerste uur is overal bevestigd, of er is vandaag geen les."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AbsenceCheckpoint, {
					title: "Na het 1ste lesuur",
					rows: home.office.filter((row) => row.period === 1 && (row.status === "absent" || row.status === "excused"))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AbsenceCheckpoint, {
					title: "Na het 5de lesuur",
					rows: home.office.filter((row) => row.period === 5 && (row.status === "absent" || row.status === "excused"))
				})]
			}),
			home.office.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Nog geen afwezigen of telaatkomers op deze dag."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: home.office.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl bg-page px-3 py-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `rounded-full px-2 py-0.5 text-xs font-semibold ${tone(row.status)}`,
									children: [labels[row.status], row.minutesLate ? ` ${row.minutesLate} min` : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: row.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [
										row.className,
										" · ",
										row.period,
										"e · ",
										row.subject
									]
								})
							]
						}),
						row.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-muted",
							children: row.note
						}) : null,
						row.parents ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted",
							children: ["Ouders: ", row.parents]
						}) : null,
						row.status !== "excused" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-1 text-xs font-semibold text-ihh-blue",
							onClick: () => saveAttendance({ data: {
								rollId: row.rollId,
								studentId: row.studentId,
								status: "excused",
								note: row.note
							} }).then(onChanged).catch((caught) => setError(errorText(caught))),
							children: "Zet op gewettigd"
						}) : null
					]
				}, `${row.rollId}-${row.studentId}`))
			}),
			home.notices.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold",
				children: "Meldingen van thuis"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-1 text-sm text-muted",
				children: home.notices.map((notice) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					notice.studentName,
					": ",
					notice.startsOn,
					" tot ",
					notice.endsOn,
					" — ",
					notice.reason
				] }, notice.id))
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2 border-t border-line pt-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Uitvoer van",
						type: "date",
						value: from,
						onChange: (event) => setFrom(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "tot",
						type: "date",
						value: to,
						onChange: (event) => setTo(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							exportAttendance({ data: {
								from,
								to
							} }).then((csv) => {
								const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
								const anchor = document.createElement("a");
								anchor.href = url;
								anchor.download = "afwezigheden.csv";
								anchor.click();
								URL.revokeObjectURL(url);
							}).catch((caught) => setError(errorText(caught)));
						},
						children: "CSV afwezigheden"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							exportEnrolments().then((csv) => {
								const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
								const anchor = document.createElement("a");
								anchor.href = url;
								anchor.download = "inschrijvingen.csv";
								anchor.click();
								URL.revokeObjectURL(url);
							}).catch((caught) => setError(errorText(caught)));
						},
						children: "CSV inschrijvingen"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Dit bestand verzamelt de bevestigde afwezigheden. De school laadt het zelf in Discimus, Informat of Wisa. Er is geen rechtstreekse koppeling met de overheid."
			}),
			classes.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-wrap items-end gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					if (classId) onOpenClass(classId, period);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Klas openen", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: classId,
							onChange: (event) => setClassId(event.target.value),
							className: "mt-1 block h-10 rounded-xl border border-line px-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Kies"
							}), classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Uur",
						type: "number",
						min: 1,
						max: 12,
						value: String(period),
						onChange: (event) => setPeriod(Number(event.target.value))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "outline",
						children: "Open"
					})
				]
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null
		]
	});
}
function AbsenceCheckpoint({ title, rows }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-page p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "text-sm font-semibold",
			children: title
		}), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: "Geen afwezigen."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 flex flex-col gap-1",
			children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: row.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted",
						children: [
							" · ",
							row.className,
							" · ",
							row.subject
						]
					}),
					row.status === "excused" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-ihh-blue",
						children: " · gewettigd"
					}) : null
				]
			}, `${row.rollId}-${row.studentId}`))
		})]
	});
}
function Family({ home, from, to, onRange, onChild, onSent }) {
	const summary = home.summary ?? {
		present: 0,
		late: 0,
		absent: 0,
		excused: 0
	};
	const [startsOn, setStartsOn] = (0, import_react.useState)("");
	const [endsOn, setEndsOn] = (0, import_react.useState)("");
	const [reason, setReason] = (0, import_react.useState)("");
	const [file, setFile] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const studentId = home.role === "parent" ? home.childId : home.childId || "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			home.role === "parent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				value: home.childId,
				onChange: (event) => {
					rememberChild(event.target.value);
					onChild(event.target.value);
				},
				className: "h-10 w-fit rounded-xl border border-line bg-surface px-3 text-sm",
				children: home.children.map((child) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: child.id,
					children: child.name
				}, child.id))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: home.periods.map((period) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-8 rounded-full border border-line bg-surface px-3 text-xs font-medium",
					onClick: () => onRange(period.startsOn, period.endsOn),
					children: period.name
				}, period.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Aanwezig",
						value: summary.present,
						className: "text-ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Te laat",
						value: summary.late,
						className: "text-ihh-orange-ink"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Afwezig",
						value: summary.absent,
						className: "text-danger"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Gewettigd",
						value: summary.excused,
						className: "text-ihh-blue"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: home.history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-muted",
					children: "Geen afwezigheden of telaatkomingen in deze periode."
				}) : home.history.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						item.date,
						" · ",
						item.period,
						"e · ",
						item.subject
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `rounded-full px-2 py-0.5 text-xs font-semibold ${tone(item.status)}`,
						children: [labels[item.status], item.minutesLate ? ` ${item.minutesLate} min` : ""]
					})]
				}, `${item.date}-${item.period}-${index}`))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4",
				onSubmit: (event) => {
					event.preventDefault();
					saveAbsenceNotice({ data: {
						studentId: home.role === "student" ? studentId : home.childId,
						startsOn,
						endsOn,
						reason,
						...file
					} }).then(() => {
						setReason("");
						onSent();
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Afwezigheid melden"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Van",
							type: "date",
							value: startsOn || from,
							onChange: (event) => setStartsOn(event.target.value),
							required: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Tot",
							type: "date",
							value: endsOn || to,
							onChange: (event) => setEndsOn(event.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Reden",
						value: reason,
						onChange: (event) => setReason(event.target.value),
						placeholder: "Doktersbezoek",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						className: "text-sm",
						onChange: (event) => {
							const picked = event.target.files?.[0];
							if (!picked) return;
							picked.arrayBuffer().then((buffer) => {
								const bytes = new Uint8Array(buffer);
								let binary = "";
								bytes.forEach((byte) => {
									binary += String.fromCharCode(byte);
								});
								setFile({
									fileName: picked.name,
									fileMime: picked.type || "application/octet-stream",
									fileBase64: btoa(binary)
								});
							});
						}
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Melding sturen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "Het secretariaat ziet de melding en zet de afwezigheid op gewettigd zodra het attest in orde is."
					})
				]
			})
		]
	});
}
function Stat({ label, value, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-line bg-surface px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `text-2xl font-semibold ${className}`,
			children: value
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted",
			children: label
		})]
	});
}
var SplitComponent = function AfwezighedenRoute() {
	const search = Route.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttendancePage, {
		slotId: search.slot,
		date: search.date
	});
};
//#endregion
export { SplitComponent as component };
