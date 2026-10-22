import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-z3BQdFhC.mjs";
import { l as setMfaMode, o as getMfaStatus, r as clearStaffMfa, s as listMfaStaff } from "./api-CePZTv2I.mjs";
import { g as saveMailGroup, i as getMailGroupDesk, m as removeMailGroup, n as getDirectory, p as refreshClassGroups } from "./api-CLYTJFd7.mjs";
import { n as changePassword, t as authClient } from "./client-D3XG1E7p.mjs";
import { A as FolderPlus, S as KeyRound, U as Bell, a as Upload, f as Pencil, i as UserPlus, n as Users, r as UserRound, s as Trash2 } from "../_libs/lucide-react.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { S as wipePassword, _ as savePlannerItem, b as saveStudentPhoto, c as getMyAccount, d as listPasswordMails, f as noteOwnPassword, g as saveMailLink, h as saveGuardians, i as cn, l as getSchoolDesk, m as saveGrade, n as Input, r as OutlookSignIn, s as getMailLink, t as Button, u as listAccessPeople, v as saveProfile, y as saveSettings } from "./input-CHcOzwuj.mjs";
import { a as DialogOverlay, i as DialogDescription, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { _ as setView, n as SignInGate, s as getViewState, t as PlatformShell, y as useCurrentUserState } from "./shell-EiclPCMm.mjs";
import { t as ContactBoard } from "./board-DnyQVLAm.mjs";
import { t as getStartDashboard } from "./api-DLgBpT86.mjs";
import { s as LinksEditor } from "./editor-B9Vcg1br.mjs";
import { c as saveClassDesk, o as prepareReports, r as getReportHome, t as ReportSheet, u as saveReportLayout } from "./sheet-CmLLbKRY.mjs";
import { a as importNextStudents, c as saveYearLabels, i as getYearDesk, l as startNextYear, n as deleteNextStudent, o as saveNextClass, s as saveNextStudent, t as deleteNextClass } from "./api-Brl0bVC5.mjs";
import { u as importUntis } from "./router-Ce_puf0X.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profiel-D_FFsU8t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cleanName$1(value, label) {
	if (typeof value !== "string") throw new Error(`${label} ontbreekt.`);
	const name = value.trim().replace(/\s+/g, " ");
	if (name.length < 1 || name.length > 80) throw new Error(`${label} is ongeldig.`);
	return name;
}
function cleanClassName(value) {
	if (typeof value !== "string") throw new Error("Klasnaam ontbreekt.");
	const name = value.trim().replace(/\s+/g, " ");
	if (name.length < 1 || name.length > 20) throw new Error("Klasnaam is ongeldig.");
	return name;
}
function cleanEmail$2(value) {
	if (typeof value !== "string" || !value.trim()) return "";
	const email = value.trim().toLowerCase();
	if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("E-mail is ongeldig.");
	return email;
}
function mailOf(value) {
	if (typeof value !== "string") return "";
	const email = value.trim().toLowerCase();
	if (!email.includes("@") || email.length > 120) return "";
	return email;
}
function cleanNumber(value) {
	if (typeof value !== "string") return "";
	const number = value.trim();
	if (number.length > 32) throw new Error("Leerlingnummer is te lang.");
	return number;
}
var getRoster = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4e494221af899834e202ecde8ad4e9cec11741c3c4bbea00d5b777dcc7e4af0c"));
var createClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((name) => cleanClassName(name)).handler(createSsrRpc("78b559db890fb14e72a8eac42e4639deb99191b6a84cde7cebca2244be772ad4"));
var deleteClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Klas ontbreekt.");
	return id;
}).handler(createSsrRpc("67faade5164e38e066ff04d25609d66c85596db016ab19c8fa35e8a8ce099d6f"));
var saveStudent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: input.id,
	firstName: cleanName$1(input.firstName, "Voornaam"),
	lastName: cleanName$1(input.lastName, "Achternaam"),
	studentNumber: cleanNumber(input.studentNumber),
	classId: input.classId,
	email: cleanEmail$2(input.email)
})).handler(createSsrRpc("b8883e4a524f1e6f90d3617d2101855b3dc3f98f4d958d497e43b027c698089f"));
var deleteStudent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Leerling ontbreekt.");
	return id;
}).handler(createSsrRpc("dac5f6c805a30de06b40cefee01f8ef8e20d3cdce7e641ba82040a1a81f92a09"));
var assignStudent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.studentId) throw new Error("Leerling ontbreekt.");
	return {
		studentId: input.studentId,
		classId: input.classId
	};
}).handler(createSsrRpc("d7eeabcdb375514999e13ce86d6c2f277e5779caa010ed4f02ffa485c4d022b2"));
var importStudents = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((rows) => {
	if (!Array.isArray(rows) || rows.length === 0 || rows.length > 2e3) throw new Error("Geen leerlingen om te importeren.");
	return rows.map((row) => ({
		firstName: cleanName$1(row.firstName, "Voornaam"),
		lastName: cleanName$1(row.lastName, "Achternaam"),
		className: typeof row.className === "string" ? row.className.trim() : "",
		studentNumber: cleanNumber(row.studentNumber ?? ""),
		email: mailOf(row.email)
	}));
}).handler(createSsrRpc("b8bf57d03802314b39cfdfe54c13692d715402df5d140b51585eef6fb614f87f"));
var HEADER = {
	voornaam: "firstName",
	achternaam: "lastName",
	familienaam: "lastName",
	naam: "fullName",
	klas: "className",
	klascode: "className",
	klasgroep: "className",
	leerlingnummer: "studentNumber",
	stamnummer: "studentNumber",
	nummer: "studentNumber",
	firstname: "firstName",
	lastname: "lastName",
	class: "className",
	email: "email",
	eemail: "email"
};
function normHeader(value) {
	return value.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z]/g, "");
}
function parseCsv(text) {
	const source = text.replace(/^\uFEFF/, "");
	const first = source.split(/\r?\n/).find((line) => line.trim()) ?? "";
	const delimiter = (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ";" : ",";
	const rows = [];
	let row = [];
	let cell = "";
	let quoted = false;
	for (let i = 0; i < source.length; i += 1) {
		const char = source[i];
		if (quoted) {
			if (char === "\"") {
				if (source[i + 1] === "\"") {
					cell += "\"";
					i += 1;
				} else quoted = false;
			} else cell += char;
			continue;
		}
		if (char === "\"") quoted = true;
		else if (char === delimiter) {
			row.push(cell.trim());
			cell = "";
		} else if (char === "\n") {
			row.push(cell.trim());
			if (row.some((part) => part.length > 0)) rows.push(row);
			row = [];
			cell = "";
		} else if (char !== "\r") cell += char;
	}
	row.push(cell.trim());
	if (row.some((part) => part.length > 0)) rows.push(row);
	return rows;
}
function splitFullName(value) {
	const parts = value.trim().split(/\s+/);
	if (parts.length < 2) return null;
	return {
		firstName: parts.slice(0, -1).join(" "),
		lastName: parts.at(-1) ?? ""
	};
}
function rowsToRoster(matrix) {
	const errors = [];
	if (matrix.length === 0) return {
		rows: [],
		errors: ["Het bestand is leeg."]
	};
	const mapped = matrix[0].map(normHeader).map((cell) => HEADER[cell]);
	const hasHeader = mapped.some(Boolean);
	const data = hasHeader ? matrix.slice(1) : matrix;
	const rows = [];
	data.forEach((line, index) => {
		const lineNo = index + (hasHeader ? 2 : 1);
		let firstName = "";
		let lastName = "";
		let className = "";
		let studentNumber = "";
		let email = "";
		if (hasHeader) mapped.forEach((field, column) => {
			const value = line[column]?.trim() ?? "";
			if (field === "firstName") firstName = value;
			if (field === "lastName") lastName = value;
			if (field === "className") className = value;
			if (field === "studentNumber") studentNumber = value;
			if (field === "email") email = value.toLowerCase();
			if (field === "fullName") {
				const split = splitFullName(value);
				if (split) {
					firstName = split.firstName;
					lastName = split.lastName;
				}
			}
		});
		else {
			firstName = line[0]?.trim() ?? "";
			lastName = line[1]?.trim() ?? "";
			className = line[2]?.trim() ?? "";
			studentNumber = line[3]?.trim() ?? "";
			if (!lastName) {
				const split = splitFullName(firstName);
				if (split) {
					firstName = split.firstName;
					lastName = split.lastName;
				}
			}
		}
		if (!firstName && !lastName && !className && !studentNumber) return;
		if (!firstName || !lastName) {
			errors.push(`Rij ${lineNo}: voornaam en achternaam zijn verplicht.`);
			return;
		}
		if (firstName.length > 80 || lastName.length > 80 || className.length > 20 || studentNumber.length > 32) {
			errors.push(`Rij ${lineNo}: een veld is te lang.`);
			return;
		}
		rows.push({
			firstName,
			lastName,
			className,
			studentNumber,
			email
		});
	});
	if (rows.length > 2e3) return {
		rows: [],
		errors: ["Maximaal 2000 leerlingen per bestand."]
	};
	if (rows.length === 0 && errors.length === 0) errors.push("Geen leerlingen gevonden. Gebruik de kolommen voornaam, achternaam, klas en leerlingnummer.");
	return {
		rows,
		errors
	};
}
function parseCsvRoster(text) {
	return rowsToRoster(parseCsv(text));
}
async function parseRosterFile(file) {
	if (file.size > 15e5) return {
		rows: [],
		errors: ["Het bestand is te groot (maximaal 1,5 MB)."]
	};
	const lower = file.name.toLowerCase();
	if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return {
		rows: [],
		errors: ["Excel wordt niet meer ingelezen. Sla het bestand op als CSV en kies dat."]
	};
	return parseCsvRoster(await file.text());
}
function rosterTemplate() {
	return "voornaam;achternaam;klas;leerlingnummer\n";
}
function cleanName(value, label, max = 80) {
	if (typeof value !== "string") throw new Error(`${label} ontbreekt.`);
	const name = value.trim().replace(/\s+/g, " ");
	if (name.length < 1 || name.length > max) throw new Error(`${label} is ongeldig.`);
	return name;
}
function cleanEmail$1(value) {
	if (typeof value !== "string") return "";
	const email = value.trim().toLowerCase();
	if (!email) return "";
	if (email.length > 120 || !email.includes("@") || email.startsWith("@") || email.endsWith("@")) throw new Error("E-mail is ongeldig.");
	return email;
}
function cleanCode(value) {
	if (typeof value !== "string" || !value.trim()) return "";
	const code = value.trim().toUpperCase().replace(/\s+/g, "");
	if (!/^[A-Z0-9]{2,12}$/.test(code)) throw new Error("De Untis-code is 2 tot 12 letters of cijfers.");
	return code;
}
function cleanId(value, label) {
	if (typeof value !== "string" || value.length < 8) throw new Error(`${label} ontbreekt.`);
	return value;
}
var getStaff = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("0652ac6f87646cc4a64092fddc9cb8fec7544609f368fba321e4fdde2ea0e934"));
var saveTeacher = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: input.id,
	firstName: cleanName(input.firstName, "Voornaam"),
	lastName: cleanName(input.lastName, "Achternaam"),
	email: cleanEmail$1(input.email),
	code: cleanCode(input.code)
})).handler(createSsrRpc("43efeb04080b4b09e1cc09d2aac3608f9e00a96f626819a236dcd7efc5641f3e"));
var deleteTeacher = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => cleanId(id, "Leerkracht")).handler(createSsrRpc("c6f2665c76ea83d99162d0c8b3131cb06d995830a2b4917c8f2a4ebe8ced3013"));
var saveAssignment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const classIds = [...new Set((input.classIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))];
	if (classIds.length > 80) throw new Error("Te veel klassen.");
	return {
		teacherId: cleanId(input.teacherId, "Leerkracht"),
		assignmentId: input.assignmentId ? cleanId(input.assignmentId, "Vak") : null,
		subjectName: cleanName(input.subjectName, "Vak", 60),
		classIds
	};
}).handler(createSsrRpc("45be44b9bdb2efc33c130c889d837808fcbc9064db394f3c2f68da5879c54f03"));
var removeAssignment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => cleanId(id, "Vak")).handler(createSsrRpc("d190d7c911441983afd73710971f6a5caf298a354bb8df6ac83a796820a80da9"));
var importTeachers = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((text) => {
	if (typeof text !== "string" || text.length < 2 || text.length > 15e5) throw new Error("Het bestand is leeg of te groot.");
	return text;
}).handler(createSsrRpc("059c7362488adc8c9e4d2f10e1a4fc6689d95305339279f8f0f60e3fc06c17e7"));
function errorText$9(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Het bestand kon niet gelezen worden.";
}
function kindOf(header) {
	const fold = header.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
	if (/(dag|tag|day)/.test(fold) && /(lesuur|uur|stunde|period)/.test(fold) && /(klas|class)/.test(fold)) return "rooster";
	if (/(voornaam|firstname)/.test(fold) && /(vak|untis|afkorting)/.test(fold)) return "leerkrachten";
	if (/(voornaam|firstname)/.test(fold) && /(achternaam|familienaam|lastname)/.test(fold) && /(klas|class)/.test(fold)) return "leerlingen";
	return "";
}
async function asText(file) {
	const lower = file.name.toLowerCase();
	if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) throw new Error("Excel wordt niet meer ingelezen. Sla het bestand op als CSV.");
	return file.text();
}
function SchoolFiles({ onDone }) {
	const [message, setMessage] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-dashed border-ihh-blue/40 bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Bestand inlezen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Sleep of kies een CSV. Leerlingen, leerkrachten en het rooster worden meteen overgenomen. Excel sla je eerst op als CSV. De mailgroepen van klas, vak, jaar en graad volgen vanzelf."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-3 inline-flex h-10 cursor-pointer items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
				children: [busy ? "Bezig…" : "Bestand kiezen", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "file",
					accept: ".csv,.txt,.xml,text/csv,text/plain",
					className: "sr-only",
					disabled: busy,
					onChange: (event) => {
						const file = event.target.files?.[0];
						event.target.value = "";
						if (!file) return;
						setBusy(true);
						setError(null);
						setMessage(null);
						(async () => {
							const text = await asText(file);
							const header = text.split(/\r?\n/).find((line) => line.trim()) ?? "";
							const kind = file.name.toLowerCase().endsWith(".xml") ? "rooster" : kindOf(header);
							if (kind === "leerlingen") {
								const parsed = await parseRosterFile(file);
								if (parsed.errors.length > 0 && parsed.rows.length === 0) throw new Error(parsed.errors[0]);
								const result = await importStudents({ data: parsed.rows });
								setMessage(`${result.created} nieuwe leerlingen, ${result.updated} bijgewerkt, ${result.classesCreated} nieuwe klassen.`);
							} else if (kind === "leerkrachten") {
								const result = await importTeachers({ data: text });
								setMessage(`${result.teachers} lijnen verwerkt, ${result.links} vakken aan een klas gekoppeld.`);
							} else if (kind === "rooster") {
								const result = await importUntis({ data: text });
								setMessage(`${result.imported} lesuren in ${result.classes} klassen.`);
							} else throw new Error("Dit bestand herken ik niet. Gebruik de kolommen van leerlingen, leerkrachten of het rooster.");
							await refreshClassGroups({ data: "all" }).catch(() => void 0);
							onDone?.();
						})().catch((caught) => setError(errorText$9(caught))).finally(() => setBusy(false));
					}
				})]
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm",
				children: message
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null
		]
	});
}
function errorText$8(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function LeerkrachtenAdmin() {
	const [board, setBoard] = (0, import_react.useState)(null);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [teacherOpen, setTeacherOpen] = (0, import_react.useState)(null);
	const [assignmentOpen, setAssignmentOpen] = (0, import_react.useState)(null);
	const [removeTeacherId, setRemoveTeacherId] = (0, import_react.useState)(null);
	const [removeAssignmentId, setRemoveAssignmentId] = (0, import_react.useState)(null);
	async function reload() {
		const next = await getStaff();
		setBoard(next);
		setSelected((current) => current && next.teachers.some((teacher) => teacher.id === current) ? current : next.teachers[0]?.id ?? null);
	}
	(0, import_react.useEffect)(() => {
		let active = true;
		getStaff().then((next) => {
			if (!active) return;
			setBoard(next);
			setSelected(next.teachers[0]?.id ?? null);
		}).catch((caught) => {
			if (active) setError(errorText$8(caught));
		});
		return () => {
			active = false;
		};
	}, []);
	async function run(action) {
		setBusy(true);
		setError(null);
		try {
			await action();
			await reload();
		} catch (caught) {
			setError(errorText$8(caught));
		} finally {
			setBusy(false);
		}
	}
	const visible = (0, import_react.useMemo)(() => {
		if (!board) return [];
		const needle = query.trim().toLowerCase();
		if (!needle) return board.teachers;
		return board.teachers.filter((teacher) => `${teacher.firstName} ${teacher.lastName} ${teacher.email} ${teacher.subjects.map((subject) => subject.name).join(" ")}`.toLowerCase().includes(needle));
	}, [board, query]);
	const teacher = board?.teachers.find((item) => item.id === selected) ?? null;
	const className = (id) => board?.classes.find((item) => item.id === id)?.name ?? "Klas";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolFiles, { onDone: () => void reload() }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-2xl text-sm text-muted",
				children: "Alle leerkrachten staan hier, en of de code voor tweestapsverificatie aan staat. Per persoon maak of koppel je vakken, en hang je die vakken aan klassen."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger",
				role: "alert",
				children: error
			}) : null,
			!board ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" }) : null,
			board ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "rounded-2xl border border-line bg-surface p-3 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-semibold",
								children: "Leerkrachten"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								leftIcon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, {
									className: "size-4",
									"aria-hidden": true
								}),
								onClick: () => setTeacherOpen("new"),
								children: "Nieuw"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Zoek",
								value: query,
								onChange: (event) => setQuery(event.target.value),
								placeholder: "Naam of vak"
							})
						}),
						visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted",
							children: "Nog geen leerkrachten."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 flex flex-col gap-1",
							children: visible.map((item) => {
								const active = item.id === selected;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSelected(item.id),
									className: `flex w-full items-center justify-between rounded-xl px-3 py-2 text-left ${active ? "bg-ihh-blue text-on-primary" : "hover:bg-ihh-blue-soft"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block truncate text-sm font-semibold",
											children: [
												item.lastName,
												" ",
												item.firstName
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `block truncate text-xs ${active ? "text-on-primary" : "text-muted"}`,
											children: [item.mfa ? "Code aan" : "Code uit", item.subjects.length === 0 ? " · nog geen vak" : ` · ${item.subjects.map((subject) => subject.name).join(", ")}`]
										})]
									})
								}) }, item.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-soft",
					children: !teacher ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Maak een leerkracht. Daarna koppel je vakken aan klassen."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-lg font-semibold",
									children: [
										teacher.lastName,
										" ",
										teacher.firstName
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted",
									children: teacher.email || "Geen e-mail"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted",
									children: teacher.mfa ? "Tweestapsverificatie staat aan." : "Tweestapsverificatie staat nog uit."
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									leftIcon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
										className: "size-4",
										"aria-hidden": true
									}),
									onClick: () => setTeacherOpen(teacher),
									children: "Wijzigen"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => setRemoveTeacherId(teacher.id),
									children: "Verwijderen"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold",
								children: "Vakken en klassen"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								onClick: () => setAssignmentOpen("new"),
								children: "Vak koppelen"
							})]
						}),
						teacher.subjects.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted",
							children: "Nog geen vak. Koppel er een, bijvoorbeeld wiskunde aan 4HWA."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 flex flex-col gap-2",
							children: teacher.subjects.map((subject) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "rounded-xl border border-line px-3 py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold",
										children: subject.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm text-muted",
										children: subject.classIds.length === 0 ? "Nog niet aan een klas gekoppeld." : subject.classIds.map((id) => className(id)).join(", ")
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex shrink-0 gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "flex size-10 items-center justify-center rounded-xl hover:bg-ihh-blue-soft",
											"aria-label": "Vak wijzigen",
											onClick: () => setAssignmentOpen(subject),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
												className: "size-4",
												"aria-hidden": true
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "flex size-10 items-center justify-center rounded-xl text-danger hover:bg-danger-soft",
											"aria-label": "Vak loskoppelen",
											onClick: () => setRemoveAssignmentId(subject.id),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
												className: "size-4",
												"aria-hidden": true
											})
										})]
									})]
								})
							}, subject.id))
						})
					] })
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherDialog, {
				open: teacherOpen,
				busy,
				onClose: () => setTeacherOpen(null),
				onSave: (input) => void run(async () => {
					const saved = await saveTeacher({ data: input });
					setTeacherOpen(null);
					setSelected(saved.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssignmentDialog, {
				open: teacher ? assignmentOpen : null,
				classes: board?.classes ?? [],
				subjects: board?.subjects ?? [],
				busy,
				onClose: () => setAssignmentOpen(null),
				onSave: (input) => void run(async () => {
					if (!teacher) return;
					await saveAssignment({ data: {
						teacherId: teacher.id,
						assignmentId: assignmentOpen && assignmentOpen !== "new" ? assignmentOpen.id : void 0,
						subjectName: input.subjectName,
						classIds: input.classIds
					} });
					setAssignmentOpen(null);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confirm$1, {
				open: removeTeacherId !== null,
				title: "Leerkracht verwijderen?",
				body: "De persoon verdwijnt. Vakken die iemand anders nog geeft, blijven bestaan.",
				busy,
				onCancel: () => setRemoveTeacherId(null),
				onConfirm: () => void run(async () => {
					if (removeTeacherId) await deleteTeacher({ data: removeTeacherId });
					setRemoveTeacherId(null);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confirm$1, {
				open: removeAssignmentId !== null,
				title: "Vak loskoppelen?",
				body: "Het vak verdwijnt bij deze leerkracht. De klassen zelf blijven.",
				busy,
				onCancel: () => setRemoveAssignmentId(null),
				onConfirm: () => void run(async () => {
					if (removeAssignmentId) await removeAssignment({ data: removeAssignmentId });
					setRemoveAssignmentId(null);
				})
			})
		]
	});
}
function TeacherDialog({ open, busy, onClose, onSave }) {
	const editing = open && open !== "new" ? open : null;
	const [firstName, setFirstName] = (0, import_react.useState)("");
	const [lastName, setLastName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setFirstName(editing?.firstName ?? "");
		setLastName(editing?.lastName ?? "");
		setEmail(editing?.email ?? "");
		setCode(editing?.code ?? "");
	}, [open, editing]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: open !== null,
		onOpenChange: (next) => !next && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed top-20 left-1/2 z-50 w-[min(26rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-5 shadow-card",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "text-base font-semibold",
				children: editing ? "Leerkracht wijzigen" : "Leerkracht toevoegen"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					onSave({
						id: editing?.id,
						firstName,
						lastName,
						email,
						code
					});
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Voornaam",
						value: firstName,
						onChange: (event) => setFirstName(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Achternaam",
						value: lastName,
						onChange: (event) => setLastName(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "E-mail",
						type: "email",
						value: email,
						onChange: (event) => setEmail(event.target.value),
						hint: "Hiermee maakt de leerkracht zelf een account. Hetzelfde adres, daarna hoort het account bij deze persoon."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Untis-code",
						value: code,
						onChange: (event) => setCode(event.target.value),
						hint: "Zo staat de leerkracht in het rooster, bijvoorbeeld ACC."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: "Bewaren"
					})
				]
			})]
		})] })
	});
}
function AssignmentDialog({ open, classes, subjects, busy, onClose, onSave }) {
	const editing = open && open !== "new" ? open : null;
	const [subjectName, setSubjectName] = (0, import_react.useState)("");
	const [classIds, setClassIds] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setSubjectName(editing?.name ?? "");
		setClassIds(editing?.classIds ?? []);
	}, [open, editing]);
	function toggle(id) {
		setClassIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: open !== null,
		onOpenChange: (next) => !next && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed top-16 left-1/2 z-50 max-h-[80vh] w-[min(28rem,calc(100%-1.5rem))] -translate-x-1/2 overflow-auto rounded-3xl border border-line bg-surface p-5 shadow-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "text-base font-semibold",
					children: editing ? "Vak wijzigen" : "Vak koppelen"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "mt-1 text-sm text-muted",
					children: "Kies een bestaand vak of typ een nieuwe naam. Vink daarna de klassen aan."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex flex-col gap-3",
					onSubmit: (event) => {
						event.preventDefault();
						onSave({
							subjectName,
							classIds
						});
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Vak",
							value: subjectName,
							onChange: (event) => setSubjectName(event.target.value),
							list: "vakken",
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
							id: "vakken",
							children: subjects.map((subject) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: subject.name }, subject.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-medium",
							children: "Klassen"
						}), classes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "Nog geen klassen. Maak die eerst bij leerlingen."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 grid grid-cols-2 gap-2",
							children: classes.map((schoolClass) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: classIds.includes(schoolClass.id),
									onChange: () => toggle(schoolClass.id),
									className: "size-4 accent-[#327E9E]"
								}), schoolClass.name]
							}) }, schoolClass.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Koppelen"
						})
					]
				})
			]
		})] })
	});
}
function Confirm$1({ open, title, body, busy, onCancel, onConfirm }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (next) => !next && onCancel(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed top-28 left-1/2 z-50 w-[min(24rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-5 shadow-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "text-base font-semibold",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: onCancel,
						children: "Annuleren"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						loading: busy,
						onClick: onConfirm,
						children: "Verwijderen"
					})]
				})
			]
		})] })
	});
}
var badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", {
	variants: { variant: {
		blue: "bg-ihh-blue-soft text-ihh-blue-hover",
		orange: "bg-ihh-orange-soft text-ihh-orange-ink",
		gray: "border border-line bg-chip text-muted",
		green: "bg-ok-soft text-ok",
		red: "bg-danger-soft text-danger"
	} },
	defaultVariants: { variant: "blue" }
});
function Badge({ className, variant, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn(badgeVariants({ variant }), className),
		...props
	});
}
function errorText$7(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function MailCard({ mail }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-2xl border border-line bg-page p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs font-medium text-muted",
				children: [
					"Aan ",
					mail.to,
					" · ",
					mail.status === "sent" ? "verstuurd" : "klaargezet"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-1 font-semibold",
				children: mail.subject
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 whitespace-pre-wrap text-sm text-ink",
				children: mail.text
			}),
			mail.link ? mail.link.startsWith("http") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 rounded-xl bg-ihh-orange-soft px-3 py-2 text-sm",
				children: "De mail is niet vertrokken. Deze knop is het wachtwoord. Geef hem alleen aan die persoon."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: mail.link,
				className: "inline-flex h-11 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
				children: "Nieuw wachtwoord kiezen"
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 rounded-xl bg-ihh-orange-soft px-3 py-2 text-sm",
				children: ["De mail is niet vertrokken. Deze code is het bewijs. Geef hem alleen aan die persoon.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-1 block font-mono text-lg font-semibold tracking-widest",
					children: mail.link
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: mail.status === "sent" ? "De code zit in de mail. Hij staat hier niet." : "Deze code is al gebruikt of verlopen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: mail.note
			})
		]
	});
}
function WipeBox({ person }) {
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [mail, setMail] = (0, import_react.useState)(null);
	const [sure, setSure] = (0, import_react.useState)(false);
	const ready = person.email.includes("@");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Het huidige wachtwoord van ",
					person.name,
					" werkt daarna niet meer. We sturen een mail naar ",
					ready ? person.email : "het schooladres",
					" met een code. Daarmee kiest die persoon zelf een nieuw wachtwoord. De code werkt 48 uur en één keer."
				]
			}),
			!ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: "Er is nog geen e-mailadres. Vul dat eerst in bij de administratie."
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			mail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCard, { mail }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-start gap-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: sure,
						onChange: (event) => setSure(event.target.checked),
						className: "mt-0.5 size-4 accent-ihh-blue"
					}),
					"Ik wis het wachtwoord van ",
					person.name,
					"."
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "secondary",
				disabled: !ready || !sure,
				loading: busy,
				onClick: () => {
					setBusy(true);
					setError(null);
					wipePassword({ data: {
						kind: person.kind,
						id: person.id
					} }).then(setMail).catch((caught) => setError(errorText$7(caught))).finally(() => setBusy(false));
				},
				children: "Wachtwoord wissen en mail sturen"
			})] })
		]
	});
}
function PasswordDesk() {
	const [people, setPeople] = (0, import_react.useState)([]);
	const [logs, setLogs] = (0, import_react.useState)([]);
	const [query, setQuery] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(null);
	const [sure, setSure] = (0, import_react.useState)(false);
	const [mail, setMail] = (0, import_react.useState)(null);
	const [link, setLink] = (0, import_react.useState)(null);
	const [host, setHost] = (0, import_react.useState)("");
	const [port, setPort] = (0, import_react.useState)("587");
	const [username, setUsername] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [from, setFrom] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	function reload() {
		return Promise.all([
			listAccessPeople(),
			listPasswordMails(),
			getMailLink()
		]).then(([nextPeople, nextLogs, nextLink]) => {
			setPeople(nextPeople);
			setLogs(nextLogs);
			setLink(nextLink);
			setHost(nextLink.host);
			setPort(String(nextLink.port || 587));
			setUsername(nextLink.username);
			setFrom(nextLink.from);
		});
	}
	(0, import_react.useEffect)(() => {
		reload().catch((caught) => setError(errorText$7(caught)));
	}, []);
	const shown = (0, import_react.useMemo)(() => {
		const needle = query.trim().toLowerCase();
		return (needle ? people.filter((person) => `${person.name} ${person.email} ${person.detail}`.toLowerCase().includes(needle)) : people).slice(0, 12);
	}, [people, query]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Wachtwoorden"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Wissen stopt het oude wachtwoord meteen. De persoon krijgt een mail met een code en kiest zelf een nieuw wachtwoord. Jij ziet het nieuwe wachtwoord niet."
			})] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Zoek een leerling, leerkracht of ouder",
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "Naam of e-mail"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "flex flex-col gap-2",
				children: [shown.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-muted",
					children: "Niemand met een e-mailadres gevonden."
				}) : null, shown.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-semibold",
							children: person.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block text-xs text-muted",
							children: [
								person.detail,
								" · ",
								person.email
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => {
							setPending(person);
							setMail(null);
							setSure(false);
						},
						children: "Wissen"
					})]
				}, `${person.kind}-${person.id}`))]
			}),
			pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-ihh-orange-soft p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							"Wachtwoord van ",
							pending.name,
							" wissen en een mail sturen naar ",
							pending.email,
							"?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-2 flex items-start gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: sure,
								onChange: (event) => setSure(event.target.checked),
								className: "mt-0.5 size-4 accent-ihh-blue"
							}),
							"Ik wis het wachtwoord van ",
							pending.name,
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "secondary",
							loading: busy,
							disabled: !sure,
							onClick: () => {
								setBusy(true);
								setError(null);
								wipePassword({ data: {
									kind: pending.kind,
									id: pending.id
								} }).then((sent) => {
									setMail(sent);
									setPending(null);
									return reload();
								}).catch((caught) => setError(errorText$7(caught))).finally(() => setBusy(false));
							},
							children: "Wissen en mail sturen"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => setPending(null),
							children: "Annuleren"
						})]
					})
				]
			}) : null,
			mail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCard, { mail }) : null,
			logs.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold",
				children: "Laatste mails"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 flex flex-col gap-2",
				children: logs.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: item.to
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: [
								" · ",
								item.status === "sent" ? "verstuurd" : "klaargezet",
								" · ",
								item.fresh ? "code nog geldig" : "verlopen"
							]
						}),
						item.fresh && item.link && !item.link.startsWith("http") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1 block text-ihh-orange",
							children: ["Code zichtbaar omdat de mail niet vertrok. Geef hem alleen aan die persoon. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-base font-semibold tracking-widest",
								children: item.link
							})]
						}) : null,
						item.fresh && item.link.startsWith("http") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-ihh-orange",
							children: "Knop zichtbaar omdat de mail niet vertrok. Die link is het wachtwoord."
						}) : null,
						item.fresh && item.link.startsWith("http") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: item.link,
							className: "font-medium text-ihh-blue",
							children: "Open de knop"
						}) : null
					]
				}, item.id))
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3 border-t border-line pt-4 sm:grid-cols-2",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					setError(null);
					saveMailLink({ data: {
						host,
						port: Number(port),
						username,
						password,
						from
					} }).then(() => reload()).then(() => setPassword("")).catch((caught) => setError(errorText$7(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold sm:col-span-2",
						children: "Mailserver"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted sm:col-span-2",
						children: "Zonder server blijft de code hier staan. Dat is alleen om te testen: die code is het wachtwoord. Met de SMTP van de school (vaak smtp.office365.com, poort 587) vertrekt de mail echt, en dan staat de code hier niet meer. Het wachtwoord van de mailserver wordt versleuteld bewaard."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Server",
						value: host,
						onChange: (event) => setHost(event.target.value),
						placeholder: "smtp.office365.com"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Poort",
						value: port,
						onChange: (event) => setPort(event.target.value),
						inputMode: "numeric"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Gebruiker",
						value: username,
						onChange: (event) => setUsername(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: link?.hasPassword ? "Nieuw wachtwoord (leeg laat het oude staan)" : "Wachtwoord",
						type: "password",
						value: password,
						onChange: (event) => setPassword(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Afzender",
						value: from,
						onChange: (event) => setFrom(event.target.value),
						placeholder: "school@hhartkalmthout.be"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Mailserver bewaren"
						})
					})
				]
			})
		]
	});
}
function ViewAs() {
	const [students, setStudents] = (0, import_react.useState)([]);
	const [teachers, setTeachers] = (0, import_react.useState)([]);
	const [studentId, setStudentId] = (0, import_react.useState)("");
	const [teacherId, setTeacherId] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		getViewState().then((state) => {
			setStudents(state.students);
			setTeachers(state.teachers);
			setStudentId(state.students[0]?.id ?? "");
			setTeacherId(state.teachers[0]?.id ?? "");
		}).catch(() => setError("De lijst kon niet geladen worden."));
	}, []);
	function open(kind) {
		const id = kind === "student" ? studentId : teacherId;
		if (!id) return;
		setBusy(true);
		setView({ data: {
			kind,
			id
		} }).then(() => window.location.assign("/")).catch((caught) => {
			setError(caught instanceof Error ? caught.message : "De voorbeeldstand lukte niet.");
			setBusy(false);
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Bekijk de site als"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Agenda, punten, aanwezigheid, zorg en dit profiel volgen de gekozen persoon. Berichten blijven van jouw account. Je stopt de blik via de oranje balk."
			}),
			students.length === 0 && teachers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Er staan nog geen leerlingen of leerkrachten. Zet eerst de voorbeeldschool in de administratie."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-2 text-sm font-medium",
					children: [
						"Leerling",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: studentId,
							onChange: (event) => setStudentId(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
							children: students.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: person.id,
								children: [
									person.name,
									" · ",
									person.detail
								]
							}, person.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							loading: busy,
							disabled: !studentId,
							onClick: () => open("student"),
							children: "Als leerling"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-2 text-sm font-medium",
					children: [
						"Leerkracht",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: teacherId,
							onChange: (event) => setTeacherId(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
							children: teachers.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: person.id,
								children: [
									person.name,
									" · ",
									person.detail
								]
							}, person.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							loading: busy,
							disabled: !teacherId,
							onClick: () => open("teacher"),
							children: "Als leerkracht"
						})
					]
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null
		]
	});
}
function errorText$6(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	const raw = String(error ?? "");
	if (/INVALID_PASSWORD/i.test(raw)) return "Het huidige wachtwoord klopt niet.";
	if (/PASSWORD_TOO_SHORT/i.test(raw)) return "Het nieuwe wachtwoord is te kort.";
	if (/CREDENTIAL_ACCOUNT_NOT_FOUND/i.test(raw)) return "Dit account heeft geen wachtwoord. Je meldt aan via Google of X.";
	return "Er ging iets mis. Probeer opnieuw.";
}
function MyProfile({ onOpenAdmin }) {
	const [account, setAccount] = (0, import_react.useState)(null);
	const [panel, setPanel] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function reload() {
		const next = await getMyAccount();
		setAccount(next);
		document.documentElement.lang = "nl";
	}
	(0, import_react.useEffect)(() => {
		reload().catch((caught) => setError(errorText$6(caught)));
	}, []);
	async function run(action) {
		setBusy(true);
		setError(null);
		try {
			await action();
			await reload();
			setPanel(null);
		} catch (caught) {
			setError(errorText$6(caught));
		} finally {
			setBusy(false);
		}
	}
	if (!account) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-3xl px-4 py-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" })
	});
	const parentsReady = account.student ? account.guardians.every((slot) => slot.email && slot.name) : false;
	const named = account.role === "student" || account.role === "teacher";
	const roleLabel = account.viewing ? account.viewing.kind === "student" ? "Leerling" : "Leerkracht" : account.role === "admin" ? account.duty === "secretariaat" ? "Secretariaat" : account.duty === "directie" ? "Directie" : "Beheerder" : account.role === "teacher" ? "Leerkracht" : account.role === "student" ? "Leerling" : account.role === "parent" ? "Ouder" : "Account";
	const wipePerson = account.viewing && account.personId && (account.personKind === "student" || account.personKind === "teacher") ? {
		kind: account.personKind,
		id: account.personId,
		name: account.name,
		email: account.email
	} : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-3xl flex-col gap-4 px-3 py-5 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Profiel"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: account.viewing ? `Profiel van ${account.name}` : "Mijn profiel"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: account.viewing ? "Zo ziet deze persoon het. Foto, gegevens en meldingen die je bewaart, gelden voor dit account." : "Bekijk je gegevens en wijzig je foto, meldingen en wachtwoord. Je e-mailadres blijft gekoppeld aan dit account."
				})
			] }),
			account.role === "admin" && !account.viewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onOpenAdmin,
				className: "h-11 rounded-xl border border-line bg-surface text-sm font-semibold hover:bg-ihh-blue-soft",
				children: "Naar de administratie"
			}) : null,
			account.role === "admin" && !account.viewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ViewAs, {}) : null,
			account.viewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rounded-2xl bg-ihh-orange-soft px-4 py-3 text-sm text-ink",
				children: [
					"Je bekijkt ",
					account.name,
					". Wat je hier wijzigt, wijzigt voor deze persoon. Je eigen account blijft onaangeroerd."
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-4 sm:flex-row sm:items-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoForm, {
						photo: account.photo,
						name: account.name,
						canEdit: named,
						confirmName: account.viewing ? account.name : "",
						hint: account.role === "student" ? "Deze foto staat op de aanwezigheidslijst." : "Deze foto hoort bij je profiel.",
						onSaved: () => reload().catch((caught) => setError(errorText$6(caught)))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: roleLabel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-semibold",
								children: account.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
								className: "mt-3 grid gap-1 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "E-mail",
										value: account.email
									}),
									account.className ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Klas",
										value: account.className
									}) : null,
									account.studentNumber ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Leerlingnummer",
										value: account.studentNumber
									}) : null,
									account.code ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Code",
										value: account.code
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
										label: "Telefoon",
										value: account.phone || "Nog niet ingevuld"
									})
								]
							}),
							account.assignments.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Vakken en klassen"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-1 text-sm text-muted",
									children: account.assignments.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
								})]
							}) : null,
							account.student ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-sm text-muted",
								children: [
									"Ouder 1: ",
									account.guardians[0].name || "nog leeg",
									account.guardians[0].email ? ` · ${account.guardians[0].email}` : "",
									" · ",
									"Ouder 2: ",
									account.guardians[1].name || "nog leeg",
									account.guardians[1].email ? ` · ${account.guardians[1].email}` : ""
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted",
								children: "E-mail en klas past de school aan. Naam, telefoon, foto en meldingen wijzig je zelf."
							})
						]
					})]
				})
			}),
			account.student && !account.viewing && !parentsReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl bg-ihh-orange-soft px-4 py-3 text-sm text-ink",
				children: "Vul de twee ouderaccounts in. Dat doet de leerling zelf, met naam en e-mailadres."
			}) : null,
			account.student && !account.viewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setPanel("parents"),
				className: "flex items-center justify-between rounded-2xl bg-ihh-orange px-4 py-3 text-left text-sm font-semibold text-white hover:bg-ihh-orange-hover",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: parentsReady ? "Ouderaccounts wijzigen" : "2 ouderaccounts toevoegen" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
					className: "size-5",
					"aria-hidden": true
				})]
			}) : null,
			panel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm font-medium text-ihh-blue",
						onClick: () => setPanel(null),
						children: "Terug"
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-ihh-orange",
						children: error
					}) : null,
					panel === "personal" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonalForm, {
						account,
						busy,
						named,
						onSave: (firstName, lastName, phone) => void run(async () => {
							await saveProfile({ data: {
								firstName,
								lastName,
								phone
							} });
							if (!account.viewing) await authClient.updateUser({ name: `${firstName} ${lastName}`.trim() });
						})
					}) : null,
					panel === "password" && !account.viewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordForm, {
						hasPassword: account.hasPassword,
						busy,
						onSave: (currentPassword, newPassword) => void run(async () => {
							await changePassword(currentPassword, newPassword);
							await noteOwnPassword();
						})
					}) : null,
					panel === "wipe" && wipePerson ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WipeBox, { person: wipePerson }) : null,
					panel === "notices" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeForm, {
						account,
						busy,
						onSave: (notifyMail, notifyPlanner, notifyGrades) => void run(() => saveSettings({ data: {
							phone: account.phone,
							language: "nl",
							notifyMail,
							notifyPlanner,
							notifyGrades
						} }))
					}) : null,
					panel === "parents" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParentForm, {
						account,
						busy,
						onSave: (guardians) => void run(() => saveGuardians({ data: { guardians } }))
					}) : null,
					panel === "school" && account.role === "admin" && !account.viewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolForm, {}) : null
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						icon: UserRound,
						title: "Gegevens",
						text: "Naam en telefoon. E-mail en klas blijven staan.",
						onClick: () => setPanel("personal")
					}),
					wipePerson ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						icon: KeyRound,
						title: "Wachtwoord wissen",
						text: "Het oude wachtwoord stopt. Er vertrekt een mail met een code.",
						onClick: () => setPanel("wipe")
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						icon: KeyRound,
						title: "Wachtwoord",
						text: "Wijzig je wachtwoord. Andere sessies worden afgemeld.",
						onClick: () => setPanel("password")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						icon: Bell,
						title: "Belletje",
						text: "Wat er bovenaan in het belletje staat. Er gaat geen mail uit.",
						onClick: () => setPanel("notices")
					}),
					account.role === "admin" && !account.viewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPanel("school"),
							className: "h-full w-full rounded-2xl border border-line bg-surface p-4 text-left shadow-card hover:bg-ihh-blue-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "Agenda en punten"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: "Wat je hier zet, zien de ouders van die klas of leerling. Iemand anders zijn wachtwoord wissen doe je onder Administratie, bij Beveiliging."
							})]
						})
					}) : null
				]
			}),
			account.role !== "student" && account.children.length > 0 && !account.viewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactBoard, { mode: "parent" }) : null,
			account.role === "teacher" || account.viewing?.kind === "teacher" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactBoard, { mode: "teacher" }) : null,
			account.children.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Family, {
				children: account.children,
				mail: account.notifyMail,
				planner: account.notifyPlanner,
				grades: account.notifyGrades
			}) : null,
			error && !panel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null
		]
	});
}
function Fact({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "w-28 shrink-0 text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "min-w-0 break-words",
			children: value
		})]
	});
}
function Tile({ icon: Icon, title, text, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: "flex h-full w-full gap-3 rounded-2xl border border-line bg-surface p-4 text-left shadow-card hover:bg-ihh-blue-soft",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			className: "size-5 shrink-0 text-ihh-blue",
			"aria-hidden": true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block font-semibold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-1 block text-sm text-muted",
			children: text
		})] })]
	}) });
}
function PersonalForm({ account, busy, named, onSave }) {
	const [firstName, setFirstName] = (0, import_react.useState)(named ? account.firstName : account.name);
	const [lastName, setLastName] = (0, import_react.useState)(account.lastName);
	const [phone, setPhone] = (0, import_react.useState)(account.phone);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-4 flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			onSave(firstName.trim(), named ? lastName.trim() : "", phone);
		},
		children: [
			named ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Voornaam",
				value: firstName,
				onChange: (event) => setFirstName(event.target.value),
				required: true,
				minLength: 2,
				maxLength: 80
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Achternaam",
				value: lastName,
				onChange: (event) => setLastName(event.target.value),
				required: true,
				minLength: 2,
				maxLength: 80
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Naam",
				value: firstName,
				onChange: (event) => setFirstName(event.target.value),
				required: true,
				minLength: 2,
				maxLength: 80
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "E-mail",
				value: account.email,
				disabled: true,
				hint: "Dit adres gebruik je om aan te melden. De school wijzigt het."
			}),
			account.className ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Klas",
				value: account.className,
				disabled: true
			}) : null,
			account.studentNumber ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Leerlingnummer",
				value: account.studentNumber,
				disabled: true
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Telefoon",
				value: phone,
				onChange: (event) => setPhone(event.target.value),
				inputMode: "tel",
				autoComplete: "tel"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "Bewaren"
			})
		]
	});
}
function PhotoForm({ photo, name, canEdit, confirmName, hint, onSaved }) {
	const [current, setCurrent] = (0, import_react.useState)(photo);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sure, setSure] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setCurrent(photo), [photo]);
	async function pick(file) {
		if (!file) return;
		if (confirmName && !sure) {
			setError(`Vink eerst aan dat je de foto van ${confirmName} wijzigt.`);
			return;
		}
		setBusy(true);
		setError(null);
		try {
			const data = await shrinkPhoto(file);
			await saveStudentPhoto({ data });
			setCurrent(data);
			onSaved();
		} catch (caught) {
			setError(caught instanceof Error ? caught.message : "De foto lukte niet.");
		} finally {
			setBusy(false);
		}
	}
	const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase() || "IK";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3",
		children: [
			current ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: current,
				alt: "",
				className: "size-20 rounded-2xl object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "flex size-20 items-center justify-center rounded-2xl bg-ihh-blue-soft text-sm font-semibold text-ihh-blue",
				children: initials
			}),
			canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-sm",
				children: [confirmName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mb-2 flex items-start gap-2 text-ink",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: sure,
							onChange: (event) => setSure(event.target.checked),
							className: "mt-0.5 size-4 accent-ihh-blue"
						}),
						"Ik wijzig de foto van ",
						confirmName,
						"."
					]
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "font-medium text-ihh-blue",
					children: [
						busy ? "Bezig…" : current ? "Foto wijzigen" : "Foto kiezen",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							accept: "image/*",
							className: "sr-only",
							disabled: busy || Boolean(confirmName && !sure),
							onChange: (event) => void pick(event.target.files?.[0])
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block font-normal text-muted",
							children: hint
						})
					]
				})]
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null
		]
	});
}
async function shrinkPhoto(file) {
	const url = URL.createObjectURL(file);
	try {
		const image = await new Promise((resolve, reject) => {
			const element = new Image();
			element.onload = () => resolve(element);
			element.onerror = () => reject(/* @__PURE__ */ new Error("Deze foto kan niet gelezen worden."));
			element.src = url;
		});
		const size = 240;
		const canvas = document.createElement("canvas");
		canvas.width = size;
		canvas.height = size;
		const context = canvas.getContext("2d");
		if (!context) throw new Error("Deze foto kan niet gelezen worden.");
		const scale = Math.max(size / image.width, size / image.height);
		const width = image.width * scale;
		const height = image.height * scale;
		context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
		return canvas.toDataURL("image/jpeg", .72);
	} finally {
		URL.revokeObjectURL(url);
	}
}
function PasswordForm({ hasPassword, busy, onSave }) {
	const [currentPassword, setCurrentPassword] = (0, import_react.useState)("");
	const [nextPassword, setNextPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [localError, setLocalError] = (0, import_react.useState)(null);
	if (!hasPassword) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-4 text-sm text-muted",
		children: "Je meldt aan met Google of X. Een schoolwachtwoord vraag je via de knop op het aanmeldscherm, of de beheerder stuurt een mail."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-4 flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			if (nextPassword.length < 10 || !/[A-Za-z]/.test(nextPassword) || !/\d/.test(nextPassword)) {
				setLocalError("Kies minstens 10 tekens, met een letter en een cijfer.");
				return;
			}
			if (nextPassword !== confirm) {
				setLocalError("De twee nieuwe wachtwoorden verschillen.");
				return;
			}
			if (nextPassword === currentPassword) {
				setLocalError("Kies een ander wachtwoord dan het huidige.");
				return;
			}
			setLocalError(null);
			onSave(currentPassword, nextPassword);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "We vragen je huidige wachtwoord. Daarna worden andere sessies afgemeld. Het wachtwoord wordt versleuteld bewaard, nooit als tekst."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Huidig wachtwoord",
				type: "password",
				autoComplete: "current-password",
				value: currentPassword,
				onChange: (event) => setCurrentPassword(event.target.value),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Nieuw wachtwoord",
				type: "password",
				autoComplete: "new-password",
				value: nextPassword,
				onChange: (event) => setNextPassword(event.target.value),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Herhaal het nieuwe wachtwoord",
				type: "password",
				autoComplete: "new-password",
				value: confirm,
				onChange: (event) => setConfirm(event.target.value),
				required: true
			}),
			localError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: localError
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "Wachtwoord wijzigen"
			})
		]
	});
}
function NoticeForm({ account, busy, onSave }) {
	const [mail, setMail] = (0, import_react.useState)(account.notifyMail);
	const [planner, setPlanner] = (0, import_react.useState)(account.notifyPlanner);
	const [grades, setGrades] = (0, import_react.useState)(account.notifyGrades);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-4 flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			onSave(mail, planner, grades);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Dit bepaalt alleen het belletje bovenaan. Uit zetten verbergt het seintje. Er gaat geen mail uit. Berichten, agenda en punten blijven wel bereikbaar."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Berichten in het belletje",
				hint: "Ongelezen mails. Er gaat geen extra mail uit.",
				checked: mail,
				onChange: setMail
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Agenda in het belletje",
				hint: "Taken en toetsen van de komende dagen.",
				checked: planner,
				onChange: setPlanner
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Punten in het belletje",
				hint: "Nieuwe resultaten van de laatste weken.",
				checked: grades,
				onChange: setGrades
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "Bewaren"
			})
		]
	});
}
function Check({ label, hint, checked, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex items-start gap-2 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "checkbox",
			checked,
			onChange: (event) => onChange(event.target.checked),
			className: "mt-0.5 size-4 accent-ihh-blue"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-medium",
			children: label
		}), hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-0.5 block text-muted",
			children: hint
		}) : null] })]
	});
}
function ParentForm({ account, busy, onSave }) {
	const [slots, setSlots] = (0, import_react.useState)(account.guardians);
	if (!account.student) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-4 text-sm text-muted",
		children: "De twee ouderaccounts vult de leerling zelf in, met het leerlingenaccount. De school zet daarvoor eerst het e-mailadres van de leerling."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-4 flex flex-col gap-4",
		onSubmit: (event) => {
			event.preventDefault();
			onSave(slots);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Deze twee adressen krijgen toegang. Ouders zien berichten die naar hen zijn gestuurd, plus de agenda en de punten van ",
					account.student.name,
					"."
				]
			}),
			slots.map((slot, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "flex flex-col gap-3 rounded-2xl border border-line p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
						className: "px-1 text-sm font-semibold",
						children: ["Ouder ", slot.slot]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Naam",
						value: slot.name,
						onChange: (event) => setSlots((current) => current.map((item, itemIndex) => itemIndex === index ? {
							...item,
							name: event.target.value
						} : item)),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "E-mail",
						type: "email",
						value: slot.email,
						onChange: (event) => setSlots((current) => current.map((item, itemIndex) => itemIndex === index ? {
							...item,
							email: event.target.value
						} : item)),
						required: true
					})
				]
			}, slot.slot)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "Ouderaccounts bewaren"
			})
		]
	});
}
function Family({ children, mail, planner, grades }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-lg font-semibold",
			children: "Ouderoverzicht"
		}), children.map((child) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "rounded-2xl border border-line bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: child.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: child.className ?? "Nog geen klas"
				}),
				planner ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "mt-3 text-sm font-semibold",
					children: "Agenda"
				}), child.planner.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Nog niets gepland."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 text-sm",
					children: child.planner.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [item.dueOn ? `${item.dueOn} · ` : "", item.title] }, item.id))
				})] }) : null,
				grades ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "mt-3 text-sm font-semibold",
					children: "Punten"
				}), child.grades.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Nog geen punten."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 text-sm",
					children: child.grades.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						item.subject,
						": ",
						item.score,
						"/",
						item.maxScore
					] }, item.id))
				})] }) : null,
				mail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "/berichten",
					className: "mt-3 inline-block text-sm font-medium text-ihh-blue",
					children: "Berichten naar jou"
				}) : null
			]
		}, child.id))]
	});
}
function SchoolForm() {
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [classId, setClassId] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [dueOn, setDueOn] = (0, import_react.useState)("");
	const [studentId, setStudentId] = (0, import_react.useState)("");
	const [subject, setSubject] = (0, import_react.useState)("");
	const [score, setScore] = (0, import_react.useState)("");
	const [maxScore, setMaxScore] = (0, import_react.useState)("10");
	async function load() {
		const next = await getSchoolDesk();
		setDesk(next);
		setClassId((current) => current || next.classes[0]?.id || "");
		setStudentId((current) => current || next.students[0]?.id || "");
	}
	(0, import_react.useEffect)(() => {
		load().catch((caught) => setError(errorText$6(caught)));
	}, []);
	if (!desk) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-4 text-sm text-muted",
		children: error ?? "Laden…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 flex flex-col gap-6",
		children: [
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					savePlannerItem({ data: {
						classId,
						title,
						body: "",
						dueOn
					} }).then(load).then(() => setTitle("")).catch((caught) => setError(errorText$6(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Agenda voor een klas"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: classId,
							onChange: (event) => setClassId(event.target.value),
							className: "h-11 rounded-xl border border-line px-3 font-normal",
							children: desk.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Titel",
						value: title,
						onChange: (event) => setTitle(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Datum",
						type: "date",
						value: dueOn,
						onChange: (event) => setDueOn(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: "Op de agenda zetten"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					saveGrade({ data: {
						studentId,
						subject,
						score: Number(score),
						maxScore: Number(maxScore),
						note: ""
					} }).then(load).then(() => {
						setSubject("");
						setScore("");
					}).catch((caught) => setError(errorText$6(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Punten voor een leerling"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Leerling", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: studentId,
							onChange: (event) => setStudentId(event.target.value),
							className: "h-11 rounded-xl border border-line px-3 font-normal",
							children: desk.students.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Vak",
						value: subject,
						onChange: (event) => setSubject(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Punten",
							inputMode: "decimal",
							value: score,
							onChange: (event) => setScore(event.target.value),
							required: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Op",
							inputMode: "decimal",
							value: maxScore,
							onChange: (event) => setMaxScore(event.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: "Punten bewaren"
					})
				]
			})
		]
	});
}
"Lina,Noah,Amelie,Milan,Emma,Louis,Nora,Jef,Sara,Daan,Julie,Mats,Elena,Robbe,Fien,Kasper,Lara,Vince,Noor,Seppe,Yana,Tuur,Hanne,Bas,Lotte".split(",");
"Peeters,Janssens,Maes,Jacobs,Willems,Claes,Mertens,Goossens,Wouters,Dubois,Hermans,Aerts,Lemmens,Simons,De Smet,Coppens,Vermeulen,Hendrickx,Stevens,Bosch".split(",");
"An,Bram,Celine,Dirk,Els,Filip,Greet,Hans,Ine,Joost,Karen,Luc,Mieke,Niels,Olga,Piet,Ruth,Sven,Tine,Wim".split(",");
var getDemoState = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4394f18f92da8e47c1140fc0b899e697a88ee6086e4950d3942dcf83e5f7f4c1"));
var loadDemoSchool = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("20d6797ae9a8b626fb41de131ba452311b6f536738b07dc1629d050a125b7240"));
var wipeDemoSchool = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("da9c095a57d3834429767e92e9198937c4a93b9bc17443c844be1742ecf8cf17"));
var files = [
	{
		href: "/voorbeelden/leerlingen.csv",
		label: "Leerlingen",
		note: "CSV voor de leerlingenimport"
	},
	{
		href: "/voorbeelden/leerkrachten.csv",
		label: "Leerkrachten",
		note: "Namen, Untis-code, vak en klas"
	},
	{
		href: "/voorbeelden/rooster.csv",
		label: "Rooster",
		note: "Untis-tabel voor de agenda"
	}
];
function DemoPanel({ onChanged }) {
	const [loaded, setLoaded] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getDemoState().then((state) => setLoaded(state.loaded)).catch(() => setLoaded(false));
	}, [message]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-dashed border-ihh-blue/40 bg-ihh-blue-soft/40 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Voorbeeldschool"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 max-w-xl text-sm text-muted",
					children: "Tien klassen van het eerste tot het zesde jaar, vijftig leerlingen, twintig leerkrachten, een volledig weekrooster en vijf toetsen per klas. Alles draagt het kenmerk voorbeeld en verdwijnt met één knop. Echte klassen blijven staan."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						loading: busy === "load",
						onClick: () => {
							setBusy("load");
							setError(null);
							loadDemoSchool().then((result) => {
								setMessage(`${result.students} leerlingen in ${result.classes} klassen, ${result.teachers} leerkrachten, ${result.slots} roosteruren en vijf toetsen per klas staan klaar.`);
								onChanged();
							}).catch((caught) => setError(caught instanceof Error ? caught.message : "Het voorbeeld lukte niet.")).finally(() => setBusy(null));
						},
						children: loaded ? "Voorbeeld opnieuw zetten" : "Voorbeeld zetten"
					}), loaded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						loading: busy === "wipe",
						onClick: () => {
							setBusy("wipe");
							setError(null);
							wipeDemoSchool().then((result) => {
								setMessage(result.removed > 0 ? "De voorbeeldschool is gewist." : "Er stond geen voorbeelddata.");
								onChanged();
							}).catch((caught) => setError(caught instanceof Error ? caught.message : "Wissen lukte niet.")).finally(() => setBusy(null));
						},
						children: "Voorbeeld wissen"
					}) : null]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-wrap gap-2",
				children: files.map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: file.href,
					download: true,
					className: "inline-flex flex-col rounded-xl border border-line bg-surface px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-ihh-blue",
						children: file.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted",
						children: file.note
					})]
				}) }, file.href))
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-ok",
				children: message
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null
		]
	});
}
function errorText$5(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function RapportAdmin() {
	const [home, setHome] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	function load() {
		getReportHome().then(setHome).catch((caught) => setError(errorText$5(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	if (!home) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ok",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutForm, {
				layout: home.layout,
				onSaved: () => {
					setNote("De lay-out is bewaard.");
					load();
				},
				onError: setError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassPicker, {
				home,
				onDone: (message) => {
					setNote(message);
					load();
				},
				onError: setError
			})
		]
	});
}
function TitularissenAdmin() {
	const [home, setHome] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getReportHome().then(setHome).catch((caught) => setError(errorText$5(caught)));
	}, []);
	if (!home) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Titularissen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Elke klas heeft één of twee titularissen. Zij schrijven het klassenraadcommentaar. De graad gebruik je om in één keer een groep klassen aan te maken."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-2",
				children: home.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TutorRow, {
					item,
					teachers: home.teachers,
					onError: setError
				}, item.id))
			})
		]
	});
}
function TutorRow({ item, teachers, onError }) {
	const [grade, setGrade] = (0, import_react.useState)(item.grade);
	const [tutorA, setTutorA] = (0, import_react.useState)(item.tutorIds[0]);
	const [tutorB, setTutorB] = (0, import_react.useState)(item.tutorIds[1]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "grid items-end gap-2 rounded-xl bg-page p-3 sm:grid-cols-[8rem_6rem_1fr_1fr_auto]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "pb-2 text-sm font-semibold",
				children: item.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Graad",
				value: grade,
				onChange: (event) => setGrade(event.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherSelect, {
				label: "Titularis 1",
				value: tutorA,
				teachers,
				onChange: setTutorA
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherSelect, {
				label: "Titularis 2",
				value: tutorB,
				teachers,
				onChange: setTutorB
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				loading: busy,
				onClick: () => {
					setBusy(true);
					saveClassDesk({ data: {
						classId: item.id,
						grade,
						tutorA,
						tutorB
					} }).catch((caught) => onError(errorText$5(caught))).finally(() => setBusy(false));
				},
				children: "Bewaren"
			})
		]
	});
}
function TeacherSelect({ label, value, teachers, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-1.5 text-sm font-medium",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			value,
			onChange: (event) => onChange(event.target.value),
			className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: "",
				children: "Geen"
			}), teachers.map((teacher) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: teacher.id,
				children: teacher.name
			}, teacher.id))]
		})]
	});
}
function readLogo(file) {
	if (file.size > 2e6) return Promise.reject(/* @__PURE__ */ new Error("Het logo is te groot."));
	if (file.type === "image/svg+xml") return file.text().then((text) => {
		if (text.length > 8e4) throw new Error("Het logo is te groot.");
		return `data:image/svg+xml,${encodeURIComponent(text)}`;
	});
	return new Promise((resolve, reject) => {
		const image = new Image();
		const url = URL.createObjectURL(file);
		image.onload = () => {
			const scale = Math.min(1, 240 / Math.max(image.width, image.height));
			const canvas = document.createElement("canvas");
			canvas.width = Math.max(1, Math.round(image.width * scale));
			canvas.height = Math.max(1, Math.round(image.height * scale));
			const ctx = canvas.getContext("2d");
			if (!ctx) {
				URL.revokeObjectURL(url);
				reject(/* @__PURE__ */ new Error("Het logo laden lukt niet."));
				return;
			}
			ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
			URL.revokeObjectURL(url);
			const png = canvas.toDataURL("image/png");
			resolve(png.length > 4e5 ? canvas.toDataURL("image/jpeg", .85) : png);
		};
		image.onerror = () => {
			URL.revokeObjectURL(url);
			reject(/* @__PURE__ */ new Error("Dit bestand is geen afbeelding."));
		};
		image.src = url;
	});
}
function LayoutForm({ layout, onSaved, onError }) {
	const [form, setForm] = (0, import_react.useState)(layout);
	const [busy, setBusy] = (0, import_react.useState)(false);
	function set(key, value) {
		setForm((current) => ({
			...current,
			[key]: value
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "rounded-2xl border border-line bg-surface p-4",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			saveReportLayout({ data: form }).then(onSaved).catch((caught) => onError(errorText$5(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Lay-out van het rapport"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Dit staat op elk rapport: schooljaar, titel, voettekst en vanaf welke score een vak grijs wordt."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Schooljaar",
						value: form.schoolYear,
						onChange: (event) => set("schoolYear", event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Titel",
						value: form.title,
						onChange: (event) => set("title", event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium sm:col-span-2",
						children: [
							"Logo op het rapport",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex flex-wrap items-center gap-3 font-normal",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: form.logo || "/logo-ihh.png",
										alt: "",
										className: "h-14 w-auto rounded-xl border border-line bg-white object-contain p-1"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/png,image/jpeg,image/webp,image/svg+xml",
										className: "text-sm",
										onChange: (event) => {
											const file = event.target.files?.[0];
											event.target.value = "";
											if (!file) return;
											readLogo(file).then((logo) => set("logo", logo)).catch((caught) => onError(errorText$5(caught)));
										}
									}),
									form.logo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-sm font-semibold text-ihh-blue",
										onClick: () => set("logo", ""),
										children: "Logo weghalen"
									}) : null
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-normal text-muted",
								children: "Kies een afbeelding. Die verschijnt links bovenaan elk rapport. Bewaar daarna de lay-out."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Voettekst links",
						value: form.footerLeft,
						onChange: (event) => set("footerLeft", event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Voettekst rechts",
						value: form.footerRight,
						onChange: (event) => set("footerRight", event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Grijs onder dit percentage",
						type: "number",
						value: String(form.failBelow),
						onChange: (event) => set("failBelow", Number(event.target.value))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Punten", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: form.asPercent ? "percent" : "twenty",
							onChange: (event) => set("asPercent", event.target.value === "percent"),
							className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "percent",
								children: "Percentage, zoals 70"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "twenty",
								children: "Op 20"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Tekst klassenraad",
						value: form.councilLabel,
						onChange: (event) => set("councilLabel", event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Handtekening titularis",
						value: form.tutorLabel,
						onChange: (event) => set("tutorLabel", event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Handtekening ouders",
						value: form.parentLabel,
						onChange: (event) => set("parentLabel", event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: form.showHours,
							onChange: (event) => set("showHours", event.target.checked)
						}), " Aantal uren naast het vak"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Vorm", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: form.preset,
							onChange: (event) => set("preset", event.target.value === "compact" ? "compact" : "classic"),
							className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "classic",
								children: "Klassiek, klassenraad op een tweede blad"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "compact",
								children: "Compact, alles op één blad"
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BlockOrder, {
				blocks: form.blocks,
				onChange: (blocks) => set("blocks", blocks)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Couplings, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 overflow-hidden rounded-2xl border border-line",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSheet, {
					layout: form,
					student: sampleStudent,
					subjects: sampleSubjects,
					tutors: "Peeters A. / Janssens L."
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-3",
				type: "submit",
				loading: busy,
				children: "Lay-out bewaren"
			})
		]
	});
}
var blockLabels = {
	header: "Hoofding",
	vakken: "Punten en vakcommentaar",
	totaal: "Totaal",
	noot: "Verwijzing naar Punten",
	klassenraad: "Klassenraad",
	handtekeningen: "Handtekeningen",
	voet: "Voettekst"
};
var sampleSubjects = [{
	id: "wis",
	name: "Wiskunde",
	hours: 6,
	canEdit: false
}, {
	id: "fys",
	name: "Fysica",
	hours: 2,
	canEdit: false
}];
var sampleStudent = {
	id: "voorbeeld",
	name: "Voorbeeld Leerling",
	classId: "",
	className: "4NW",
	council: "Rustig en mee. Blijf oefenen op de vakken die grijs staan.",
	scores: [{
		subjectId: "wis",
		value: 70,
		comment: "Een degelijk resultaat."
	}, {
		subjectId: "fys",
		value: 48,
		comment: "Je zet stappen. Blijf oefenen."
	}]
};
function BlockOrder({ blocks, onChange }) {
	const list = blocks.split(",").filter(Boolean);
	function move(index, direction) {
		const next = [...list];
		const target = index + direction;
		if (target < 0 || target >= next.length) return;
		const [item] = next.splice(index, 1);
		next.splice(target, 0, item);
		onChange(next.join(","));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium",
				children: "Volgorde van de blokken"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Punten en totaal blijven altijd gekoppeld. Je verplaatst alleen waar ze staan."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 flex flex-col gap-1",
				children: list.map((id, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between rounded-xl bg-page px-3 py-1.5 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: blockLabels[id] ?? id }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-ihh-blue",
							onClick: () => move(index, -1),
							children: "Omhoog"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-ihh-blue",
							onClick: () => move(index, 1),
							children: "Omlaag"
						})]
					})]
				}, id))
			})
		]
	});
}
function Couplings() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 rounded-xl bg-ihh-blue-soft px-3 py-2 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-semibold",
			children: "Waar de cijfers vandaan komen"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "mt-1 text-muted",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Behaald: het gewogen gemiddelde uit Punten, voor die periode." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Uren: het aantal lesuren van dat vak op het rooster." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Vakcommentaar: de leerkracht van dat vak." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Klassenraad: de titularis. De naam onder de handtekening ook." })
			]
		})]
	});
}
function ClassPicker({ home, onDone, onError }) {
	const [picked, setPicked] = (0, import_react.useState)([]);
	const [grade, setGrade] = (0, import_react.useState)("");
	const [periodId, setPeriodId] = (0, import_react.useState)(home.periodId);
	const [busy, setBusy] = (0, import_react.useState)(false);
	function toggle(id) {
		setPicked((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Rapporten aanmaken"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Vink de klassen aan. Aanmaken zet voor elke leerling een rapport en een leeg vakcommentaar klaar. Afdrukken opent die rapporten, klaar om op te slaan als PDF."
			}),
			home.periods.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-ihh-orange",
				children: "Maak eerst een evaluatieperiode bij Punten."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-3 flex max-w-xs flex-col gap-1.5 text-sm font-medium",
				children: ["Periode", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: periodId,
					onChange: (event) => setPeriodId(event.target.value),
					className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
					children: home.periods.map((period) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: period.id,
						children: period.name
					}, period.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Graad",
					value: grade,
					onChange: (event) => setGrade(event.target.value),
					placeholder: "4"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: () => setPicked(home.classes.filter((item) => item.grade && item.grade === grade.trim()).map((item) => item.id)),
					children: "Vink deze graad aan"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 grid gap-2 sm:grid-cols-2",
				children: home.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 rounded-xl bg-page px-3 py-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: picked.includes(item.id),
							onChange: () => toggle(item.id)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: item.name
						}),
						item.grade ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: ["graad ", item.grade]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: item.tutorNames
						})
					]
				}) }, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					loading: busy,
					onClick: () => {
						setBusy(true);
						prepareReports({ data: {
							periodId,
							classIds: picked
						} }).then((result) => onDone(`${result.students} rapporten klaargezet, ${result.comments} vakcommentaren.`)).catch((caught) => onError(errorText$5(caught))).finally(() => setBusy(false));
					},
					children: "Maak de rapporten aan"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/rapporten",
					search: {
						period: periodId,
						classes: picked.join(","),
						afdruk: "1"
					},
					className: "inline-flex h-11 items-center rounded-xl bg-ihh-orange px-4 text-sm font-semibold text-white hover:bg-ihh-orange-hover",
					children: "Download of druk af"
				})]
			})
		]
	});
}
var getAuditLog = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("367bf5b23d053bfc2326b6481f2ad72fb5b5f53729926e7fb11a80a4dc583607"));
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function hostOf(value) {
	const host = plain(value, 160).replace(/\/+$/, "");
	if (!host) return "";
	if (!/^https:\/\/[a-z0-9.-]+$/i.test(host)) throw new Error("Gebruik het https-adres van jullie Toolbox, zonder pad.");
	return host;
}
function everyOf(value) {
	if (value === "daily" || value === "off") return value;
	return "weekly";
}
var getToolbox = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("efaf7cdd51ccda130f4476169eb57468185ddd27a2e44b5c8b69061c04c6ed43"));
var saveToolbox = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	host: hostOf(input.host),
	username: plain(input.username, 80),
	password: plain(input.password, 120),
	every: everyOf(input.every)
})).handler(createSsrRpc("c93bf6649818001ec793dd1156f5c2ec6b403ea874a564502f896523f41b0608"));
var syncToolbox = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("624c7414f5b6ea69647f37f52921ea88a3f530b56252eaa7851d63da3992f2e8"));
var syncToolboxFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((text) => {
	if (typeof text !== "string" || text.length < 2 || text.length > 2e6) throw new Error("Het bestand is leeg of te groot.");
	return text;
}).handler(createSsrRpc("4a771238bf0e5c2ffcd6ee89021e1d90baadca8dc87760748574cd823f9b61aa"));
var runDueToolboxSync = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("ea2ceb7c9e6440be158a0959aecd8000708a045cc093f4fb7d55a5a57dc70e0b"));
function errorText$4(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function ToolboxPanel() {
	const [link, setLink] = (0, import_react.useState)(null);
	const [host, setHost] = (0, import_react.useState)("");
	const [username, setUsername] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [every, setEvery] = (0, import_react.useState)("weekly");
	const [report, setReport] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		getToolbox().then((next) => {
			setLink(next);
			setHost(next.host);
			setUsername(next.username);
			setEvery(next.every);
			setReport(next.lastReport);
		}).catch((caught) => setError(errorText$4(caught)));
		runDueToolboxSync().then((text) => {
			if (text) setReport(text);
		}).catch(() => void 0);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Toolbox"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Toolbox leest Informat of Wisa en is de bron voor klassen en leerlingen. Klopt haalt die lijst op via de leerlingenkaarten-API. Punten, foto's en commentaar blijven van deze site."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "list-decimal pl-5 text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Vraag bij de Toolbox-helpdesk een API-gebruiker voor leerlingenkaarten." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Zet hier het https-adres van jullie Toolbox, die gebruiker en het wachtwoord." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Kies dagelijks of wekelijks. Bij het openen van dit scherm loopt een sync als de termijn voorbij is. Je kunt ook meteen synchroniseren." })
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			report ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ok",
				children: report
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3 sm:grid-cols-2",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					saveToolbox({ data: {
						host,
						username,
						password,
						every
					} }).then(() => getToolbox()).then((next) => {
						setLink(next);
						setPassword("");
					}).catch((caught) => setError(errorText$4(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Adres",
						value: host,
						onChange: (event) => setHost(event.target.value),
						placeholder: "https://school.tbvs.be"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "API-gebruiker",
						value: username,
						onChange: (event) => setUsername(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: link?.hasPassword ? "Nieuw wachtwoord (leeg laat het oude staan)" : "Wachtwoord",
						type: "password",
						value: password,
						onChange: (event) => setPassword(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Herhaling", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: every,
							onChange: (event) => setEvery(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "daily",
									children: "Elke dag"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "weekly",
									children: "Elke week"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "off",
									children: "Enkel als ik op de knop duw"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Koppeling bewaren"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "secondary",
							onClick: () => {
								setBusy(true);
								syncToolbox().then(setReport).catch((caught) => setError(errorText$4(caught))).finally(() => setBusy(false));
							},
							children: "Nu synchroniseren"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "text-sm font-medium",
				children: ["Of een bestand uit Toolbox (JSON of CSV)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "file",
					accept: ".json,.csv,text/csv,application/json",
					className: "mt-1 block text-sm font-normal",
					onChange: (event) => {
						const file = event.target.files?.[0];
						if (!file) return;
						file.text().then((text) => syncToolboxFile({ data: text })).then(setReport).catch((caught) => setError(errorText$4(caught)));
					}
				})]
			}),
			link?.lastSyncAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted",
				children: ["Laatste sync: ", new Date(link.lastSyncAt).toLocaleString("nl-BE")]
			}) : null
		]
	});
}
function SecurityPanel() {
	const [mode, setMode] = (0, import_react.useState)("pilot");
	const [staff, setStaff] = (0, import_react.useState)([]);
	const [lines, setLines] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)(null);
	function reload() {
		return Promise.all([
			getMfaStatus(),
			listMfaStaff(),
			getAuditLog()
		]).then(([state, people, audit]) => {
			setMode(state.mode);
			setStaff(people);
			setLines(audit);
		});
	}
	(0, import_react.useEffect)(() => {
		reload().catch((caught) => setError(errorText$4(caught)));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Beveiliging"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Zorgdossiers van minderjarigen horen op een server die de directie of de DPO goedkeurt. Zet dat vast vóór er echte dossiers in staan."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-2 flex flex-col gap-1 text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Een nieuw account kiest zelf een wachtwoord en bevestigt daarna de code uit de schoolmail. Zonder die code komt niemand binnen, ook niet als iemand het adres raadt. Vertrok de mail niet, dan staat de code bij Wachtwoorden." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Elke pagina vraagt een aangemeld account. Beheeracties kijken nog eens na of je beheerder bent." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Een notitie of afspraak in het leerlingvolgsysteem ziet de leerling, tenzij je Intern houden aanvinkt. Dan zien enkel de auteur, het zorgteam en de directie die." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Rapporten voor leerlingen en ouders verschijnen pas als de periode gepubliceerd is." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Wachtwoorden van accounts, de mailserver en Toolbox worden versleuteld bewaard. Een wijziging meldt andere sessies af. Wissen van iemand anders stuurt een mail met een code; jij ziet het nieuwe wachtwoord niet." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Beheerders en leerkrachten vullen een code in. Die blijft 4 uur geldig op dit toestel. Daarna, of op een ander toestel, volgt de code opnieuw. Leerlingen en ouders slaan die stap over." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Bij het aanzetten krijg je 8 herstelcodes. Schrijf ze op papier. Elk werkt één keer als de telefoon weg is." })
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-3 flex max-w-md flex-col gap-1.5 text-sm font-medium",
				children: ["Zelf uitzetten", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: mode,
					onChange: (event) => {
						const next = event.target.value === "required" ? "required" : "pilot";
						setMfaMode({ data: next }).then(() => setMode(next)).catch((caught) => setError(errorText$4(caught)));
					},
					className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "pilot",
						children: "Iemand mag de code zelf uitzetten"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "required",
						children: "Niemand mag de code zelf uitzetten"
					})]
				})]
			}),
			staff.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Authenticator uitzetten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Voor iemand die telefoon en herstelcodes kwijt is. Jij zet je eigen code niet hier uit."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 flex flex-col gap-2",
						children: staff.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [person.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted",
								children: [" · ", person.email]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => {
									clearStaffMfa({ data: person.userId }).then(reload).catch((caught) => setError(errorText$4(caught)));
								},
								children: "Uitzetten"
							})]
						}, person.userId))
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordDesk, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 border-t border-line pt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Logboek"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Wie een punt, een afwezigheid, een zorgfiche of een wachtwoord wijzigde."
					}),
					lines.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "Nog niets genoteerd."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 flex flex-col gap-2",
						children: lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: line.actor
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [
										" · ",
										line.area,
										" · ",
										new Date(line.at).toLocaleString("nl-BE")
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-muted",
									children: [
										line.action,
										line.target ? ` · ${line.target}` : "",
										line.detail ? ` · ${line.detail}` : ""
									]
								})
							]
						}, line.id))
					})
				]
			})
		]
	});
}
var duties = /* @__PURE__ */ new Set([
	"beheerder",
	"secretariaat",
	"directie"
]);
function cleanEmail(value) {
	if (typeof value !== "string") throw new Error("Geef een e-mailadres.");
	const email = value.trim().toLowerCase();
	if (!email.includes("@") || email.length > 120) throw new Error("Dat e-mailadres klopt niet.");
	return email;
}
var listStaffAccess = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("a310647d3aa1e8ffe763176b0b1d380a60c69786d7db3eade1a44c84a4a2e81a"));
var saveStaffAccess = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const duty = duties.has(input.duty) ? input.duty : null;
	if (!duty) throw new Error("Kies beheerder, secretariaat of directie.");
	return {
		email: cleanEmail(input.email),
		duty
	};
}).handler(createSsrRpc("c12afdb88846fc540e509c0592aae48a95b8c155549fa8652bf99df91f19bfb1"));
var removeStaffAccess = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((userId) => {
	if (typeof userId !== "string" || userId.length < 8) throw new Error("Persoon ontbreekt.");
	return userId;
}).handler(createSsrRpc("b69e80e44665407c66fb9a19993d5e196445172471c8589a36466ebf327f6b38"));
var dutyLabel = {
	beheerder: "Beheerder",
	secretariaat: "Secretariaat",
	directie: "Directie"
};
function errorText$3(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function StaffAccessPanel() {
	const [people, setPeople] = (0, import_react.useState)([]);
	const [email, setEmail] = (0, import_react.useState)("");
	const [duty, setDuty] = (0, import_react.useState)("secretariaat");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	function load() {
		listStaffAccess().then(setPeople).catch((caught) => setError(errorText$3(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Rechten"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-2xl text-sm text-muted",
				children: "Beheerder, secretariaat en directie hebben dezelfde rechten op de hele site. De persoon moet eerst één keer aangemeld zijn."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-danger",
				role: "alert",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 flex flex-col gap-2",
				children: people.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: person.name || person.email
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [
							person.email,
							" · ",
							dutyLabel[person.duty]
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							setBusy(true);
							removeStaffAccess({ data: person.userId }).then(load).catch((caught) => setError(errorText$3(caught))).finally(() => setBusy(false));
						},
						children: "Toegang wegnemen"
					})]
				}, person.userId))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 grid gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-end",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					setError(null);
					saveStaffAccess({ data: {
						email,
						duty
					} }).then(() => {
						setEmail("");
						load();
					}).catch((caught) => setError(errorText$3(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "E-mailadres",
						type: "email",
						value: email,
						onChange: (event) => setEmail(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Functie", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: duty,
							onChange: (event) => setDuty(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "beheerder",
									children: "Beheerder"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "secretariaat",
									children: "Secretariaat"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "directie",
									children: "Directie"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: "Toegang geven"
					})
				]
			})
		]
	});
}
function errorText$2(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function MailGroupsAdmin() {
	const [groups, setGroups] = (0, import_react.useState)([]);
	const [subjects, setSubjects] = (0, import_react.useState)([]);
	const [classes, setClasses] = (0, import_react.useState)([]);
	const [classId, setClassId] = (0, import_react.useState)("");
	const [directory, setDirectory] = (0, import_react.useState)([]);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [name, setName] = (0, import_react.useState)("");
	const [members, setMembers] = (0, import_react.useState)([]);
	const [query, setQuery] = (0, import_react.useState)("");
	const [subject, setSubject] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	function load() {
		Promise.all([getMailGroupDesk(), getDirectory()]).then(([desk, people]) => {
			setGroups(desk.groups);
			setSubjects(desk.subjects);
			setClasses(desk.classes);
			setDirectory(people);
		}).catch((caught) => setError(errorText$2(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const matches = (0, import_react.useMemo)(() => {
		const needle = query.trim().toLowerCase();
		if (needle.length < 2) return [];
		const chosen = new Set(members.map((member) => `${member.kind}:${member.personId}`));
		return directory.filter((person) => !chosen.has(`${person.kind}:${person.id}`)).filter((person) => `${person.name} ${person.detail}`.toLowerCase().includes(needle)).slice(0, 8);
	}, [
		directory,
		members,
		query
	]);
	function openGroup(group) {
		setEditing(group?.id ?? "");
		setName(group?.name ?? "");
		setMembers(group?.members ?? []);
		setQuery("");
		setSubject("");
		setError(null);
	}
	function addMember(kind, personId, memberName) {
		setMembers((current) => current.some((member) => member.kind === kind && member.personId === personId) ? current : [...current, {
			kind,
			personId,
			name: memberName
		}]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Mailgroepen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 max-w-2xl text-sm text-muted",
					children: "Groepen voor een klas, een vak, een jaar en een graad ontstaan vanzelf. Hieronder kun je ze bekijken of zelf een extra groep maken."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: () => openGroup(null),
					children: "Nieuwe groep"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolFiles, { onDone: load }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-danger",
				role: "alert",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassLists, {
				classes,
				classId,
				onClass: setClassId,
				onRefresh: (id) => {
					setBusy(true);
					refreshClassGroups({ data: id }).then(() => load()).catch((caught) => setError(errorText$2(caught))).finally(() => setBusy(false));
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-4 flex flex-col gap-2",
				children: [groups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-muted",
					children: "Nog geen groepen."
				}) : null, groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: group.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [
							group.members.length,
							" ",
							group.members.length === 1 ? "persoon" : "personen"
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => openGroup(group),
						children: "Aanpassen"
					})]
				}, group.id))]
			}),
			editing !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-col gap-3 rounded-2xl border border-dashed border-ihh-blue/40 p-3",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					setError(null);
					saveMailGroup({ data: {
						id: editing || void 0,
						name,
						members: members.map((member) => ({
							kind: member.kind,
							personId: member.personId
						}))
					} }).then(() => {
						setEditing(null);
						load();
					}).catch((caught) => setError(errorText$2(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Naam",
						value: name,
						onChange: (event) => setName(event.target.value),
						placeholder: "Bijvoorbeeld Secretariaat of Wiskunde"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm text-muted",
						children: ["Leerkrachten van een vak", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "h-10 rounded-xl border border-line bg-surface px-2 text-sm text-ink",
								value: subject,
								onChange: (event) => setSubject(event.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Kies een vak"
								}), subjects.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: item.name,
									children: item.name
								}, item.name))]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => {
									const chosen = subjects.find((item) => item.name === subject);
									if (!chosen) return;
									for (const teacher of chosen.teachers) addMember("teacher", teacher.id, teacher.name);
								},
								children: "Zet ze in de groep"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm text-muted",
						children: ["Iemand zoeken", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: query,
							onChange: (event) => setQuery(event.target.value),
							placeholder: "Naam",
							className: "mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink"
						})]
					}),
					matches.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "rounded-xl border border-line",
						children: matches.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-ihh-blue-soft",
							onClick: () => {
								addMember(person.kind, person.id, person.name);
								setQuery("");
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: person.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted",
								children: person.detail
							})]
						}) }, `${person.kind}-${person.id}`))
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex flex-wrap gap-2",
						children: members.map((member) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "rounded-full bg-ihh-blue-soft px-3 py-1 text-xs font-medium text-ihh-blue",
							onClick: () => setMembers((current) => current.filter((item) => !(item.kind === member.kind && item.personId === member.personId))),
							children: [member.name, " ×"]
						}) }, `${member.kind}-${member.personId}`))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								loading: busy,
								children: "Bewaren"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => setEditing(null),
								children: "Sluiten"
							}),
							editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => {
									setBusy(true);
									removeMailGroup({ data: editing }).then(() => {
										setEditing(null);
										load();
									}).catch((caught) => setError(errorText$2(caught))).finally(() => setBusy(false));
								},
								children: "Groep wissen"
							}) : null
						]
					})
				]
			}) : null
		]
	});
}
function ClassLists({ classes, classId, onClass, onRefresh }) {
	const chosen = classes.find((item) => item.id === classId) ?? classes[0] ?? null;
	if (!chosen) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 rounded-2xl border border-line bg-page p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm font-medium",
					children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "mt-1 block h-10 rounded-xl border border-line bg-surface px-2 font-normal",
						value: chosen.id,
						onChange: (event) => onClass(event.target.value),
						children: classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: item.id,
							children: item.name
						}, item.id))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => onRefresh(chosen.id),
						children: "Mailgroepen van deze klas"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => onRefresh("all"),
						children: "Alle klassen"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-semibold",
					children: ["Leerkrachten · ", chosen.teachers.length]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 text-sm",
					children: chosen.teachers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-muted",
						children: "Nog niemand gekoppeld aan deze klas."
					}) : chosen.teachers.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: person.name }, person.id))
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-semibold",
					children: ["Leerlingen · ", chosen.students.length]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 max-h-48 overflow-auto text-sm",
					children: chosen.students.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-muted",
						children: "Geen leerlingen in deze klas."
					}) : chosen.students.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: person.name }, person.id))
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted",
				children: "De knop ververst alle automatische groepen: klas, vak, jaar en graad. Eigen groepen blijven staan. Bestaande mails ook."
			})
		]
	});
}
function errorText$1(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function YearPanel() {
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [className, setClassName] = (0, import_react.useState)("");
	const [grade, setGrade] = (0, import_react.useState)("");
	const [first, setFirst] = (0, import_react.useState)("");
	const [last, setLast] = (0, import_react.useState)("");
	const [number, setNumber] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [classId, setClassId] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)(false);
	function load() {
		getYearDesk().then(setDesk).catch((caught) => setError(errorText$1(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	if (!desk) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ok",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Twee schooljaren naast elkaar"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Leerlingen en ouders blijven het lopende jaar zien: punten, agenda, rapporten en afwezigheden. Hier zet je het volgende jaar klaar. Pas als je het start, schuift het oude jaar naar het archief. Het wordt niet gewist."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 grid gap-3 sm:grid-cols-3",
						onSubmit: (event) => {
							event.preventDefault();
							const form = new FormData(event.currentTarget);
							saveYearLabels({ data: {
								openLabel: String(form.get("openLabel") ?? ""),
								openStart: String(form.get("openStart") ?? ""),
								openEnd: String(form.get("openEnd") ?? ""),
								nextLabel: String(form.get("nextLabel") ?? ""),
								nextStart: String(form.get("nextStart") ?? ""),
								nextEnd: String(form.get("nextEnd") ?? "")
							} }).then(load).catch((caught) => setError(errorText$1(caught)));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								name: "openLabel",
								label: "Lopend jaar",
								defaultValue: desk.open.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								name: "openStart",
								label: "Begint",
								type: "date",
								defaultValue: desk.open.startsOn
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								name: "openEnd",
								label: "Eindigt",
								type: "date",
								defaultValue: desk.open.endsOn
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								name: "nextLabel",
								label: "Volgend jaar",
								defaultValue: desk.next.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								name: "nextStart",
								label: "Begint",
								type: "date",
								defaultValue: desk.next.startsOn
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								name: "nextEnd",
								label: "Eindigt",
								type: "date",
								defaultValue: desk.next.endsOn
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:col-span-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									variant: "outline",
									children: "Datums bewaren"
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm text-muted",
						children: [
							"Nu live: ",
							desk.open.classes,
							" klassen, ",
							desk.open.students,
							" leerlingen."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-semibold",
						children: ["Klassen voor ", desk.next.label]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 flex flex-wrap items-end gap-2",
						onSubmit: (event) => {
							event.preventDefault();
							saveNextClass({ data: {
								name: className,
								grade
							} }).then(() => {
								setClassName("");
								setGrade("");
								load();
							}).catch((caught) => setError(errorText$1(caught)));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Klas",
								value: className,
								onChange: (event) => setClassName(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Graad",
								value: grade,
								onChange: (event) => setGrade(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								children: "Klas toevoegen"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex flex-col gap-1",
						children: desk.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between rounded-xl bg-page px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								item.name,
								item.grade ? ` · graad ${item.grade}` : "",
								" · ",
								item.count,
								" leerlingen"
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-ihh-orange",
								onClick: () => deleteNextClass({ data: item.id }).then(load).catch((caught) => setError(errorText$1(caught))),
								children: "Wis"
							})]
						}, item.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-semibold",
						children: ["Leerlingen voor ", desk.next.label]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Een leerling die al bestaat (zelfde nummer of naam) houdt later zijn punten en dossiers. Nieuwe namen worden pas een account als het jaar start."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 grid gap-2 sm:grid-cols-2",
						onSubmit: (event) => {
							event.preventDefault();
							saveNextStudent({ data: {
								firstName: first,
								lastName: last,
								number,
								email,
								classId
							} }).then(() => {
								setFirst("");
								setLast("");
								setNumber("");
								setEmail("");
								load();
							}).catch((caught) => setError(errorText$1(caught)));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Voornaam",
								value: first,
								onChange: (event) => setFirst(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Achternaam",
								value: last,
								onChange: (event) => setLast(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Leerlingnummer",
								value: number,
								onChange: (event) => setNumber(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "E-mail",
								value: email,
								onChange: (event) => setEmail(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex flex-col gap-1.5 text-sm font-medium sm:col-span-2",
								children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: classId,
									onChange: (event) => setClassId(event.target.value),
									className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Kies een klas"
									}), desk.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: item.id,
										children: item.name
									}, item.id))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								children: "Leerling toevoegen"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-3 block text-sm font-medium",
						children: ["CSV met voornaam, achternaam en klas", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							accept: ".csv,text/csv",
							className: "mt-1 block text-sm font-normal",
							onChange: (event) => {
								const file = event.target.files?.[0];
								if (!file) return;
								file.text().then((text) => importNextStudents({ data: text })).then((message) => {
									setNote(message);
									load();
								}).catch((caught) => setError(errorText$1(caught)));
							}
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex max-h-64 flex-col gap-1 overflow-auto",
						children: desk.students.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between rounded-xl px-2 py-1 text-sm hover:bg-page",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								item.lastName,
								" ",
								item.firstName,
								" · ",
								desk.classes.find((klas) => klas.id === item.classId)?.name ?? "zonder klas"
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-ihh-orange",
								onClick: () => deleteNextStudent({ data: item.id }).then(load).catch((caught) => setError(errorText$1(caught))),
								children: "Wis"
							})]
						}, item.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-ihh-orange/40 bg-ihh-orange-soft p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Schooljaar starten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm",
						children: "Het lopende jaar wordt een archief. Leerlingen en ouders openen het via Vorig schooljaar. Het rooster van het nieuwe jaar laad je daarna opnieuw via Untis. Punten van het oude jaar blijven bij de leerling."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-3 flex items-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: confirm,
								onChange: (event) => setConfirm(event.target.checked)
							}),
							"Ik start ",
							desk.next.label,
							". ",
							desk.open.label,
							" blijft inkijkbaar."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						className: "mt-3",
						type: "button",
						disabled: !confirm,
						onClick: () => {
							startNextYear().then((message) => {
								setNote(message);
								setConfirm(false);
								load();
							}).catch((caught) => setError(errorText$1(caught)));
						},
						children: ["Start ", desk.next.label]
					})
				]
			})
		]
	});
}
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function ProfielPage() {
	const { isPending } = useCurrentUserState();
	const [desk, setDesk] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfielSkeleton, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: desk ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-6xl px-3 pt-4 sm:px-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-sm font-medium text-ihh-blue",
				onClick: () => setDesk(false),
				children: "Terug naar mijn profiel"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminDesk, {})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MyProfile, { onOpenAdmin: () => setDesk(true) })
	}) });
}
function SignedOut() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-4 px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
				children: "Profiel"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan. De administratie is alleen voor beheerders."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/profiel" })
			})
		]
	});
}
function ProfielSkeleton() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-48 animate-pulse rounded-xl bg-chip" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-6 h-64 animate-pulse rounded-2xl bg-chip" })]
	});
}
function AdminDesk() {
	const [tab, setTab] = (0, import_react.useState)("leerlingen");
	const [tick, setTick] = (0, import_react.useState)(0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-6xl flex-col gap-5 px-3 py-5 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Profiel"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-1 flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-semibold tracking-tight",
						children: "Administratie"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "blue",
						children: "Beheerder"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					role: "tablist",
					"aria-label": "Administratie",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "leerlingen",
							onClick: () => setTab("leerlingen"),
							className: `h-10 rounded-xl px-4 text-sm font-semibold ${tab === "leerlingen" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`,
							children: "Leerlingen"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "leerkrachten",
							onClick: () => setTab("leerkrachten"),
							className: `h-10 rounded-xl px-4 text-sm font-semibold ${tab === "leerkrachten" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`,
							children: "Leerkrachten"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "titularissen",
							onClick: () => setTab("titularissen"),
							className: `h-10 rounded-xl px-4 text-sm font-semibold ${tab === "titularissen" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`,
							children: "Titularissen"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "rapporten",
							onClick: () => setTab("rapporten"),
							className: `h-10 rounded-xl px-4 text-sm font-semibold ${tab === "rapporten" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`,
							children: "Rapporten"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "schooljaar",
							onClick: () => setTab("schooljaar"),
							className: `h-10 rounded-xl px-4 text-sm font-semibold ${tab === "schooljaar" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`,
							children: "Schooljaar"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "links",
							onClick: () => setTab("links"),
							className: `h-10 rounded-xl px-4 text-sm font-semibold ${tab === "links" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`,
							children: "Links"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "groepen",
							onClick: () => setTab("groepen"),
							className: `h-10 rounded-xl px-4 text-sm font-semibold ${tab === "groepen" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`,
							children: "Mailgroepen"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "rechten",
							onClick: () => setTab("rechten"),
							className: `h-10 rounded-xl px-4 text-sm font-semibold ${tab === "rechten" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`,
							children: "Rechten"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "toolbox",
							onClick: () => setTab("toolbox"),
							className: `h-10 rounded-xl px-4 text-sm font-semibold ${tab === "toolbox" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`,
							children: "Toolbox"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "beveiliging",
							onClick: () => setTab("beveiliging"),
							className: `h-10 rounded-xl px-4 text-sm font-semibold ${tab === "beveiliging" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface text-ink"}`,
							children: "Beveiliging"
						})
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoPanel, { onChanged: () => setTick((value) => value + 1) }),
			tab === "leerlingen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeerlingenAdmin, {}, tick) : tab === "leerkrachten" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeerkrachtenAdmin, {}, tick) : tab === "titularissen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TitularissenAdmin, {}, tick) : tab === "rapporten" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RapportAdmin, {}, tick) : tab === "schooljaar" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YearPanel, {}) : tab === "links" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinksAdmin, {}, tick) : tab === "groepen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailGroupsAdmin, {}, tick) : tab === "rechten" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffAccessPanel, {}, tick) : tab === "toolbox" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolboxPanel, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecurityPanel, {})
		]
	});
}
function LinksAdmin() {
	const [links, setLinks] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	function load() {
		getStartDashboard().then((data) => setLinks(data.links)).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Links"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 mb-4 max-w-2xl text-sm text-muted",
				children: "Voeg een naam en een adres toe, of schrap een link. Aangevinkt staat die in het menu en op de startpagina. Een link die bij een kader hoort, schrap je niet hier: maak het adres leeg via het pennetje van dat kader."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-danger",
				role: "alert",
				children: error
			}) : null,
			links ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinksEditor, {
				links,
				onSaved: load
			}) : error ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" })
		]
	});
}
function LeerlingenAdmin() {
	const [roster, setRoster] = (0, import_react.useState)(null);
	const [selected, setSelected] = (0, import_react.useState)("all");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [classOpen, setClassOpen] = (0, import_react.useState)(false);
	const [className, setClassName] = (0, import_react.useState)("");
	const [studentOpen, setStudentOpen] = (0, import_react.useState)(null);
	const [importOpen, setImportOpen] = (0, import_react.useState)(null);
	const [removeClass, setRemoveClass] = (0, import_react.useState)(null);
	const [removeStudent, setRemoveStudent] = (0, import_react.useState)(null);
	const [poolQuery, setPoolQuery] = (0, import_react.useState)("");
	const [listQuery, setListQuery] = (0, import_react.useState)("");
	async function reload() {
		const next = await getRoster();
		setRoster(next);
		setSelected((current) => current !== "all" && !next.classes.some((item) => item.id === current) ? "all" : current);
	}
	(0, import_react.useEffect)(() => {
		let active = true;
		getRoster().then((next) => {
			if (active) setRoster(next);
		}).catch((caught) => {
			if (active) setError(errorText(caught));
		});
		return () => {
			active = false;
		};
	}, []);
	async function run(action) {
		setBusy(true);
		setError(null);
		try {
			await action();
			await reload();
		} catch (caught) {
			setError(errorText(caught));
		} finally {
			setBusy(false);
		}
	}
	const listed = (0, import_react.useMemo)(() => {
		if (!roster) return [];
		const needle = listQuery.trim().toLowerCase();
		if (!needle) return roster.students;
		return roster.students.filter((student) => `${student.firstName} ${student.lastName} ${student.className ?? ""} ${student.studentNumber} ${student.parents.map((parent) => `${parent.name} ${parent.email}`).join(" ")}`.toLowerCase().includes(needle));
	}, [roster, listQuery]);
	const selectedClass = roster?.classes.find((item) => item.id === selected) ?? null;
	const inClass = roster?.students.filter((student) => student.classId === selected) ?? [];
	const pool = (0, import_react.useMemo)(() => {
		if (!roster || selected === "all") return [];
		const needle = poolQuery.trim().toLowerCase();
		return roster.students.filter((student) => {
			if (student.classId === selected) return false;
			const blob = `${student.firstName} ${student.lastName} ${student.className ?? ""}`.toLowerCase();
			return !needle || blob.includes(needle);
		});
	}, [
		roster,
		selected,
		poolQuery
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolFiles, { onDone: () => void reload() }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-2xl text-sm text-muted",
				children: "Maak eerst de klasmappen. Daarna zet je leerlingen erin, met de hand of via een bestand. Bij een leerling zie je ook de ouderprofielen."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger",
				role: "alert",
				children: error
			}) : null,
			!roster ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfielSkeleton, {}) : null,
			roster ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "rounded-2xl border border-line bg-surface p-3 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setSelected("all"),
							className: `flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold ${selected === "all" ? "bg-ihh-blue text-on-primary" : "hover:bg-ihh-blue-soft"}`,
							children: ["Alle leerlingen", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: selected === "all" ? "text-on-primary" : "text-muted",
								children: roster.students.length
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex items-center justify-between gap-2 px-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-semibold text-muted",
								children: "Klassen"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								leftIcon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
									className: "size-4",
									"aria-hidden": true
								}),
								onClick: () => setClassOpen(true),
								children: "Nieuwe klas"
							})]
						}),
						roster.classes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 px-1 text-sm text-muted",
							children: "Nog geen klasmappen."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 flex flex-col gap-2",
							children: roster.classes.map((schoolClass) => {
								const active = selected === schoolClass.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setSelected(schoolClass.id),
									className: "w-full text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `inline-block rounded-t-lg border border-b-0 px-2.5 py-0.5 text-xs font-semibold ${active ? "border-ihh-blue bg-ihh-blue text-on-primary" : "border-line bg-ihh-blue-soft text-ihh-blue"}`,
										children: "Klas"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `flex items-center justify-between rounded-2xl rounded-tl-none border px-3 py-2 ${active ? "border-ihh-blue bg-ihh-blue-soft" : "border-line bg-page"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-base font-semibold",
											children: schoolClass.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm text-muted",
											children: schoolClass.studentCount
										})]
									})]
								}) }, schoolClass.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-soft",
					children: selected === "all" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-semibold",
								children: "Alle leerlingen"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									leftIcon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
										className: "size-4",
										"aria-hidden": true
									}),
									onClick: () => document.getElementById("roster-file")?.click(),
									children: "Importeer"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									leftIcon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, {
										className: "size-4",
										"aria-hidden": true
									}),
									onClick: () => setStudentOpen("new"),
									children: "Leerling"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Zoek",
								value: listQuery,
								onChange: (event) => setListQuery(event.target.value),
								placeholder: "Naam, klas of nummer"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentList, {
							students: listed,
							empty: listQuery.trim() ? "Geen leerlingen met die zoekterm." : "Nog geen leerlingen. Voeg er een toe of importeer een CSV-bestand.",
							onEdit: setStudentOpen,
							onRemove: setRemoveStudent
						})
					] }) : selectedClass ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-semibold",
								children: selectedClass.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted",
								children: [inClass.length, " in deze klas"]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									leftIcon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, {
										className: "size-4",
										"aria-hidden": true
									}),
									onClick: () => setStudentOpen("new"),
									children: "Nieuwe leerling"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => setRemoveClass(selectedClass.id),
									children: "Klas verwijderen"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-5 text-sm font-semibold",
							children: "In deze klas"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentList, {
							students: inClass,
							empty: "Deze klas is nog leeg. Ken hieronder leerlingen toe.",
							onEdit: setStudentOpen,
							onRemove: setRemoveStudent,
							onUnassign: (student) => void run(() => assignStudent({ data: {
								studentId: student.id,
								classId: null
							} }))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-6 text-sm font-semibold",
							children: "Toekennen"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-2",
							label: "Zoek een leerling",
							value: poolQuery,
							onChange: (event) => setPoolQuery(event.target.value),
							placeholder: "Naam"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-3 flex max-h-80 flex-col gap-2 overflow-auto",
							children: [pool.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm text-muted",
								children: "Geen leerlingen buiten deze klas."
							}) : null, pool.map((student) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-sm font-semibold",
									children: [
										student.lastName,
										" ",
										student.firstName
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted",
									children: student.className ? `Zit in ${student.className}` : "Nog geen klas"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									loading: busy,
									onClick: () => void run(() => assignStudent({ data: {
										studentId: student.id,
										classId: selectedClass.id
									} })),
									children: student.className ? "Verplaats" : "Zet in klas"
								})]
							}, student.id))]
						})
					] }) : null
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: "roster-file",
				type: "file",
				accept: ".csv,text/csv",
				className: "sr-only",
				onChange: (event) => {
					const file = event.target.files?.[0];
					event.target.value = "";
					if (!file) return;
					parseRosterFile(file).then((parsed) => setImportOpen(parsed)).catch(() => setError("Het bestand kon niet gelezen worden."));
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: classOpen,
				onOpenChange: setClassOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "fixed top-24 left-1/2 z-50 w-[min(24rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-5 shadow-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "text-base font-semibold",
						children: "Nieuwe klasmap"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-4 flex flex-col gap-4",
						onSubmit: (event) => {
							event.preventDefault();
							run(async () => {
								const created = await createClass({ data: className });
								setClassName("");
								setClassOpen(false);
								setSelected(created.id);
							});
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Klas",
							value: className,
							onChange: (event) => setClassName(event.target.value),
							placeholder: "4HWA",
							required: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Map maken"
						})]
					})]
				})] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentDialog, {
				open: studentOpen,
				classes: roster?.classes ?? [],
				presetClassId: selected === "all" ? null : selected,
				busy,
				onClose: () => setStudentOpen(null),
				onSave: (input) => void run(async () => {
					await saveStudent({ data: input });
					setStudentOpen(null);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: importOpen !== null,
				onOpenChange: (open) => !open && setImportOpen(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "fixed top-16 left-1/2 z-50 max-h-[80vh] w-[min(40rem,calc(100%-1.5rem))] -translate-x-1/2 overflow-auto rounded-3xl border border-line bg-surface p-5 shadow-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "text-base font-semibold",
							children: "Importeren"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "mt-1 text-sm text-muted",
							children: "Kolommen: voornaam, achternaam, klas, leerlingnummer. Een nieuwe klas wordt een map."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-2 text-sm font-medium text-ihh-blue underline decoration-ihh-blue/30 underline-offset-2",
							onClick: () => {
								const blob = new Blob([rosterTemplate()], { type: "text/csv;charset=utf-8" });
								const url = URL.createObjectURL(blob);
								const link = document.createElement("a");
								link.href = url;
								link.download = "leerlingen.csv";
								link.click();
								URL.revokeObjectURL(url);
							},
							children: "Download een voorbeeldbestand"
						}),
						importOpen && importOpen.errors.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 list-disc pl-5 text-sm text-danger",
							children: importOpen.errors.slice(0, 8).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
						}) : null,
						importOpen && importOpen.rows.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-sm",
								children: [importOpen.rows.length, " leerlingen klaar."]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full min-w-[28rem] text-left text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "text-muted",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-1 pr-3 font-medium",
												children: "Naam"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-1 pr-3 font-medium",
												children: "Klas"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "py-1 font-medium",
												children: "Nummer"
											})
										]
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: importOpen.rows.slice(0, 8).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-t border-line",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
												className: "py-1 pr-3",
												children: [
													row.lastName,
													" ",
													row.firstName
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "py-1 pr-3",
												children: row.className || "—"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "py-1",
												children: row.studentNumber || "—"
											})
										]
									}, `${row.lastName}-${row.firstName}-${row.studentNumber}`)) })]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "mt-4",
								loading: busy,
								onClick: () => void run(async () => {
									await importStudents({ data: importOpen.rows });
									setImportOpen(null);
								}),
								children: "Importeer"
							})
						] }) : null
					]
				})] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confirm, {
				open: removeClass !== null,
				title: "Klas verwijderen?",
				body: "De map verdwijnt. Leerlingen blijven bestaan, maar zitten daarna in geen klas.",
				busy,
				onCancel: () => setRemoveClass(null),
				onConfirm: () => void run(async () => {
					if (removeClass) await deleteClass({ data: removeClass });
					setRemoveClass(null);
					setSelected("all");
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confirm, {
				open: removeStudent !== null,
				title: "Leerling verwijderen?",
				body: removeStudent ? `${removeStudent.firstName} ${removeStudent.lastName} verdwijnt uit de administratie.` : "",
				busy,
				onCancel: () => setRemoveStudent(null),
				onConfirm: () => void run(async () => {
					if (removeStudent) await deleteStudent({ data: removeStudent.id });
					setRemoveStudent(null);
				})
			})
		]
	});
}
function StudentList({ students, empty, onEdit, onRemove, onUnassign }) {
	if (students.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "mt-4 flex items-center gap-2 text-sm text-muted",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
			className: "size-4",
			"aria-hidden": true
		}), empty]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "mt-3 flex flex-col gap-2",
		children: students.map((student) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "min-w-0 flex-1 text-left",
				onClick: () => onEdit(student),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block truncate text-sm font-semibold",
						children: [
							student.lastName,
							" ",
							student.firstName
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block truncate text-xs text-muted",
						children: [
							student.className ?? "Geen klas",
							student.studentNumber ? ` · ${student.studentNumber}` : "",
							` · ${student.absentDays} ${student.absentDays === 1 ? "dag" : "dagen"} afwezig dit schooljaar`
						]
					}),
					student.parents.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block truncate text-xs text-muted",
						children: "Nog geen ouderprofiel"
					}) : student.parents.map((parent) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block truncate text-xs text-muted",
						children: [
							"Ouder: ",
							parent.name,
							" · ",
							parent.email
						]
					}, parent.slot))
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex shrink-0 gap-1",
				children: [
					onUnassign ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => onUnassign(student),
						children: "Uit klas"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "flex size-10 items-center justify-center rounded-xl hover:bg-ihh-blue-soft",
						"aria-label": "Wijzigen",
						onClick: () => onEdit(student),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
							className: "size-4",
							"aria-hidden": true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "flex size-10 items-center justify-center rounded-xl text-danger hover:bg-danger-soft",
						"aria-label": "Verwijderen",
						onClick: () => onRemove(student),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
							className: "size-4",
							"aria-hidden": true
						})
					})
				]
			})]
		}, student.id))
	});
}
function StudentDialog({ open, classes, presetClassId, busy, onClose, onSave }) {
	const editing = open && open !== "new" ? open : null;
	const [firstName, setFirstName] = (0, import_react.useState)("");
	const [lastName, setLastName] = (0, import_react.useState)("");
	const [studentNumber, setStudentNumber] = (0, import_react.useState)("");
	const [classId, setClassId] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setFirstName(editing?.firstName ?? "");
		setLastName(editing?.lastName ?? "");
		setStudentNumber(editing?.studentNumber ?? "");
		setClassId(editing?.classId ?? presetClassId ?? "");
		setEmail(editing?.email ?? "");
	}, [
		open,
		editing,
		presetClassId
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: open !== null,
		onOpenChange: (next) => !next && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed top-20 left-1/2 z-50 w-[min(26rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-5 shadow-card",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "text-base font-semibold",
				children: editing ? "Leerling wijzigen" : "Leerling toevoegen"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					onSave({
						id: editing?.id,
						firstName,
						lastName,
						studentNumber,
						classId: classId || null,
						email
					});
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Voornaam",
						value: firstName,
						onChange: (event) => setFirstName(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Achternaam",
						value: lastName,
						onChange: (event) => setLastName(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Leerlingnummer",
						value: studentNumber,
						onChange: (event) => setStudentNumber(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "E-mail van de leerling",
						type: "email",
						value: email,
						onChange: (event) => setEmail(event.target.value),
						hint: "Hiermee meldt de leerling zich aan en vult zelf de ouderaccounts in."
					}),
					editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-page px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold",
							children: "Ouderprofielen"
						}), editing.parents.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: "Nog geen ouder. De leerling vult die in via het eigen profiel."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-1 flex flex-col gap-1",
							children: editing.parents.map((parent) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-sm",
								children: [parent.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [" · ", parent.email]
								})]
							}, parent.slot))
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: classId,
							onChange: (event) => setClassId(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-3 text-sm font-normal focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Nog geen klas"
							}), classes.map((schoolClass) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: schoolClass.id,
								children: schoolClass.name
							}, schoolClass.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: "Bewaren"
					})
				]
			})]
		})] })
	});
}
function Confirm({ open, title, body, busy, onCancel, onConfirm }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (next) => !next && onCancel(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed top-28 left-1/2 z-50 w-[min(24rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-5 shadow-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "text-base font-semibold",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: onCancel,
						children: "Annuleren"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						loading: busy,
						onClick: onConfirm,
						children: "Verwijderen"
					})]
				})
			]
		})] })
	});
}
var SplitComponent = ProfielPage;
//#endregion
export { SplitComponent as component };
