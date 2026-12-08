import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { G as KeyRound, I as Mail, Q as GraduationCap, Tt as Bell, V as Link2, Y as House, a as UserPlus, at as FileText, bt as CalendarRange, c as Target, f as Shield, h as Settings, i as UserRound, k as Monitor, n as Wrench, nt as FolderPlus, o as Upload, r as Users, s as Trash2, v as ScrollText, w as Pencil, wt as BookOpen, y as School } from "../_libs/lucide-react.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { i as cn, n as DateField, r as Input, t as Button } from "./input-BRNOis38.mjs";
import { S as useNavigate, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { a as getPasswordDue, c as setFirstPassword, i as getJoinDesk, n as denyJoin, t as allowJoin } from "./api-CX7WGCOf.mjs";
import { r as clearStaffMfa, s as listMfaStaff } from "./api-xb0ZIJsp.mjs";
import { t as passwordProblem } from "./password-rules-BZc6sMRP.mjs";
import { _ as saveMailGroup, h as removeMailGroup, i as getMailGroupDesk, m as refreshClassGroups, n as getDirectory } from "./api-1GfibQGQ.mjs";
import { a as normalizeKind } from "./calc-CKUP2mai.mjs";
import { n as changePassword } from "./client-DF0Z2VKi.mjs";
import { C as saveSchoolCard, E as saveStudentPhoto, S as saveProfile, T as saveSmartschoolSettings, _ as noteOwnPassword, d as getSmartschoolSettings, g as listPasswordMails, k as wipePassword, l as getSchoolCard, m as listAccessPeople, n as OutlookSignIn, o as getMailLink, s as getMyAccount, t as HeadingMark, w as saveSettings, x as saveMailLink } from "./outlook-sign-in-CQ8kfMwK.mjs";
import { a as DialogOverlay, i as DialogDescription, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { A as setCalculatorOpen, F as useCurrentUserState, N as setView, O as saveMicrosoftSettings, a as SchoolMailCard, d as getMicrosoftSettings, g as getViewState, h as getSchoolSwitches, i as PlatformShell, n as MfaSetup, o as SignInGate, t as MfaReminder } from "./shell-CzPkhMOJ.mjs";
import { t as getStartDashboard } from "./api-DLgBpT86.mjs";
import { d as saveClassDesk, l as prepareReports, m as saveReportLayout, n as ReportSheet, o as getReportHome, t as ReportRelease } from "./sheet-CmA5oPqf.mjs";
import { t as HelpNote } from "./help-note-B1i3o52t.mjs";
import { a as getYearDesk, c as saveNextClass, d as startNextYear, l as saveNextStudent, n as deleteNextClass, o as importNextStudents, r as deleteNextStudent, s as placeNextStudent, t as carryLiveYear, u as saveYearLabels } from "./api-zhCok046.mjs";
import { s as LinksEditor } from "./editor-TcJgnxCt.mjs";
import { n as GuardianPicker } from "./guardians-Cc2-p7N2.mjs";
import { i as GoalsDesk } from "./panel-C90j7ct0.mjs";
import { t as deleteAssessment } from "./api-BLYdwpX_.mjs";
import { n as RoomsAdmin } from "./page-RDcY1hZ5.mjs";
import { T as importUntis } from "./router-DY2J-1D2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profiel-page-Cpe0A26l.js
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
function rosterDuplicateWarnings(rows) {
	const warnings = [];
	const numbers = /* @__PURE__ */ new Map();
	const names = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const label = `${row.firstName} ${row.lastName}`.trim();
		if (row.studentNumber) {
			const previous = numbers.get(row.studentNumber);
			if (previous && previous !== label) warnings.push(`Leerlingnummer ${row.studentNumber} staat bij ${previous} en bij ${label}.`);
			numbers.set(row.studentNumber, label);
		}
		const key = `${row.firstName}|${row.lastName}|${row.className}`.toLowerCase();
		const current = names.get(key);
		names.set(key, {
			label: `${label}${row.className ? ` in ${row.className}` : ""}`,
			count: (current?.count ?? 0) + 1
		});
	}
	for (const item of names.values()) if (item.count > 1) warnings.push(`${item.label} staat ${item.count} keer in het bestand.`);
	return warnings;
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
var deleteTeachers = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((ids) => {
	if (!Array.isArray(ids) || ids.length === 0 || ids.length > 1e3) throw new Error("Kies minstens één leerkracht.");
	return [...new Set(ids.map((id) => cleanId(id, "Leerkracht")))];
}).handler(createSsrRpc("6aa6fa856276f13134fb3b9fca19ff3dd7c2000e042c98cef06a8a061be9452c"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("9a280d31e5d07df234a01c72364d51b7e98e857769d82d0a2c6dcfeff84f347f"));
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
function errorText$14(error) {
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
function splitCsv(text) {
	const first = text.split(/\r?\n/).find((line) => line.trim()) ?? "";
	const delimiter = (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ";" : ",";
	return text.replace(/^\uFEFF/, "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, "")));
}
function SchoolFiles({ onDone }) {
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function read(file) {
		const lower = file.name.toLowerCase();
		if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) throw new Error("Excel wordt niet meer ingelezen. Sla het bestand op als CSV.");
		const text = await file.text();
		const header = text.split(/\r?\n/).find((line) => line.trim()) ?? "";
		const kind = lower.endsWith(".xml") ? "rooster" : kindOf(header);
		if (kind === "leerlingen") {
			const parsed = await parseRosterFile(file);
			const warnings = rosterDuplicateWarnings(parsed.rows);
			setPreview({
				title: "Leerlingen",
				summary: `${parsed.rows.length} leerlingen klaar om over te nemen. Nog niets is bewaard.`,
				lines: parsed.rows.slice(0, 8).map((row) => `${row.lastName} ${row.firstName} · ${row.className || "geen klas"}${row.studentNumber ? ` · ${row.studentNumber}` : ""}`),
				errors: parsed.errors,
				warnings,
				run: async () => {
					if (parsed.rows.length === 0) throw new Error(parsed.errors[0] ?? "Geen leerlingen om over te nemen.");
					const result = await importStudents({ data: parsed.rows });
					return `${result.created} nieuwe leerlingen, ${result.updated} bijgewerkt, ${result.classesCreated} nieuwe klassen.`;
				}
			});
			return;
		}
		if (kind === "leerkrachten") {
			const body = splitCsv(text).slice(1);
			setPreview({
				title: "Leerkrachten",
				summary: `${body.length} lijnen klaar. Dezelfde persoon in twee klassen is normaal. Nog niets is bewaard.`,
				lines: body.slice(0, 8).map((row) => row.filter(Boolean).slice(0, 4).join(" · ")),
				errors: body.length === 0 ? ["Geen leerkrachten in dit bestand."] : [],
				warnings: teacherWarnings(body),
				run: async () => {
					const result = await importTeachers({ data: text });
					return `${result.teachers} lijnen verwerkt, ${result.links} vakken aan een klas gekoppeld.`;
				}
			});
			return;
		}
		if (kind === "rooster") {
			const body = (lower.endsWith(".xml") ? [] : splitCsv(text)).slice(1);
			setPreview({
				title: "Rooster",
				summary: lower.endsWith(".xml") ? "Untis-bestand klaar. Nog niets is bewaard." : `${body.length} lesuren klaar. Nog niets is bewaard.`,
				lines: body.slice(0, 8).map((row) => row.filter(Boolean).slice(0, 5).join(" · ")),
				errors: [],
				warnings: slotWarnings(body),
				run: async () => {
					const result = await importUntis({ data: text });
					return `${result.imported} lesuren in ${result.classes} klassen.`;
				}
			});
			return;
		}
		throw new Error("Dit bestand herken ik niet. Gebruik de kolommen van leerlingen, leerkrachten of het rooster.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-dashed border-ihh-blue/40 bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Bestand inlezen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Kies een CSV. Je ziet eerst een voorbeeld, de fouten en de dubbels. Pas daarna neem je het over. Excel sla je eerst op als CSV."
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
						setError(null);
						setMessage(null);
						read(file).catch((caught) => setError(errorText$14(caught)));
					}
				})]
			}),
			preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 rounded-xl border border-line bg-page p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: preview.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm",
						children: preview.summary
					}),
					preview.lines.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 text-sm text-muted",
						children: preview.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
					}) : null,
					preview.errors.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 list-disc pl-5 text-sm text-danger",
						children: preview.errors.slice(0, 8).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
					}) : null,
					preview.warnings.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 list-disc pl-5 text-sm text-ihh-orange-ink",
						children: preview.warnings.slice(0, 8).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							loading: busy,
							disabled: preview.errors.length > 0 && preview.lines.length === 0,
							onClick: () => {
								setBusy(true);
								setError(null);
								preview.run().then(async (done) => {
									await refreshClassGroups({ data: "all" }).catch(() => void 0);
									setMessage(done);
									setPreview(null);
									onDone?.();
								}).catch((caught) => setError(errorText$14(caught))).finally(() => setBusy(false));
							},
							children: "Overnemen"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setPreview(null),
							children: "Annuleren"
						})]
					})
				]
			}) : null,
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
function teacherWarnings(rows) {
	const seen = /* @__PURE__ */ new Map();
	const warnings = [];
	for (const row of rows) {
		const email = (row[2] ?? "").trim().toLowerCase();
		const name = `${row[0] ?? ""} ${row[1] ?? ""}`.trim();
		if (!email) continue;
		const previous = seen.get(email);
		if (previous && previous !== name) warnings.push(`${email} hoort bij ${previous} en bij ${name}.`);
		if (!previous) seen.set(email, name);
	}
	return warnings;
}
function slotWarnings(rows) {
	const seen = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const key = `${row[0] ?? ""}|${row[4] ?? ""}|${row[5] ?? ""}`.toLowerCase();
		if (!row[0] || !row[4] || !row[5]) continue;
		seen.set(key, (seen.get(key) ?? 0) + 1);
	}
	const warnings = [];
	for (const [key, count] of seen) if (count > 1) {
		const [className, day, period] = key.split("|");
		warnings.push(`${className} heeft ${count} keer ${day} uur ${period}.`);
	}
	return warnings;
}
var schoolDefault = {
	mail: true,
	tasks: true,
	tests: true,
	pupil: true,
	grades: true,
	quietOn: true,
	quietFrom: "21:00",
	quietUntil: "07:00"
};
function clock(value, fallback) {
	const text = typeof value === "string" ? value.trim() : "";
	if (!text) return fallback;
	return /^([01]\d|2[0-3]):[0-5]\d$/.test(text) ? text : fallback;
}
function cleanChoice(input, fallback) {
	const from = clock(input?.quietFrom, fallback.quietFrom);
	const until = clock(input?.quietUntil, fallback.quietUntil);
	return {
		mail: input?.mail !== false,
		tasks: input?.tasks !== false,
		tests: input?.tests !== false,
		pupil: input?.pupil !== false,
		grades: input?.grades !== false,
		quietOn: input?.quietOn === true && from !== until,
		quietFrom: from,
		quietUntil: until
	};
}
var getNoticeDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("53a2833c0059d8512bdbad339b81ccd79506b4511cac1dca0f8fbd5b46423ad1"));
var saveMyNotices = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => cleanChoice(input, schoolDefault)).handler(createSsrRpc("1e7e841977d2a6d474d89ca0f668a61d38377ca8aae9b80ea42e2130fa0a9b02"));
var saveSchoolNotices = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => cleanChoice(input, schoolDefault)).handler(createSsrRpc("3653ed6b11aa4bdd5299233106212c63970270d729c84a549f6b514cfd206b4e"));
function errorText$13(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
var rows = [
	{
		key: "mail",
		label: "Nieuwe mail"
	},
	{
		key: "tasks",
		label: "Nieuwe taak"
	},
	{
		key: "tests",
		label: "Nieuwe toets"
	},
	{
		key: "pupil",
		label: "Notitie enkel voor een leerling"
	},
	{
		key: "grades",
		label: "Nieuw punt"
	}
];
function Form({ value, school, title, lead, onSave }) {
	const [choice, setChoice] = (0, import_react.useState)(value);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => setChoice(value), [value]);
	function setFlag(key, on) {
		setChoice((current) => ({
			...current,
			[key]: on
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			setError(null);
			setNote(null);
			onSave(choice).then(() => setNote("Meldingen bewaard.")).catch((caught) => setError(errorText$13(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: lead
			}),
			rows.map((row) => {
				const blocked = school ? school[row.key] === false : false;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							className: "size-4 accent-ihh-blue",
							checked: !blocked && choice[row.key] === true,
							disabled: blocked,
							onChange: (event) => setFlag(row.key, event.target.checked)
						}),
						row.label,
						blocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: "De school stuurt dit niet."
						}) : null
					]
				}, row.key);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-center gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					className: "size-4 accent-ihh-blue",
					checked: choice.quietOn,
					onChange: (event) => setFlag("quietOn", event.target.checked)
				}), school ? "Eigen niet-storen-uren" : "Niet storen"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm font-medium",
					children: ["Van", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "time",
						value: choice.quietFrom,
						onChange: (event) => setChoice((current) => ({
							...current,
							quietFrom: event.target.value
						})),
						className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm font-medium",
					children: ["Tot", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "time",
						value: choice.quietUntil,
						onChange: (event) => setChoice((current) => ({
							...current,
							quietUntil: event.target.value
						})),
						className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: school ? `Zonder eigen uren gelden die van de school: ${school.quietOn ? `${school.quietFrom}–${school.quietUntil}` : "geen"}. Een mail in die uren vertrekt pas daarna.` : "Standaard 21:00 tot 07:00. Een mail in die uren vertrekt pas daarna, niet midden in de nacht."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ok",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "Meldingen bewaren"
			})
		]
	});
}
function NoticeCenter() {
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getNoticeDesk().then(setDesk).catch((caught) => setError(errorText$13(caught)));
	}, []);
	if (!desk) return error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-danger",
		children: error
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Form, {
		value: desk.mine,
		school: desk.school,
		title: "Meldingscentrum",
		lead: "Kies zelf waarvoor je een mail wil. De school kan een soort ook helemaal uitzetten.",
		onSave: async (next) => {
			await saveMyNotices({ data: next });
			setDesk((current) => current ? {
				...current,
				mine: next
			} : current);
		}
	});
}
function NoticeSchoolPanel() {
	const [choice, setChoice] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getNoticeDesk().then((desk) => setChoice(desk.school)).catch((caught) => setError(errorText$13(caught)));
	}, []);
	if (!choice) return error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-danger",
		children: error
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Form, {
		value: choice,
		title: "Controlescherm meldingen",
		lead: "Dit geldt voor de hele school. Staat een soort uit, dan krijgt niemand die mail, ook al staat die bij de persoon aan.",
		onSave: async (next) => {
			await saveSchoolNotices({ data: next });
			setChoice(next);
		}
	});
}
function errorText$12(error) {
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
	const [picked, setPicked] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [bulkOpen, setBulkOpen] = (0, import_react.useState)(false);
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
			if (active) setError(errorText$12(caught));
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
			setError(errorText$12(caught));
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
	const visibleIds = visible.map((item) => item.id);
	const allVisible = visibleIds.length > 0 && visibleIds.every((id) => picked.has(id));
	function toggleAll() {
		setPicked((current) => {
			const next = new Set(current);
			if (visibleIds.every((id) => next.has(id))) for (const id of visibleIds) next.delete(id);
			else for (const id of visibleIds) next.add(id);
			return next;
		});
	}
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
					className: "flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-soft lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)]",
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									label: "Zoek",
									value: query,
									onChange: (event) => setQuery(event.target.value),
									placeholder: "Naam, klas of vak"
								}),
								query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-muted",
									children: [visible.length, " resultaten"]
								}) : null,
								visible.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-2 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: allVisible,
											onChange: toggleAll,
											"aria-label": "Alles in deze lijst selecteren"
										}), "Alles in deze lijst"]
									}), picked.size > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => setBulkOpen(true),
										children: ["Verwijder ", picked.size]
									}) : null]
								}) : null
							]
						}),
						visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted",
							children: "Nog geen leerkrachten."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-y-contain",
							children: visible.map((item) => {
								const active = item.id === selected;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										className: "mt-3",
										checked: picked.has(item.id),
										"aria-label": `${item.lastName} ${item.firstName} selecteren`,
										onChange: () => setPicked((current) => {
											const next = new Set(current);
											if (next.has(item.id)) next.delete(item.id);
											else next.add(item.id);
											return next;
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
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
									})]
								}, item.id);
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
				body: "Het account, de berichten, de bijlagen en de persoonlijke to do's verdwijnen. Een rooster, een klas, een rapport of oudercontact blijft staan. Hangt de leerkracht daar nog aan, dan stopt het wissen.",
				busy,
				onCancel: () => setRemoveTeacherId(null),
				onConfirm: () => void run(async () => {
					if (removeTeacherId) await deleteTeacher({ data: removeTeacherId });
					setPicked((current) => {
						const next = new Set(current);
						if (removeTeacherId) next.delete(removeTeacherId);
						return next;
					});
					setRemoveTeacherId(null);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Confirm$1, {
				open: bulkOpen,
				title: picked.size === 1 ? "1 leerkracht verwijderen?" : `${picked.size} leerkrachten verwijderen?`,
				body: "Dit gebeurt in één keer. Accounts, berichten, bijlagen en persoonlijke to do's verdwijnen. Roosters, klassen, rapporten en oudercontact blijven. Hangt iemand daar nog aan, dan wordt niemand gewist.",
				busy,
				onCancel: () => setBulkOpen(false),
				onConfirm: () => void run(async () => {
					await deleteTeachers({ data: [...picked] });
					setPicked(/* @__PURE__ */ new Set());
					setBulkOpen(false);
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
function errorText$11(error) {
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
					} }).then(setMail).catch((caught) => setError(errorText$11(caught))).finally(() => setBusy(false));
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
		reload().catch((caught) => setError(errorText$11(caught)));
	}, []);
	const filtered = (0, import_react.useMemo)(() => {
		const needle = query.trim().toLowerCase();
		return needle ? people.filter((person) => `${person.name} ${person.email} ${person.detail}`.toLowerCase().includes(needle)) : people;
	}, [people, query]);
	const shown = filtered.slice(0, 12);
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
				placeholder: "Naam, klas of e-mail"
			}),
			query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted",
				children: [
					filtered.length,
					" resultaten",
					filtered.length > 12 ? ", de eerste 12 staan hier" : ""
				]
			}) : null,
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
								}).catch((caught) => setError(errorText$11(caught))).finally(() => setBusy(false));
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
					} }).then(() => reload()).then(() => setPassword("")).catch((caught) => setError(errorText$11(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold sm:col-span-2",
						children: "Mailserver"
					}),
					link && !host.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-xl bg-ihh-orange/15 px-3 py-2 text-sm text-ihh-orange-ink sm:col-span-2",
						children: "De mailserver is nog leeg. Welkomstmails en wachtwoordcodes vertrekken niet. Ze blijven hier staan tot je de SMTP van de school invult."
					}) : null,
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
	const [parents, setParents] = (0, import_react.useState)([]);
	const [studentId, setStudentId] = (0, import_react.useState)("");
	const [teacherId, setTeacherId] = (0, import_react.useState)("");
	const [parentId, setParentId] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		getViewState().then((state) => {
			setStudents(state.students);
			setTeachers(state.teachers);
			setParents(state.parents);
			setStudentId(state.students[0]?.id ?? "");
			setTeacherId(state.teachers[0]?.id ?? "");
			setParentId(state.parents[0]?.id ?? "");
		}).catch(() => setError("De lijst kon niet geladen worden."));
	}, []);
	function open(kind) {
		const id = kind === "student" ? studentId : kind === "teacher" ? teacherId : parentId;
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
	function labelOf(person) {
		if (!person.detail) return person.name;
		if (person.detail.startsWith(person.name) || person.name.includes(person.detail)) return person.detail;
		return `${person.name} · ${person.detail}`;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "min-w-0 max-w-full overflow-x-clip rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Bekijk de site als"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Zolang je meekijkt, blijft een oranje balk staan met de rol en een knop om te stoppen. Agenda, punten en rapport volgen die persoon. Het postvak blijft van jou."
			}),
			students.length === 0 && teachers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Er staan nog geen leerlingen of leerkrachten. Zet eerst de voorbeeldschool in de administratie."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 flex-col gap-2 rounded-xl border border-line p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								htmlFor: "view-student",
								children: "Leerling"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "view-student",
								value: studentId,
								onChange: (event) => setStudentId(event.target.value),
								className: "h-11 w-full min-w-0 max-w-full rounded-xl border border-line bg-surface px-3 text-base font-normal sm:text-sm",
								children: students.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: person.id,
									children: labelOf(person)
								}, person.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								className: "w-full",
								loading: busy,
								disabled: !studentId,
								onClick: () => open("student"),
								children: "Als leerling"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 flex-col gap-2 rounded-xl border border-line p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								htmlFor: "view-teacher",
								children: "Leerkracht"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "view-teacher",
								value: teacherId,
								onChange: (event) => setTeacherId(event.target.value),
								className: "h-11 w-full min-w-0 max-w-full rounded-xl border border-line bg-surface px-3 text-base font-normal sm:text-sm",
								children: teachers.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: person.id,
									children: labelOf(person)
								}, person.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								className: "w-full",
								loading: busy,
								disabled: !teacherId,
								onClick: () => open("teacher"),
								children: "Als leerkracht"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 flex-col gap-2 rounded-xl border border-line p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								htmlFor: "view-parent",
								children: "Ouder"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "view-parent",
								value: parentId,
								onChange: (event) => setParentId(event.target.value),
								className: "h-11 w-full min-w-0 max-w-full rounded-xl border border-line bg-surface px-3 text-base font-normal sm:text-sm",
								children: parents.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Nog geen ouder"
								}) : parents.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: person.id,
									children: labelOf(person)
								}, person.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								className: "w-full",
								loading: busy,
								disabled: !parentId,
								onClick: () => open("parent"),
								children: "Als ouder"
							})
						]
					})
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null
		]
	});
}
function errorText$10(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function roleLabel(account) {
	if (account.viewing?.kind === "student" || account.role === "student") return "Leerling";
	if (account.viewing?.kind === "parent" || account.role === "parent") return "Ouder";
	if (account.viewing?.kind === "teacher" || account.role === "teacher") return "Leerkracht";
	if (account.duty === "secretariaat") return "Secretariaat";
	if (account.duty === "directie") return "Directie";
	if (account.role === "admin") return "Beheerder";
	return "Account";
}
function readPhoto(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Die foto kan ik niet lezen."));
		reader.onload = () => {
			const image = new Image();
			image.onerror = () => reject(/* @__PURE__ */ new Error("Die foto kan ik niet lezen."));
			image.onload = () => {
				const scale = Math.min(1, 480 / Math.max(image.width, image.height));
				const canvas = document.createElement("canvas");
				canvas.width = Math.max(1, Math.round(image.width * scale));
				canvas.height = Math.max(1, Math.round(image.height * scale));
				const context = canvas.getContext("2d");
				if (!context) {
					reject(/* @__PURE__ */ new Error("Die foto kan ik niet lezen."));
					return;
				}
				context.drawImage(image, 0, 0, canvas.width, canvas.height);
				resolve(canvas.toDataURL("image/jpeg", .82));
			};
			image.src = String(reader.result);
		};
		reader.readAsDataURL(file);
	});
}
function MyProfile() {
	const [account, setAccount] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [tick, setTick] = (0, import_react.useState)(0);
	const [part, setPart] = (0, import_react.useState)("gegevens");
	(0, import_react.useEffect)(() => {
		let active = true;
		getMyAccount().then((next) => {
			if (active) setAccount(next);
		}).catch((caught) => {
			if (active) setError(errorText$10(caught));
		});
		return () => {
			active = false;
		};
	}, [tick]);
	(0, import_react.useEffect)(() => {
		if (window.location.hash === "#tweestaps") setPart("aanmelden");
	}, [account?.email]);
	if (!account) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-3xl px-4 py-6",
		children: error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-danger",
			children: error
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" })
	});
	const viewing = account.viewing;
	const ownAdmin = account.role === "admin" && !viewing;
	const tabs = ownAdmin ? [
		["gegevens", "Gegevens"],
		["aanmelden", "Aanmelden"],
		["school", "School"]
	] : [["gegevens", "Gegevens"], ["aanmelden", "Aanmelden"]];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-4 overflow-x-clip px-3 py-5 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-ihh-blue",
							children: "Profiel"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
							icon: UserRound,
							className: "text-xl sm:text-2xl",
							children: viewing ? `Profiel van ${account.name}` : "Mijn profiel"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: viewing ? "Je bekijkt iemand anders. Het postvak blijft van jouw account." : ownAdmin ? "Gegevens, aanmelden en de school staan apart." : "Gegevens en aanmelden staan apart."
						})
					]
				}), ownAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/admin/$tab",
					params: { tab: "leerlingen" },
					className: "inline-flex h-11 w-full items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold sm:w-auto",
					children: "Naar de administratie"
				}) : null]
			}),
			viewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rounded-xl border border-ihh-orange/40 bg-ihh-orange-soft px-3 py-2 text-sm text-ihh-orange-ink",
				children: [
					"Je bekijkt ",
					viewing.name,
					". De oranje balk bovenaan blijft staan tot je stopt."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `grid gap-1 rounded-2xl bg-chip p-1 ${ownAdmin ? "grid-cols-3" : "grid-cols-2"}`,
				role: "tablist",
				"aria-label": "Profiel",
				children: tabs.map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "tab",
					"aria-selected": part === id,
					onClick: () => setPart(id),
					className: `inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold ${part === id ? "bg-surface text-ink shadow-soft" : "text-muted"}`,
					children: [id === "gegevens" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, {
						className: "size-4",
						"aria-hidden": true
					}) : id === "aanmelden" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, {
						className: "size-4",
						"aria-hidden": true
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(School, {
						className: "size-4",
						"aria-hidden": true
					}), label]
				}, id))
			}),
			viewing || part === "gegevens" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileCard, {
				account,
				onSaved: () => setTick((value) => value + 1)
			}) : null,
			!viewing && part === "gegevens" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeCenter, {}) : null,
			!viewing && part === "aanmelden" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordForm, {}) : null,
			!viewing && part === "aanmelden" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolMailCard, {}) : null,
			!viewing && part === "aanmelden" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MfaSetup, {}) : null,
			viewing && account.personId && account.personKind ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-semibold",
						children: ["Wachtwoord van ", account.name]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Iemand anders zijn wachtwoord wissen doe je hier, of onder Administratie bij Beveiliging."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WipeBox, { person: {
						kind: account.personKind,
						id: account.personId,
						name: account.name,
						email: account.email
					} })
				]
			}) : null,
			viewing?.kind === "parent" && account.children[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Als ouder"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: [
							account.children.length > 1 ? "Kinderen: " : "Kind: ",
							account.children.map((child) => `${child.name}${child.className ? ` · ${child.className}` : ""}`).join(", "),
							".",
							account.children.length > 1 ? " Wissel van kind met de knoppen bovenaan." : "",
							" Een afspraak vanuit dit voorbeeld wordt niet bewaard."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/oudercontact",
							className: "inline-flex h-10 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
							children: "Oudercontact bekijken"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/rapporten",
							search: {
								period: "",
								classes: "",
								afdruk: ""
							},
							className: "inline-flex h-10 items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold",
							children: "Rapport bekijken"
						})]
					})
				]
			}) : null,
			ownAdmin && part === "school" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ViewAs, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolForm, {})] }) : null
		]
	});
}
function ProfileCard({ account, onSaved }) {
	const [firstName, setFirstName] = (0, import_react.useState)(account.firstName);
	const [lastName, setLastName] = (0, import_react.useState)(account.lastName);
	const [phone, setPhone] = (0, import_react.useState)(account.phone);
	const [language, setLanguage] = (0, import_react.useState)(account.language);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [note, setNote] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const locked = account.viewing?.kind === "parent";
	(0, import_react.useEffect)(() => {
		setFirstName(account.firstName);
		setLastName(account.lastName);
		setPhone(account.phone);
		setLanguage(account.language);
	}, [account]);
	const initials = `${account.firstName.slice(0, 1)}${account.lastName.slice(0, 1)}`.toUpperCase() || account.name.slice(0, 1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "min-w-0 max-w-full overflow-x-clip rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative size-20 overflow-hidden rounded-full bg-ihh-blue-soft",
					children: account.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: account.photo,
						alt: "",
						className: "size-full object-cover"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex size-full items-center justify-center text-xl font-semibold text-ihh-blue",
						children: initials
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-lg font-semibold",
									children: account.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "blue",
									children: roleLabel(account)
								}),
								account.className ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm text-muted",
									children: account.className
								}) : null
							]
						}),
						account.code ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: ["Code ", account.code]
						}) : null,
						!locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-2 inline-flex h-9 cursor-pointer items-center text-sm font-medium text-ihh-blue",
							children: ["Foto wijzigen", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: "image/jpeg,image/png,image/webp",
								className: "sr-only",
								onChange: (event) => {
									const file = event.target.files?.[0];
									event.target.value = "";
									if (!file) return;
									setError(null);
									setBusy(true);
									readPhoto(file).then((data) => saveStudentPhoto({ data })).then(() => {
										setNote("Foto bewaard.");
										onSaved();
									}).catch((caught) => setError(errorText$10(caught))).finally(() => setBusy(false));
								}
							})]
						}) : null
					]
				})]
			}),
			account.assignments.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-wrap gap-2",
				children: account.assignments.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "rounded-full bg-chip px-3 py-1 text-xs",
					children: line
				}, line))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					if (locked) return;
					setBusy(true);
					setError(null);
					setNote(null);
					saveProfile({ data: {
						firstName,
						lastName,
						phone
					} }).then(() => saveSettings({ data: {
						phone,
						language,
						keepNotices: true
					} })).then(() => {
						setNote("Gegevens bewaard.");
						onSaved();
					}).catch((caught) => setError(errorText$10(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "E-mail",
						value: account.email,
						readOnly: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Voornaam",
							value: firstName,
							onChange: (event) => setFirstName(event.target.value),
							disabled: locked,
							required: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Achternaam",
							value: lastName,
							onChange: (event) => setLastName(event.target.value),
							disabled: locked
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Telefoon",
						value: phone,
						onChange: (event) => setPhone(event.target.value),
						disabled: locked
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Taal", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: language,
							disabled: locked,
							onChange: (event) => setLanguage(event.target.value),
							className: "h-11 w-full min-w-0 max-w-full rounded-xl border border-line bg-surface px-3 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "nl",
									children: "Nederlands"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "fr",
									children: "Frans"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "en",
									children: "Engels"
								})
							]
						})]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						children: error
					}) : null,
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-ok",
						children: note
					}) : null,
					locked ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: "Gegevens bewaren"
					})
				]
			})
		]
	});
}
function PasswordForm() {
	const [current, setCurrent] = (0, import_react.useState)("");
	const [next, setNext] = (0, import_react.useState)("");
	const [again, setAgain] = (0, import_react.useState)("");
	const [first, setFirst] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getPasswordDue().then((result) => setFirst(result.due)).catch(() => setFirst(false));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card",
		onSubmit: (event) => {
			event.preventDefault();
			const problem = passwordProblem(next);
			if (problem) {
				setError(problem);
				return;
			}
			if (next !== again) {
				setError("De twee nieuwe wachtwoorden verschillen.");
				return;
			}
			setBusy(true);
			setError(null);
			setNote(null);
			(first ? setFirstPassword({ data: next }).then(() => void 0) : changePassword(current, next).then(() => noteOwnPassword())).then(() => {
				setCurrent("");
				setNext("");
				setAgain("");
				setFirst(false);
				setNote("Wachtwoord bewaard. Outlook en Smartschool blijven ook werken.");
			}).catch((caught) => setError(errorText$10(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Wachtwoord"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: first ? "Je meldt nu aan via Outlook of Smartschool. Een eigen wachtwoord is niet verplicht. Je kan er hier toch een kiezen." : "Kies een nieuw wachtwoord voor Klopt. Aanmelden via Outlook of Smartschool blijft werken."
			}),
			first ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Huidig wachtwoord",
				type: "password",
				value: current,
				onChange: (event) => setCurrent(event.target.value),
				autoComplete: "current-password",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Nieuw wachtwoord",
				type: "password",
				value: next,
				onChange: (event) => setNext(event.target.value),
				autoComplete: "new-password",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Herhaal",
				type: "password",
				value: again,
				onChange: (event) => setAgain(event.target.value),
				autoComplete: "new-password",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Minstens 10 tekens, met een letter en een cijfer."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ok",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				variant: "secondary",
				loading: busy,
				children: "Wachtwoord bewaren"
			})
		]
	});
}
function SchoolForm() {
	const [card, setCard] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getSchoolCard().then(setCard).catch((caught) => setError(errorText$10(caught)));
	}, []);
	if (!card) return error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-danger",
		children: error
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			setError(null);
			setNote(null);
			saveSchoolCard({ data: card }).then(() => setNote("School bewaard.")).catch((caught) => setError(errorText$10(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Schoolgegevens"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Naam, adres, telefoon en website van de school."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Naam",
				value: card.name,
				onChange: (event) => setCard({
					...card,
					name: event.target.value
				}),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Adres",
				value: card.address,
				onChange: (event) => setCard({
					...card,
					address: event.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Telefoon",
				value: card.phone,
				onChange: (event) => setCard({
					...card,
					phone: event.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Website",
				value: card.website,
				onChange: (event) => setCard({
					...card,
					website: event.target.value
				})
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ok",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "School bewaren"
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
	const [confirm, setConfirm] = (0, import_react.useState)(null);
	const [typed, setTyped] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		getDemoState().then((state) => setLoaded(state.loaded)).catch(() => setLoaded(false));
	}, [message]);
	function run() {
		if (typed !== "WISSEN" || !confirm) return;
		const action = confirm;
		setBusy(action);
		setError(null);
		(action === "load" ? loadDemoSchool() : wipeDemoSchool()).then((result) => {
			if (action === "load" && "students" in result) setMessage(`${result.students} leerlingen in ${result.classes} klassen, ${result.teachers} leerkrachten, ${result.slots} roosteruren en vijf toetsen per klas staan klaar.`);
			else if ("removed" in result) setMessage(result.removed > 0 ? "De voorbeeldschool is gewist. Echte klassen blijven staan." : "Er stond geen voorbeelddata.");
			setConfirm(null);
			setTyped("");
			onChanged();
		}).catch((caught) => setError(caught instanceof Error ? caught.message : "Dat lukte niet.")).finally(() => setBusy(null));
	}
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
					children: "Voorbeeld zetten voegt testgegevens toe: tien klassen, vijftig leerlingen, twintig leerkrachten, een weekrooster en vijf toetsen per klas. Dat zijn geen echte leerlingen. Alles draagt het kenmerk voorbeeld. Klassen die je zelf maakte blijven staan."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						disabled: confirm !== null,
						onClick: () => {
							setConfirm("load");
							setTyped("");
							setError(null);
						},
						children: loaded ? "Voorbeeld opnieuw zetten" : "Voorbeeld zetten"
					}), loaded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						disabled: confirm !== null,
						onClick: () => {
							setConfirm("wipe");
							setTyped("");
							setError(null);
						},
						children: "Voorbeeld wissen"
					}) : null]
				})]
			}),
			confirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex flex-col gap-3 rounded-xl border border-ihh-orange/40 bg-surface p-3",
				onSubmit: (event) => {
					event.preventDefault();
					run();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							confirm === "wipe" ? "Alleen de voorbeeldschool verdwijnt. Klassen die je zelf maakte blijven staan." : "De voorbeeldschool wordt gezet of vervangen. Klassen die je zelf maakte blijven staan.",
							" ",
							"Typ WISSEN om te bevestigen."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Bevestiging",
						value: typed,
						onChange: (event) => setTyped(event.target.value),
						autoComplete: "off",
						placeholder: "WISSEN"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy !== null,
							disabled: typed !== "WISSEN",
							children: "Bevestigen"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => {
								setConfirm(null);
								setTyped("");
							},
							children: "Annuleren"
						})]
					})
				]
			}) : null,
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
function errorText$9(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function RapportAdmin() {
	const [home, setHome] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	function load() {
		getReportHome().then(setHome).catch((caught) => setError(errorText$9(caught)));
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportRelease, {}),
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
		getReportHome().then(setHome).catch((caught) => setError(errorText$9(caught)));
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherSelect$1, {
				label: "Titularis 1",
				value: tutorA,
				teachers,
				onChange: setTutorA
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherSelect$1, {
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
					} }).catch((caught) => onError(errorText$9(caught))).finally(() => setBusy(false));
				},
				children: "Bewaren"
			})
		]
	});
}
function TeacherSelect$1({ label, value, teachers, onChange }) {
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
	if (file.type !== "image/png" && file.type !== "image/jpeg" && file.type !== "image/webp") return Promise.reject(/* @__PURE__ */ new Error("Het logo moet een PNG-, JPEG- of WebP-afbeelding zijn."));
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
			saveReportLayout({ data: form }).then(onSaved).catch((caught) => onError(errorText$9(caught))).finally(() => setBusy(false));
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
										accept: "image/png,image/jpeg,image/webp",
										className: "text-sm",
										onChange: (event) => {
											const file = event.target.files?.[0];
											event.target.value = "";
											if (!file) return;
											readLogo(file).then((logo) => set("logo", logo)).catch((caught) => onError(errorText$9(caught)));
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
	afwezig: "Afwezigheden",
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
	absences: {
		unexcused: 4,
		excused: 2,
		late: 1
	},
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Klassenraad: de titularis. De naam onder de handtekening ook." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Afwezigheden: lesuren uit Aanwezigheden binnen de start- en einddatum van de periode. Ongewettigd, gewettigd (Z, B of R) en te laat." })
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
						} }).then((result) => onDone(`${result.students} rapporten klaargezet, ${result.comments} vakcommentaren.`)).catch((caught) => onError(errorText$9(caught))).finally(() => setBusy(false));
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
function plain$1(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function hostOf(value) {
	const host = plain$1(value, 160).replace(/\/+$/, "");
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
	username: plain$1(input.username, 80),
	password: plain$1(input.password, 120),
	every: everyOf(input.every)
})).handler(createSsrRpc("c93bf6649818001ec793dd1156f5c2ec6b403ea874a564502f896523f41b0608"));
var syncToolbox = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("624c7414f5b6ea69647f37f52921ea88a3f530b56252eaa7851d63da3992f2e8"));
var syncToolboxFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((text) => {
	if (typeof text !== "string" || text.length < 2 || text.length > 2e6) throw new Error("Het bestand is leeg of te groot.");
	return text;
}).handler(createSsrRpc("4a771238bf0e5c2ffcd6ee89021e1d90baadca8dc87760748574cd823f9b61aa"));
var runDueToolboxSync = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("ea2ceb7c9e6440be158a0959aecd8000708a045cc093f4fb7d55a5a57dc70e0b"));
function errorText$8(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function MicrosoftForm() {
	const [tenant, setTenant] = (0, import_react.useState)("");
	const [clientId, setClientId] = (0, import_react.useState)("");
	const [secret, setSecret] = (0, import_react.useState)("");
	const [enabled, setEnabled] = (0, import_react.useState)(false);
	const [sharepoint, setSharepoint] = (0, import_react.useState)("");
	const [teams, setTeams] = (0, import_react.useState)("");
	const [hasSecret, setHasSecret] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const redirect = typeof window === "undefined" ? "" : `${window.location.origin}/api/microsoft/callback`;
	(0, import_react.useEffect)(() => {
		getMicrosoftSettings().then((next) => {
			setTenant(next.tenant);
			setClientId(next.clientId);
			setEnabled(next.enabled);
			setSharepoint(next.sharepoint);
			setTeams(next.teams);
			setHasSecret(next.hasSecret);
		}).catch((caught) => setError(errorText$8(caught)));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-4 border-t border-line pt-4",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			setSaved(false);
			setError(null);
			saveMicrosoftSettings({ data: {
				tenant,
				clientId,
				secret,
				enabled,
				sharepoint,
				teams
			} }).then(() => getMicrosoftSettings()).then((next) => {
				setHasSecret(next.hasSecret);
				setSharepoint(next.sharepoint);
				setTeams(next.teams);
				setSecret("");
				setSaved(true);
			}).catch((caught) => setError(errorText$8(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold",
				children: "Microsoft 365"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Leerkrachten en leerlingen melden aan met hun schoolaccount. Het wachtwoord van Klopt blijft werken, ook voor de beheerder. Wie via Microsoft binnenkomt, slaat de mailcode en de extra authenticator over. Microsoft zelf kan die extra controle al vragen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "mt-2 list-decimal pl-5 text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Maak in Entra ID een app-registratie voor Klopt." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Zet deze omleidings-URL erbij: ", redirect || "/api/microsoft/callback"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Vul hier de directory-id, de application-id en het clientgeheim in. Zet daarna de knop aan." })
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-ok",
				children: "Bewaard. De knop Aanmelden via Outlook staat op het aanmeldscherm."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Directory-id (tenant)",
						value: tenant,
						onChange: (event) => setTenant(event.target.value),
						placeholder: "organizations of een id"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Application-id",
						value: clientId,
						onChange: (event) => setClientId(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: hasSecret ? "Nieuw geheim (leeg laat het oude staan)" : "Clientgeheim",
						type: "password",
						value: secret,
						onChange: (event) => setSecret(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 self-end text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: enabled,
							onChange: (event) => setEnabled(event.target.checked)
						}), "Aanmelden met Microsoft 365"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "SharePoint",
						value: sharepoint,
						onChange: (event) => setSharepoint(event.target.value),
						placeholder: "https://school.sharepoint.com/sites/Leerlingen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Teams",
						value: teams,
						onChange: (event) => setTeams(event.target.value),
						placeholder: "https://teams.microsoft.com"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Deze twee knoppen verschijnen op de startpagina en in het menu. SharePoint en Teams laten zich niet in Klopt plakken. Op een school-iPad die al bij Microsoft is aangemeld, opent de knop zonder nieuw wachtwoord. Wie nog nooit bij Microsoft zat, ziet één keer het Microsoft-scherm."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				className: "mt-3",
				loading: busy,
				children: "Microsoft bewaren"
			})
		]
	});
}
function errorText$7(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function SmartschoolForm() {
	const [platform, setPlatform] = (0, import_react.useState)("");
	const [clientId, setClientId] = (0, import_react.useState)("");
	const [secret, setSecret] = (0, import_react.useState)("");
	const [enabled, setEnabled] = (0, import_react.useState)(false);
	const [hasSecret, setHasSecret] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const redirect = typeof window === "undefined" ? "" : `${window.location.origin}/api/smartschool/callback`;
	(0, import_react.useEffect)(() => {
		getSmartschoolSettings().then((next) => {
			setPlatform(next.platform);
			setClientId(next.clientId);
			setEnabled(next.enabled);
			setHasSecret(next.hasSecret);
		}).catch((caught) => setError(errorText$7(caught)));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-4 border-t border-line pt-4",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			setSaved(false);
			setError(null);
			saveSmartschoolSettings({ data: {
				platform,
				clientId,
				secret,
				enabled
			} }).then(() => getSmartschoolSettings()).then((next) => {
				setHasSecret(next.hasSecret);
				setPlatform(next.platform);
				setSecret("");
				setSaved(true);
			}).catch((caught) => setError(errorText$7(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold",
				children: "Smartschool"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Leerlingen en leerkrachten kunnen aanmelden met hun Smartschool-account. De knop verschijnt pas als dit aan staat. Wie al in Klopt staat, komt meteen binnen. Wie niet gekend is, vult een aanvraag in."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "mt-2 list-decimal pl-5 text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Vraag bij Smartschool een client-id en een geheim, met de scopes userinfo en fulluserinfo." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Zet dit terugkeeradres exact in die aanvraag: ", redirect || "/api/smartschool/callback"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Vul hier het platformadres in, bijvoorbeeld school.smartschool.be. Zet daarna de knop aan." })
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-ok",
				children: "Bewaard. De knop Aanmelden met Smartschool staat op het aanmeldscherm als dit aan staat."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Platformadres",
						value: platform,
						onChange: (event) => setPlatform(event.target.value),
						placeholder: "school.smartschool.be"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Client-id",
						value: clientId,
						onChange: (event) => setClientId(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: hasSecret ? "Nieuw geheim (leeg laat het oude staan)" : "Clientgeheim",
						type: "password",
						value: secret,
						onChange: (event) => setSecret(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 self-end text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: enabled,
							onChange: (event) => setEnabled(event.target.checked)
						}), "Aanmelden met Smartschool"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				className: "mt-3",
				loading: busy,
				children: "Smartschool bewaren"
			})
		]
	});
}
function errorText$6(error) {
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
		}).catch((caught) => setError(errorText$6(caught)));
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HelpNote, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Toolbox leest Informat of Wisa en is de bron voor klassen en leerlingen. Klopt haalt die lijst op via de leerlingenkaarten-API. Punten, foto's en commentaar blijven van deze site." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "mt-2 list-decimal pl-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Vraag bij de Toolbox-helpdesk een API-gebruiker voor leerlingenkaarten." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Zet hier het https-adres van jullie Toolbox, die gebruiker en het wachtwoord." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Kies dagelijks of wekelijks. Bij het openen van dit scherm loopt een sync als de termijn voorbij is. Je kunt ook meteen synchroniseren." })
				]
			})] }),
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
					}).catch((caught) => setError(errorText$6(caught))).finally(() => setBusy(false));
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
								syncToolbox().then(setReport).catch((caught) => setError(errorText$6(caught))).finally(() => setBusy(false));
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
						file.text().then((text) => syncToolboxFile({ data: text })).then(setReport).catch((caught) => setError(errorText$6(caught)));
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
	const [staff, setStaff] = (0, import_react.useState)([]);
	const [lines, setLines] = (0, import_react.useState)([]);
	const [calculator, setCalculator] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	function reload() {
		return Promise.all([
			listMfaStaff(),
			getAuditLog(),
			getSchoolSwitches()
		]).then(([people, audit, switches]) => {
			setStaff(people);
			setLines(audit);
			setCalculator(switches.calculator);
		});
	}
	(0, import_react.useEffect)(() => {
		reload().catch((caught) => setError(errorText$6(caught)));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Beveiliging"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HelpNote, {
				label: "Uitleg over accounts",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Zorgdossiers van minderjarigen horen op een server die de directie of de DPO goedkeurt. Zet dat vast vóór er echte dossiers in staan." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-2 flex flex-col gap-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "De startpagina blijft open zonder aanmelden. Daar staan mededelingen en schoolinfo, geen dossiers of punten." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Leerkrachten en het secretariaat bevestigen hun schoolmail. Microsoft 365 telt als bevestigd adres. Leerlingen en ouders krijgen geen extra verificatieplicht." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Leerkrachten, het secretariaat en beheerders stellen een authenticator in. Ze blijven aangemeld. Punten, zorg, rapporten en beheer blijven dicht tot dat klaar is. De code blijft 4 uur geldig op dit toestel." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Bij het aanzetten krijg je 8 herstelcodes. Schrijf ze op papier. Elk werkt één keer. Zonder telefoon en zonder codes zet een andere beheerder de authenticator uit." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Een notitie of afspraak in het leerlingvolgsysteem ziet de leerling, tenzij je Intern houden aanvinkt. Dan zien enkel de auteur, het zorgteam en de directie die." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Rapporten voor leerlingen en ouders verschijnen pas als de periode gepubliceerd is." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Wachtwoorden van accounts, de mailserver en Toolbox worden versleuteld bewaard. Een wijziging meldt andere sessies af. Wissen van iemand anders stuurt een mail met een code; jij ziet het nieuwe wachtwoord niet." })
					]
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-3 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold",
					children: "Rekentoestel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: calculator ? "Zichtbaar voor leerlingen en leerkrachten." : "Uit voor iedereen. De knop en de pagina zijn verborgen."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: calculator ? "outline" : "primary",
					onClick: () => {
						setCalculatorOpen({ data: !calculator }).then((saved) => setCalculator(saved.calculator)).catch((caught) => setError(errorText$6(caught)));
					},
					children: calculator ? "Uitzetten" : "Aanzetten"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "De authenticator is verplicht. Zelf uitzetten kan niet. Een andere beheerder zet ze hier uit als telefoon en herstelcodes weg zijn."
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
									clearStaffMfa({ data: person.userId }).then(reload).catch((caught) => setError(errorText$6(caught)));
								},
								children: "Uitzetten"
							})]
						}, person.userId))
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordDesk, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicrosoftForm, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmartschoolForm, {}),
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
function errorText$5(error) {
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
		listStaffAccess().then(setPeople).catch((caught) => setError(errorText$5(caught)));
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
							removeStaffAccess({ data: person.userId }).then(load).catch((caught) => setError(errorText$5(caught))).finally(() => setBusy(false));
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
					}).catch((caught) => setError(errorText$5(caught))).finally(() => setBusy(false));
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
function groupKind(id) {
	return /^(klas|vak|jaar|graad)-/.test(id) ? "Automatisch" : "Handmatig";
}
function errorText$4(error) {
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
		}).catch((caught) => setError(errorText$4(caught)));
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
					refreshClassGroups({ data: id }).then(() => load()).catch((caught) => setError(errorText$4(caught))).finally(() => setBusy(false));
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-4 flex flex-col gap-2",
				children: [groups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-muted",
					children: "Nog geen groepen."
				}) : null, groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: group.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted",
								children: [
									groupKind(group.id),
									" · ",
									group.members.length,
									" ",
									group.members.length === 1 ? "lid" : "leden"
								]
							}),
							group.members.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted",
								children: [group.members.slice(0, 12).map((member) => member.name).join(", "), group.members.length > 12 ? ` en ${group.members.length - 12} anderen` : ""]
							}) : null
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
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
					}).catch((caught) => setError(errorText$4(caught))).finally(() => setBusy(false));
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
							placeholder: "Naam, klas of vak",
							className: "mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink"
						})]
					}),
					query.trim().length >= 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [matches.length, " resultaten"]
					}) : null,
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
									}).catch((caught) => setError(errorText$4(caught))).finally(() => setBusy(false));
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
function errorText$3(error) {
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
	const [fullList, setFullList] = (0, import_react.useState)(false);
	const [confirm, setConfirm] = (0, import_react.useState)(false);
	function load() {
		getYearDesk().then(setDesk).catch((caught) => setError(errorText$3(caught)));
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "grid gap-2 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Step, {
						n: 1,
						title: "Jaar en datums",
						done: Boolean(desk.open.startsOn && desk.next.startsOn),
						detail: `${desk.open.label} loopt nog. ${desk.next.label} zet je hieronder klaar.`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Step, {
						n: 2,
						title: "Klassen",
						done: desk.classes.length > 0,
						detail: desk.classes.length ? `${desk.classes.length} klassen voor ${desk.next.label}.` : "Neem de klassen van dit jaar over, of voeg er een toe."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Step, {
						n: 3,
						title: "Leerlingen",
						done: desk.students.length > 0 && desk.unplaced === 0,
						detail: desk.students.length ? `${desk.returning} gaan mee, ${desk.fresh} zijn nieuw${desk.unplaced ? `, ${desk.unplaced} zonder klas` : ""}.` : "Nog niemand in de voorbereiding."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Step, {
						n: 4,
						title: "Leerkrachten en documenten",
						done: true,
						detail: `${desk.teachers} leerkrachten blijven. Hun vak, titularisschap en documenten gaan mee met de klas.`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Step, {
						n: 5,
						title: "Wie geen klas heeft, vertrekt",
						done: desk.students.length > 0,
						detail: desk.students.length ? `${desk.unplaced} zonder klas. Die blijven nog 3 weken en gaan dan van school.` : "Eerst de leerlingen overnemen."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Step, {
						n: 6,
						title: "Starten",
						done: false,
						detail: "Daarna laad je het Untis-rooster. Mailgroepen van de nieuwe klassen worden dan ook gezet."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "1. Twee schooljaren naast elkaar"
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
							} }).then(load).catch((caught) => setError(errorText$3(caught)));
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
						children: ["2. Klassen voor ", desk.next.label]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Je hoeft de klassen niet opnieuw te typen. Overnemen zet elke klas van dit jaar klaar, met dezelfde naam. Daarna kan je er nog een bijmaken of een naam wijzigen."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "secondary",
						onClick: () => {
							carryLiveYear().then((message) => {
								setNote(message);
								load();
							}).catch((caught) => setError(errorText$3(caught)));
						},
						children: "Klassen en leerlingen overnemen"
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
							}).catch((caught) => setError(errorText$3(caught)));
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
								" leerlingen",
								item.carried ? " · overgenomen" : ""
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-ihh-orange",
								onClick: () => deleteNextClass({ data: item.id }).then(load).catch((caught) => setError(errorText$3(caught))),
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
						children: ["3. Leerlingen voor ", desk.next.label]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Twee manieren, en je mag ze samen gebruiken. Lees een klaslijst in: iedereen op die lijst komt automatisch in de klas uit het bestand. Of zet daarna nog iemand met de hand op een andere klas, of op Geen volgende klas. Die blijft na de start nog 3 weken, zodat je een vergissing kan rechtzetten, en hoort daarna niet meer bij de actieve school."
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
							}).catch((caught) => setError(errorText$3(caught)));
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
						children: ["Klaslijst, CSV met voornaam, achternaam en klas. Leerlingnummer erbij is het zekerste.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							accept: ".csv,text/csv",
							className: "mt-1 block text-sm font-normal",
							onChange: (event) => {
								const file = event.target.files?.[0];
								event.target.value = "";
								if (!file) return;
								file.text().then((text) => importNextStudents({ data: {
									text,
									full: fullList
								} })).then((message) => {
									setNote(message);
									load();
								}).catch((caught) => setError(errorText$3(caught)));
							}
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-2 flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: fullList,
							onChange: (event) => setFullList(event.target.checked)
						}), "Dit is de volledige lijst. Wie er niet op staat, krijgt geen volgende klas."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex max-h-64 flex-col gap-1 overflow-auto",
						children: desk.students.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 rounded-xl px-2 py-1 text-sm hover:bg-page",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								item.lastName,
								" ",
								item.firstName
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: item.classId,
									onChange: (event) => placeNextStudent({ data: {
										id: item.id,
										classId: event.target.value
									} }).then(load).catch((caught) => setError(errorText$3(caught))),
									className: "h-9 rounded-lg border border-line bg-surface px-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Geen volgende klas"
									}), desk.classes.map((klas) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: klas.id,
										children: klas.name
									}, klas.id))]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-ihh-orange",
									onClick: () => deleteNextStudent({ data: item.id }).then(load).catch((caught) => setError(errorText$3(caught))),
									children: "Wis"
								})]
							})]
						}, item.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "4. Leerkrachten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: [
							"De ",
							desk.teachers,
							" leerkrachten, hun aanmelding en hun rechten blijven. Bij de start gaat per overgenomen klas mee: het vak van de leerkracht, de titularis, de puntenregel van die klas, en de documenten en links in het vak. Taken, toetsen en punten van dit jaar blijven in het archief en starten niet opnieuw. Het rooster laad je daarna opnieuw via Untis."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin/$tab",
						params: { tab: "leerkrachten" },
						className: "mt-2 inline-flex text-sm font-semibold text-ihh-blue",
						children: "Naar leerkrachten"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "5. Oud-leerlingen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Wie op Geen volgende klas staat, of wie je uit deze lijst wist, blijft na de start nog 3 weken zichtbaar bij de leerlingen. Daarna hoort die niet meer bij de actieve klassen. Punten, rapport en documenten blijven in Vorig schooljaar. Zet je die in die 3 weken toch in een klas, dan blijft die op school."
					}),
					desk.students.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: "De lijst is nog leeg, dus dit aantal klopt nog niet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: desk.unplaced === 0 ? "Iedereen heeft een klas voor volgend jaar." : `${desk.unplaced} leerlingen hebben geen volgende klas. Die gaan 3 weken na de start van school${desk.leavingNames.length ? `: ${desk.leavingNames.join(", ")}` : ""}${desk.unplaced > desk.leavingNames.length ? " …" : ""}.`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Mailgroepen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Die hoef je niet met de hand te vullen. Bij de start maakt Klopt de groepen van klas, jaar en graad opnieuw uit de nieuwe klassen. Groepen die je zelf maakte, blijven staan. Leerkrachten komen in de klasgroep zodra het nieuwe rooster geladen is."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-ihh-orange/40 bg-ihh-orange-soft p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "6. Schooljaar starten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm",
						children: "Het lopende jaar wordt een archief. De nieuwe klassen, leerlingen, vakken en documenten zijn dan live. Daarna laad je het Untis-rooster en kijk je de rapportperiodes na."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-2 list-disc pl-5 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/planner",
								className: "font-semibold text-ihh-blue",
								children: "Agenda"
							}), ", onderaan Untis-rooster"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/$tab",
								params: { tab: "titularissen" },
								className: "font-semibold text-ihh-blue",
								children: "Klassen en titularissen"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/punten",
								search: {
									klas: "",
									vak: ""
								},
								className: "font-semibold text-ihh-blue",
								children: "Punten"
							}), ", een periode voor het nieuwe jaar"] })
						]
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
							" blijft inkijkbaar. ",
							desk.unplaced,
							" leerlingen zonder klas gaan na 3 weken van school."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						className: "mt-3",
						type: "button",
						disabled: !confirm || desk.classes.length === 0 || desk.students.length === 0,
						onClick: () => {
							startNextYear().then((message) => {
								setNote(message);
								setConfirm(false);
								load();
							}).catch((caught) => setError(errorText$3(caught)));
						},
						children: ["Start ", desk.next.label]
					}),
					desk.classes.length === 0 || desk.students.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: "Eerst klassen en leerlingen. Wie geen klas heeft, mag blijven staan."
					}) : null
				]
			})
		]
	});
}
function Step({ n, title, done, detail }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "rounded-2xl border border-line bg-surface px-3 py-3 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "font-semibold",
			children: [
				done ? "Klaar" : "Nog",
				" · ",
				n,
				". ",
				title
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-muted",
			children: detail
		})]
	});
}
var kinds = /* @__PURE__ */ new Set([
	"quiz",
	"synthesis",
	"task",
	"practice",
	"exam",
	"permanent",
	"test"
]);
function idOf(value, label) {
	if (typeof value !== "string" || value.length < 8 || value.length > 80) throw new Error(`${label} ontbreekt.`);
	return value;
}
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function iso(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Datum is ongeldig.");
	return value;
}
function optionalIso(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
function scoreOf(value) {
	if (value === null || value === void 0 || value === "") return null;
	const parsed = typeof value === "number" ? value : Number(String(value).replace(",", "."));
	if (!Number.isFinite(parsed)) return null;
	return Math.round(parsed * 10) / 10;
}
function ruleInput(input) {
	const dwShare = Math.round(Number(input.dwShare));
	if (!Number.isFinite(dwShare) || dwShare < 0 || dwShare > 100) throw new Error("Dagelijks werk moet tussen 0 en 100 procent liggen.");
	return {
		dwShare,
		noExam: Boolean(input.noExam),
		reportBase: Number(input.reportBase) === 100 ? 100 : 20,
		roundMode: input.roundMode === "up" || input.roundMode === "down" ? input.roundMode : "math",
		roundTo: input.roundTo === "whole" ? "whole" : "tenth"
	};
}
var listScoreBooks = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("ab99cc6f78a5fecc1f9431f65e31693feaa2a2f9e9151e566fd1bda1e085cbfc"));
var getScoreBookDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input?.classId, "Klas"),
	subjectId: idOf(input?.subjectId, "Vak")
})).handler(createSsrRpc("72dde1c796140d78023871cdf6a65dd6e728ca9d936f2b8c6d379178469f3e60"));
var createScoreBook = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const teacherIds = [...new Set((input.teacherIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))].slice(0, 8);
	if (teacherIds.length === 0) throw new Error("Koppel minstens één leerkracht.");
	return {
		classId: idOf(input.classId, "Klas"),
		subjectId: typeof input.subjectId === "string" && input.subjectId.length >= 8 ? input.subjectId : "",
		subjectName: plain(input.subjectName, 60),
		teacherIds
	};
}).handler(createSsrRpc("c5411abe1b7defbc55bdc3a85271a6381e1bda9ef96ad2e4b124377b528bf908"));
var linkBookTeacher = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak"),
	teacherId: idOf(input.teacherId, "Leerkracht")
})).handler(createSsrRpc("d8d3b5639704f74e642612862d15ada77e9066f433d85ad64b9341964c72b016"));
var unlinkBookTeacher = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak"),
	teacherId: idOf(input.teacherId, "Leerkracht")
})).handler(createSsrRpc("cfc16d30e8110346ace4c3e73117430882f8c0d0578f05204eb210ed6523c07d"));
var setBookOnReport = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak"),
	onReport: Boolean(input.onReport)
})).handler(createSsrRpc("da7b21fb2ebb8e690f75d0ca7e26d534ee9bc0e7dd7fc8e5aed7dd13dbcb21c9"));
var saveClassRule = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak"),
	...ruleInput(input)
})).handler(createSsrRpc("250867750fc8f75922adf8c507b995d75cbe9553895913c8a776fba3f905d118"));
var clearClassRule = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak")
})).handler(createSsrRpc("ad1566836bf958875afba2610edc598f94a6e8f105c249cbd91482bc30169ec9"));
var saveBookColumn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 120);
	if (title.length < 2) throw new Error("Geef de evaluatie een titel.");
	if (!kinds.has(input.kind)) throw new Error("Kies een soort evaluatie.");
	const maxScore = scoreOf(input.maxScore);
	const weight = scoreOf(input.weight);
	if (maxScore === null || maxScore <= 0 || maxScore > 1e3) throw new Error("Maximum moet tussen 1 en 1000 liggen.");
	if (weight === null || weight <= 0 || weight > 100) throw new Error("Weging moet tussen 0,1 en 100 liggen.");
	return {
		id: idOf(input.id, "Evaluatie"),
		title,
		kind: normalizeKind(input.kind),
		maxScore,
		weight,
		date: iso(input.date),
		visibleOn: optionalIso(input.visibleOn),
		classId: idOf(input.classId, "Klas"),
		periodId: idOf(input.periodId, "Periode"),
		subjectId: idOf(input.subjectId, "Vak")
	};
}).handler(createSsrRpc("c99586e742ed17a99bd11838ce0d357de0b3c94adddfff1980852dce576eb3b8"));
var copyBookColumns = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const targetClassIds = [...new Set((input.targetClassIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))].slice(0, 40);
	const columnIds = [...new Set((input.columnIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))].slice(0, 80);
	if (targetClassIds.length === 0 || columnIds.length === 0) throw new Error("Kies kolommen en minstens één klas.");
	return {
		classId: idOf(input.classId, "Klas"),
		subjectId: idOf(input.subjectId, "Vak"),
		periodId: idOf(input.periodId, "Periode"),
		targetClassIds,
		columnIds,
		linkTeachers: input.linkTeachers !== false
	};
}).handler(createSsrRpc("4d2951122d71287e63ca6def3c3fb38ca96ddcaa5846c3ba3bf477498e9ddf02"));
var carryPupilMarks = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	studentId: idOf(input.studentId, "Leerling"),
	toClassId: idOf(input.toClassId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak"),
	periodId: typeof input.periodId === "string" && input.periodId.length >= 8 ? input.periodId : ""
})).handler(createSsrRpc("8821554a50338e831661c72c08c6d0fe209bf5fb13d2712fd459c2e960879ba0"));
var carryClassMarks = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak")
})).handler(createSsrRpc("b0b8500e810dccf430951e986661f93b6236a87116609c8211442a0b2e1012b8"));
var mergeSubjects = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	keepId: idOf(input.keepId, "Vak"),
	dropId: idOf(input.dropId, "Vak"),
	confirmName: plain(input.confirmName, 60)
})).handler(createSsrRpc("f0a4d87cb9b2a39059372eae6fed11ea1d8cbc6aeddd9c9c6898962327c4ebf9"));
var kindLabel = {
	quiz: "Toets",
	synthesis: "Synthese",
	task: "Taak",
	practice: "Praktijk",
	exam: "Examen"
};
function errorText$2(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function selectClass(className = "") {
	return `h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm font-normal ${className}`;
}
function GradeBooksDesk() {
	const [home, setHome] = (0, import_react.useState)(null);
	const [classId, setClassId] = (0, import_react.useState)("");
	const [query, setQuery] = (0, import_react.useState)("");
	const [picked, setPicked] = (0, import_react.useState)("");
	const [detail, setDetail] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	const [making, setMaking] = (0, import_react.useState)(false);
	function loadList() {
		listScoreBooks().then(setHome).catch((caught) => setError(errorText$2(caught)));
	}
	function loadDetail(key = picked) {
		const [nextClass, nextSubject] = key.split("|");
		if (!nextClass || !nextSubject) return;
		getScoreBookDesk({ data: {
			classId: nextClass,
			subjectId: nextSubject
		} }).then(setDetail).catch((caught) => setError(errorText$2(caught)));
	}
	(0, import_react.useEffect)(() => {
		loadList();
	}, []);
	const books = (0, import_react.useMemo)(() => {
		const needle = query.trim().toLowerCase();
		return (home?.books ?? []).filter((book) => {
			if (classId && book.classId !== classId) return false;
			if (!needle) return true;
			const teachers = book.teachers.map((item) => item.name).join(" ");
			return `${book.className} ${book.subjectName} ${teachers}`.toLowerCase().includes(needle);
		});
	}, [
		home,
		classId,
		query
	]);
	const showList = classId !== "" || query.trim().length >= 2;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HelpNote, {
				label: "Wat kan je hier?",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Een puntenboek is één vak in één klas. Twee collega’s die je koppelt, vullen hetzelfde boek. De punten hangen aan de klas, niet aan een leerkracht." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1",
						children: "Staat een evaluatie op de verkeerde klas of periode, verplaats de kolom. Het rapport volgt dan vanzelf. Een leerling die van klas veranderde, neem je apart mee."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1",
						children: "Een vak kan voor één klas een andere rekenregel hebben, of helemaal van het rapport af. Samenvoegen gebruik je als hetzelfde vak twee keer in de lijst staat."
					})
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ok",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Boeken"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							onClick: () => setMaking((open) => !open),
							children: making ? "Sluiten" : "Nieuw puntenboek"
						})]
					}),
					making && home ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewBook, {
						home,
						onError: setError,
						onDone: (message, key) => {
							setNote(message);
							setMaking(false);
							setPicked(key);
							loadList();
							loadDetail(key);
						}
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid gap-2 sm:grid-cols-[12rem_1fr]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex flex-col gap-1 text-sm font-medium",
							children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: classId,
								onChange: (event) => setClassId(event.target.value),
								className: selectClass(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Kies een klas"
								}), (home?.classes ?? []).filter((item) => !item.closed).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: item.id,
									children: item.name
								}, item.id))]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Zoeken",
							value: query,
							onChange: (event) => setQuery(event.target.value),
							placeholder: "Klas, vak of leerkracht"
						})]
					}),
					query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted",
						children: [books.length, " resultaten"]
					}) : null,
					!showList ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: "Kies een klas, of zoek op vak of leerkracht."
					}) : books.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: "Geen puntenboek. Maak er een, of koppel het vak bij de leerkrachten."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex max-h-80 flex-col gap-1 overflow-auto",
						children: books.map((book) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookButton, {
							book,
							active: picked === `${book.classId}|${book.subjectId}`,
							onPick: () => {
								const key = `${book.classId}|${book.subjectId}`;
								setPicked(key);
								setNote(null);
								setError(null);
								loadDetail(key);
							}
						}) }, `${book.classId}|${book.subjectId}`))
					})
				]
			}),
			detail && picked === `${detail.classId}|${detail.subjectId}` ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookDesk, {
				detail,
				onError: setError,
				onNote: setNote,
				onReload: () => {
					loadList();
					loadDetail();
				}
			}) : null
		]
	});
}
function BookButton({ book, active, onPick }) {
	const names = book.teachers.map((item) => item.name).join(", ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: onPick,
		className: `flex w-full flex-col items-start gap-0.5 rounded-xl px-3 py-2 text-left ${active ? "bg-ihh-blue text-on-primary" : "hover:bg-ihh-blue-soft"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "text-sm font-semibold",
			children: [
				book.className,
				" · ",
				book.subjectName
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: `text-xs ${active ? "text-on-primary/80" : "text-muted"}`,
			children: [
				names || "Nog geen collega",
				" · ",
				book.columns,
				" ",
				book.columns === 1 ? "kolom" : "kolommen",
				book.onReport ? "" : " · niet op het rapport",
				book.ownRule ? " · eigen regel" : "",
				book.closed ? " · klas afgesloten" : ""
			]
		})]
	});
}
function NewBook({ home, onDone, onError }) {
	const [classId, setClassId] = (0, import_react.useState)("");
	const [subjectId, setSubjectId] = (0, import_react.useState)("");
	const [subjectName, setSubjectName] = (0, import_react.useState)("");
	const [teacherA, setTeacherA] = (0, import_react.useState)("");
	const [teacherB, setTeacherB] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const open = home.classes.filter((item) => !item.closed);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-3 grid gap-3 rounded-xl bg-page p-3 sm:grid-cols-2",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			const unique = [...new Set([teacherA, teacherB].filter(Boolean))];
			createScoreBook({ data: {
				classId,
				subjectId,
				subjectName,
				teacherIds: unique
			} }).then((made) => onDone("Het puntenboek staat klaar. De gekoppelde collega’s vullen hetzelfde boek.", `${made.classId}|${made.subjectId}`)).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1.5 text-sm font-medium",
				children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					required: true,
					value: classId,
					onChange: (event) => setClassId(event.target.value),
					className: selectClass(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Kies"
					}), open.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.id,
						children: item.name
					}, item.id))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1.5 text-sm font-medium",
				children: ["Bestaand vak", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: subjectId,
					onChange: (event) => setSubjectId(event.target.value),
					className: selectClass(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Of typ een nieuw vak"
					}), home.subjects.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.id,
						children: item.name
					}, item.id))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Nieuw vak",
				value: subjectName,
				onChange: (event) => setSubjectName(event.target.value),
				placeholder: "Techniek",
				hint: "Laat leeg als je hierboven een vak koos."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "hidden sm:block" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherSelect, {
				label: "Collega 1",
				value: teacherA,
				teachers: home.teachers,
				onChange: setTeacherA
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherSelect, {
				label: "Collega 2",
				value: teacherB,
				teachers: home.teachers,
				onChange: setTeacherB,
				optional: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sm:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					loading: busy,
					children: "Puntenboek maken"
				})
			}),
			teacherIdsWarning(teacherA, teacherB)
		]
	});
}
function teacherIdsWarning(teacherA, teacherB) {
	if (teacherA && teacherB && teacherA === teacherB) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-ihh-orange sm:col-span-2",
		children: "Kies twee verschillende collega’s, of laat de tweede leeg."
	});
	return null;
}
function TeacherSelect({ label, value, teachers, onChange, optional = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-1.5 text-sm font-medium",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			required: !optional,
			value,
			onChange: (event) => onChange(event.target.value),
			className: selectClass(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: "",
				children: optional ? "Niemand" : "Kies"
			}), teachers.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: item.id,
				children: item.name
			}, item.id))]
		})]
	});
}
function BookDesk({ detail, onError, onNote, onReload }) {
	const [teacherId, setTeacherId] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	function run(job) {
		setBusy(true);
		job.then((message) => {
			onNote(message);
			onReload();
		}).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(false));
	}
	const free = detail.allTeachers.filter((item) => !detail.teachers.some((teacher) => teacher.id === item.id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-lg font-semibold",
						children: [
							detail.className,
							" · ",
							detail.subjectName
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Wie hier staat, mag punten invullen. Schrappen haalt alleen de toegang weg, niet de cijfers."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/punten",
						search: {
							klas: detail.classId,
							vak: detail.subjectId
						},
						className: "inline-flex h-10 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
						children: "Punten invullen"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 flex flex-col gap-2",
					children: [detail.teachers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm text-muted",
						children: "Nog geen collega. Het boek blijft zichtbaar voor de beheerder."
					}) : null, detail.teachers.map((teacher) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-medium",
							children: teacher.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							loading: busy,
							onClick: () => run(unlinkBookTeacher({ data: {
								classId: detail.classId,
								subjectId: detail.subjectId,
								teacherId: teacher.id
							} })),
							children: "Loskoppelen"
						})]
					}, teacher.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-3 flex flex-wrap items-end gap-2",
					onSubmit: (event) => {
						event.preventDefault();
						if (!teacherId) return;
						run(linkBookTeacher({ data: {
							classId: detail.classId,
							subjectId: detail.subjectId,
							teacherId
						} }));
						setTeacherId("");
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-w-48 flex-1 flex-col gap-1.5 text-sm font-medium",
						children: ["Collega toevoegen", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: teacherId,
							onChange: (event) => setTeacherId(event.target.value),
							className: selectClass(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Kies"
							}), free.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						disabled: !teacherId,
						children: "Koppelen"
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Op het rapport"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-2 flex items-start gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					className: "mt-1",
					checked: detail.onReport,
					onChange: (event) => run(setBookOnReport({ data: {
						classId: detail.classId,
						subjectId: detail.subjectId,
						onReport: event.target.checked
					} }))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					detail.subjectName,
					" tonen op het rapport van ",
					detail.className,
					". Uitvinken verbergt het vak, de punten blijven in het boek."
				] })]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Evaluaties"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Pas titel, soort, maximum, weging en datum aan, of zet de kolom op een andere klas of periode. De ingevulde punten verhuizen mee."
				}),
				detail.periods.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: "Maak eerst een rapportperiode bij Punten."
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-col gap-4",
					children: detail.periods.map((period) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold text-ihh-blue",
						children: period.name
					}), period.columns.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Nog geen evaluaties."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 flex flex-col gap-2",
						children: period.columns.map((column) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColumnCard, {
							column,
							detail,
							onError,
							onDone: (message) => {
								onNote(message);
								onReload();
							}
						}, column.id))
					})] }, period.id))
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyCard, {
			detail,
			onError,
			onDone: (message) => {
				onNote(message);
				onReload();
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CarryCard, {
			detail,
			onError,
			onDone: (message) => {
				onNote(message);
				onReload();
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RuleCard, {
			detail,
			onError,
			onDone: (message) => {
				onNote(message);
				onReload();
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MergeCard, {
			detail,
			onError,
			onDone: (message) => {
				onNote(message);
				onReload();
			}
		})
	] });
}
function ColumnCard({ column, detail, onDone, onError }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [title, setTitle] = (0, import_react.useState)(column.title);
	const [kind, setKind] = (0, import_react.useState)(column.kind);
	const [maxScore, setMaxScore] = (0, import_react.useState)(String(column.maxScore));
	const [weight, setWeight] = (0, import_react.useState)(String(column.weight));
	const [date, setDate] = (0, import_react.useState)(column.date);
	const [visibleOn, setVisibleOn] = (0, import_react.useState)(column.visibleOn);
	const [classId, setClassId] = (0, import_react.useState)(detail.classId);
	const [periodId, setPeriodId] = (0, import_react.useState)(column.periodId);
	const [subjectId, setSubjectId] = (0, import_react.useState)(detail.subjectId);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [wipe, setWipe] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setTitle(column.title);
		setKind(column.kind);
		setMaxScore(String(column.maxScore));
		setWeight(String(column.weight));
		setDate(column.date);
		setVisibleOn(column.visibleOn);
		setClassId(detail.classId);
		setPeriodId(column.periodId);
		setSubjectId(detail.subjectId);
	}, [
		column,
		detail.classId,
		detail.subjectId
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "rounded-xl bg-page p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold",
					children: column.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted",
					children: [
						kindLabel[column.kind],
						" · /",
						column.maxScore,
						" · ×",
						column.weight,
						" · ",
						column.marks,
						" ingevuld",
						column.outside ? ` · ${column.outside} van een andere klas` : ""
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-sm font-semibold text-ihh-blue",
					onClick: () => setOpen((value) => !value),
					children: open ? "Sluiten" : "Aanpassen"
				})]
			}),
			open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					saveBookColumn({ data: {
						id: column.id,
						title,
						kind,
						maxScore: Number(maxScore.replace(",", ".")),
						weight: Number(weight.replace(",", ".")),
						date,
						visibleOn,
						classId,
						periodId,
						subjectId
					} }).then(onDone).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(false));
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
							className: selectClass(),
							children: Object.keys(kindLabel).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: item,
								children: [kindLabel[item], item === "exam" ? " · examen" : " · dagelijks werk"]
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Datum", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateField, {
							value: date,
							onChange: setDate
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Zichtbaar voor leerlingen", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateField, {
							value: visibleOn,
							onChange: setVisibleOn
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Klas op het rapport", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: classId,
							onChange: (event) => setClassId(event.target.value),
							className: selectClass(),
							children: detail.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Periode", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: periodId,
							onChange: (event) => setPeriodId(event.target.value),
							className: selectClass(),
							children: detail.periods.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium sm:col-span-2",
						children: ["Vak", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: subjectId,
							onChange: (event) => setSubjectId(event.target.value),
							className: selectClass(),
							children: detail.subjects.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Bewaren"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setWipe((value) => !value),
							children: "Schrappen"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted sm:col-span-2",
						children: "Leeg laten bij zichtbaar: de punten zijn meteen zichtbaar, tenzij de school ze tijdens examens verbergt. Een verplaatsing stuurt geen mail."
					})
				]
			}) : null,
			wipe ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "De punten van deze kolom verdwijnen."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					loading: busy,
					onClick: () => {
						setBusy(true);
						deleteAssessment({ data: column.id }).then(() => onDone("De evaluatie is geschrapt.")).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(false));
					},
					children: "Ja, schrappen"
				})]
			}) : null
		]
	});
}
function CopyCard({ detail, onDone, onError }) {
	const withColumns = detail.periods.filter((period) => period.columns.length > 0);
	const [periodId, setPeriodId] = (0, import_react.useState)(withColumns[0]?.id ?? "");
	const period = detail.periods.find((item) => item.id === periodId) ?? withColumns[0];
	const [columns, setColumns] = (0, import_react.useState)([]);
	const [classes, setClasses] = (0, import_react.useState)([]);
	const [linkTeachers, setLinkTeachers] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const first = detail.periods.find((item) => item.columns.length > 0) ?? detail.periods[0];
		setPeriodId(first?.id ?? "");
		setColumns([]);
		setClasses([]);
	}, [
		detail.classId,
		detail.subjectId,
		detail.periods
	]);
	if (!period) return null;
	function toggle(list, id, set) {
		set(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Structuur kopiëren"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Alleen de kolommen, niet de punten. Handig voor parallelklassen. Een kolom die er al staat (zelfde titel, soort en datum) wordt overgeslagen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-3 flex max-w-xs flex-col gap-1.5 text-sm font-medium",
				children: ["Periode", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: period?.id ?? "",
					onChange: (event) => setPeriodId(event.target.value),
					className: selectClass(),
					children: detail.periods.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.id,
						children: item.name
					}, item.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-3 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "text-sm font-medium",
					children: "Kolommen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-1 flex flex-col gap-1",
					children: [period.columns.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Deze periode heeft nog geen evaluaties."
					}) : null, period.columns.map((column) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: columns.includes(column.id),
							onChange: () => toggle(columns, column.id, setColumns)
						}), column.title]
					}, column.id))]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "text-sm font-medium",
					children: "Naar klassen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-1 flex max-h-48 flex-col gap-1 overflow-auto",
					children: detail.classes.filter((item) => item.id !== detail.classId).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: classes.includes(item.id),
							onChange: () => toggle(classes, item.id, setClasses)
						}), item.name]
					}, item.id))
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-3 flex items-center gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: linkTeachers,
					onChange: (event) => setLinkTeachers(event.target.checked)
				}), "Dezelfde collega’s ook aan die klassen koppelen"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-3",
				type: "button",
				loading: busy,
				disabled: columns.length === 0 || classes.length === 0,
				onClick: () => {
					setBusy(true);
					copyBookColumns({ data: {
						classId: detail.classId,
						subjectId: detail.subjectId,
						periodId: period.id,
						columnIds: columns,
						targetClassIds: classes,
						linkTeachers
					} }).then(onDone).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(false));
				},
				children: "Kopiëren"
			})
		]
	});
}
function CarryCard({ detail, onDone, onError }) {
	const [busy, setBusy] = (0, import_react.useState)(null);
	if (detail.incoming.length === 0 && detail.departed.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Leerling van klas veranderd"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Het rapport telt alleen punten van de klas waar de leerling nu zit. Meenemen kopieert ze naar die klas. Wat al ingevuld is, blijft staan."
			}),
			detail.incoming.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-semibold",
						children: ["Punten uit een andere klas, leerling zit in ", detail.className]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						size: "sm",
						variant: "outline",
						loading: busy === "all",
						onClick: () => {
							setBusy("all");
							carryClassMarks({ data: {
								classId: detail.classId,
								subjectId: detail.subjectId
							} }).then(onDone).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(null));
						},
						children: "Alles meenemen"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 flex flex-col gap-2",
					children: detail.incoming.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm",
							children: [
								person.name,
								" · ",
								person.count,
								" uit ",
								person.className
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							size: "sm",
							loading: busy === person.studentId,
							onClick: () => {
								setBusy(person.studentId);
								carryPupilMarks({ data: {
									studentId: person.studentId,
									toClassId: detail.classId,
									subjectId: detail.subjectId
								} }).then(onDone).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(null));
							},
							children: "Neem mee"
						})]
					}, `${person.studentId}|${person.className}`))
				})]
			}) : null,
			detail.departed.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-sm font-semibold",
					children: [
						"Punten in ",
						detail.className,
						", leerling zit elders"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 flex flex-col gap-2",
					children: detail.departed.map((person) => {
						const target = detail.classes.find((item) => item.name === person.className);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm",
								children: [
									person.name,
									" · nu ",
									person.className,
									" · ",
									person.count,
									" punten"
								]
							}), target ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								loading: busy === person.studentId,
								onClick: () => {
									setBusy(person.studentId);
									carryPupilMarks({ data: {
										studentId: person.studentId,
										toClassId: target.id,
										subjectId: detail.subjectId
									} }).then(onDone).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(null));
								},
								children: ["Zet op ", person.className]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted",
								children: "Geen huidige klas"
							})]
						}, person.studentId);
					})
				})]
			}) : null
		]
	});
}
function RuleCard({ detail, onDone, onError }) {
	const [dwShare, setDwShare] = (0, import_react.useState)(String(detail.rule.dwShare));
	const [noExam, setNoExam] = (0, import_react.useState)(detail.rule.noExam);
	const [reportBase, setReportBase] = (0, import_react.useState)(detail.rule.reportBase);
	const [roundMode, setRoundMode] = (0, import_react.useState)(detail.rule.roundMode);
	const [roundTo, setRoundTo] = (0, import_react.useState)(detail.rule.roundTo);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setDwShare(String(detail.rule.dwShare));
		setNoExam(detail.rule.noExam);
		setReportBase(detail.rule.reportBase);
		setRoundMode(detail.rule.roundMode);
		setRoundTo(detail.rule.roundTo);
	}, [detail]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Rekenregel van deze klas"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: detail.ownRule ? `Alleen ${detail.className} wijkt af. De andere klassen van ${detail.subjectName} blijven op ${detail.subjectRule.dwShare}% dagelijks werk.` : `Nog geen eigen regel. ${detail.subjectName} staat overal op ${detail.subjectRule.dwShare}% dagelijks werk${detail.subjectRule.noExam ? ", zonder examen" : ""}.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					saveClassRule({ data: {
						classId: detail.classId,
						subjectId: detail.subjectId,
						dwShare: Number(dwShare),
						noExam,
						reportBase,
						roundMode,
						roundTo
					} }).then(onDone).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Dagelijks werk (%)",
						value: dwShare,
						onChange: (event) => setDwShare(event.target.value)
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
							className: selectClass(),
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
							className: selectClass(),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "math",
									children: "Wiskundig"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "up",
									children: "Naar boven"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "down",
									children: "Naar beneden"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Op", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: roundTo,
							onChange: (event) => setRoundTo(event.target.value),
							className: selectClass(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "tenth",
								children: "1 decimaal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "whole",
								children: "geheel getal"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Voor deze klas"
						}), detail.ownRule ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							loading: busy,
							onClick: () => {
								setBusy(true);
								clearClassRule({ data: {
									classId: detail.classId,
									subjectId: detail.subjectId
								} }).then(onDone).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(false));
							},
							children: "Vakregel volgen"
						}) : null]
					})
				]
			})
		]
	});
}
function MergeCard({ detail, onDone, onError }) {
	const [dropId, setDropId] = (0, import_react.useState)("");
	const [confirmName, setConfirmName] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const others = detail.subjects.filter((item) => item.id !== detail.subjectId);
	const drop = others.find((item) => item.id === dropId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Twee vakken samenvoegen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [detail.subjectName, " blijft. Het andere vak verdwijnt. Punten, leerkrachten, rooster en rapportcommentaar schuiven mee."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					mergeSubjects({ data: {
						keepId: detail.subjectId,
						dropId,
						confirmName
					} }).then(onDone).catch((caught) => onError(errorText$2(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Verdwijnt", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: dropId,
							onChange: (event) => setDropId(event.target.value),
							className: selectClass(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Kies een vak"
							}), others.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Typ de naam die verdwijnt",
						value: confirmName,
						onChange: (event) => setConfirmName(event.target.value),
						placeholder: drop?.name ?? "",
						autoComplete: "off"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							variant: "outline",
							loading: busy,
							disabled: !dropId || confirmName.trim().toLowerCase() !== (drop?.name.toLowerCase() ?? ""),
							children: "Samenvoegen"
						})
					})
				]
			})
		]
	});
}
function errorText$1(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function JoinDesk() {
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [classes, setClasses] = (0, import_react.useState)({});
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)("");
	function reload() {
		getJoinDesk().then(setDesk).catch((caught) => setError(errorText$1(caught)));
	}
	(0, import_react.useEffect)(() => {
		reload();
	}, []);
	if (!desk) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: error ?? "Aanmeldingen laden…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Wachtende Outlook-aanmeldingen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Iemand die nog niet in de school staat, vult zelf gegevens in en komt niet binnen. Jij zet die persoon als leerling in de juiste klas, of als leerkracht. Daarna gaat de welkomstmail vanzelf weg."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			desk.requests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Geen open aanvragen."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-3",
				children: desk.requests.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl border border-line p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-semibold",
							children: [
								row.firstName,
								" ",
								row.lastName
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								row.email,
								" · ",
								row.kind === "leerling" ? `leerling${row.classHint ? `, klas volgens hen: ${row.classHint}` : ""}` : "leerkracht"
							]
						}),
						row.kind === "leerling" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-2 flex flex-col gap-1 text-sm font-medium",
							children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: classes[row.id] ?? "",
								onChange: (event) => setClasses({
									...classes,
									[row.id]: event.target.value
								}),
								className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Kies de klas"
								}), desk.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: item.id,
									children: item.name
								}, item.id))]
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								loading: busy === row.id,
								onClick: () => {
									setBusy(row.id);
									setError(null);
									allowJoin({ data: {
										id: row.id,
										classId: classes[row.id] ?? ""
									} }).then(reload).catch((caught) => setError(errorText$1(caught))).finally(() => setBusy(""));
								},
								children: "Toelaten en mailen"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								disabled: busy === row.id,
								onClick: () => {
									setBusy(row.id);
									setError(null);
									denyJoin({ data: row.id }).then(reload).catch((caught) => setError(errorText$1(caught))).finally(() => setBusy(""));
								},
								children: "Weigeren"
							})]
						})
					]
				}, row.id))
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfielSkeleton, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MyProfile, {})
	}) });
}
function SignedOut() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-4 px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: UserRound,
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
var adminIcon = {
	schooljaar: CalendarRange,
	titularissen: Users,
	aanvragen: UserPlus,
	leerlingen: GraduationCap,
	leerkrachten: BookOpen,
	ouders: Users,
	start: House,
	links: Link2,
	rapporten: FileText,
	puntenboeken: GraduationCap,
	groepen: Mail,
	lokalen: Monitor,
	doelen: Target,
	rechten: KeyRound,
	beveiliging: Shield,
	meldingen: Bell,
	toolbox: Wrench,
	audit: ScrollText
};
var adminTabs = [
	{
		id: "schooljaar",
		label: "Schooljaar",
		group: "School en mensen"
	},
	{
		id: "titularissen",
		label: "Klassen en titularissen",
		group: "School en mensen"
	},
	{
		id: "aanvragen",
		label: "Aanmeldingen",
		group: "School en mensen"
	},
	{
		id: "leerlingen",
		label: "Leerlingen",
		group: "School en mensen"
	},
	{
		id: "leerkrachten",
		label: "Leerkrachten",
		group: "School en mensen"
	},
	{
		id: "ouders",
		label: "Ouders",
		group: "School en mensen"
	},
	{
		id: "start",
		label: "Startpagina",
		group: "Inhoud"
	},
	{
		id: "links",
		label: "Links",
		group: "Inhoud"
	},
	{
		id: "rapporten",
		label: "Rapportopmaak",
		group: "Inhoud"
	},
	{
		id: "puntenboeken",
		label: "Puntenboeken",
		group: "Inhoud"
	},
	{
		id: "groepen",
		label: "Mailgroepen",
		group: "Inhoud"
	},
	{
		id: "lokalen",
		label: "Lokalen",
		group: "Inhoud"
	},
	{
		id: "doelen",
		label: "Leerplankoppelingen",
		group: "Inhoud"
	},
	{
		id: "rechten",
		label: "Rechten",
		group: "Techniek en veiligheid"
	},
	{
		id: "beveiliging",
		label: "Beveiliging en 2FA",
		group: "Techniek en veiligheid"
	},
	{
		id: "meldingen",
		label: "Meldingen",
		group: "Techniek en veiligheid"
	},
	{
		id: "toolbox",
		label: "Toolbox-koppeling",
		group: "Techniek en veiligheid"
	},
	{
		id: "audit",
		label: "Auditlog",
		group: "Techniek en veiligheid"
	}
];
function isAdminTab(value) {
	return adminTabs.some((item) => item.id === value);
}
function AdminRoutePage({ tab }) {
	const { isPending } = useCurrentUserState();
	const [allowed, setAllowed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getViewState().then((state) => setAllowed(state.admin)).catch(() => setAllowed(false));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending || allowed === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfielSkeleton, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminDesk, { tab: isAdminTab(tab) ? tab : null }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto max-w-lg px-4 py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: Settings,
				children: "Administratie"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Enkel voor beheerders."
			})]
		})
	}) });
}
function AdminDesk({ tab }) {
	const [tick, setTick] = (0, import_react.useState)(0);
	const navigate = useNavigate();
	const groups = [
		"School en mensen",
		"Inhoud",
		"Techniek en veiligheid"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid w-full max-w-6xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-medium lg:hidden",
				children: ["Onderdeel", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: tab ?? "leerlingen",
					onChange: (event) => {
						navigate({
							to: "/admin/$tab",
							params: { tab: event.target.value }
						});
					},
					className: "h-12 rounded-xl border border-line bg-surface px-3 font-normal",
					children: groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
						label: group,
						children: adminTabs.filter((item) => item.group === group).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: item.id,
							children: item.label
						}, item.id))
					}, group))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "hidden max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-y-contain rounded-2xl border border-line bg-surface p-2 shadow-soft lg:sticky lg:top-20 lg:block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "px-2 pt-1 text-xs font-semibold tracking-wide text-muted uppercase",
					children: "Administratie"
				}), groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-2 py-1 text-xs font-semibold text-ihh-blue",
						children: group
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex flex-col",
						"aria-label": group,
						children: adminTabs.filter((item) => item.group === group).map((item) => {
							const Icon = adminIcon[item.id];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/admin/$tab",
								params: { tab: item.id },
								"aria-current": tab === item.id ? "page" : void 0,
								className: `flex items-center gap-2 rounded-xl px-2 py-2 text-sm ${tab === item.id ? "bg-ihh-blue font-semibold text-on-primary" : "hover:bg-ihh-blue-soft"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-4 shrink-0",
									"aria-hidden": true
								}), item.label]
							}, item.id);
						})
					})]
				}, group))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
						icon: adminIcon[tab ?? "leerlingen"] ?? Settings,
						children: adminTabs.find((item) => item.id === tab)?.label ?? "Administratie"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "blue",
						children: "Beheerder"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MfaReminder, {}),
					tab === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Die bladzijde bestaat niet. Kies iets in het menu."
					}) : null,
					tab === "leerlingen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoPanel, { onChanged: () => setTick((value) => value + 1) }) : null,
					tab === "leerlingen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeerlingenAdmin, {}, tick) : null,
					tab === "aanvragen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JoinDesk, {}) : null,
					tab === "leerkrachten" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeerkrachtenAdmin, {}, tick) : null,
					tab === "titularissen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TitularissenAdmin, {}, tick) : null,
					tab === "rapporten" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RapportAdmin, {}, tick) : null,
					tab === "puntenboeken" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeBooksDesk, {}, tick) : null,
					tab === "schooljaar" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YearPanel, {}) : null,
					tab === "links" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinksAdmin, {}, tick) : null,
					tab === "groepen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailGroupsAdmin, {}, tick) : null,
					tab === "rechten" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaffAccessPanel, {}, tick) : null,
					tab === "toolbox" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolboxPanel, {}) : null,
					tab === "beveiliging" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SecurityPanel, {}) : null,
					tab === "meldingen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeSchoolPanel, {}) : null,
					tab === "ouders" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OudersAdmin, {}) : null,
					tab === "start" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StartAdmin, {}) : null,
					tab === "lokalen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoomsAdmin, {}) : null,
					tab === "doelen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoalsDesk, {}) : null,
					tab === "audit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuditAdmin, {}) : null
				]
			})
		]
	});
}
function StartAdmin() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Startpagina"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-2xl text-sm text-muted",
				children: "Mededelingen, de weekkalender en de kaarten pas je aan op de startpagina zelf, met het pennetje. Links beheer je hiernaast."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "mt-3 inline-flex h-10 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
				children: "Naar de startpagina"
			})
		]
	});
}
function OudersAdmin() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Ouders"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Koppel tot drie ouders aan een leerling. Hetzelfde e-mailadres hoort bij alle broers en zussen, met één login. Een nieuwe ouder krijgt meteen een tijdelijk wachtwoord."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuardianPicker, {})
		]
	});
}
function AuditAdmin() {
	const [lines, setLines] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getAuditLog().then(setLines).catch((caught) => setError(errorText(caught)));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Auditlog"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Wie een punt, een afwezigheid, een zorgfiche, een wachtwoord of een meekijk-sessie wijzigde."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			!lines ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-3 h-24 animate-pulse rounded-xl bg-chip" }) : lines.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Nog niets genoteerd."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-2",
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
	const importWarnings = importOpen ? rosterDuplicateWarnings(importOpen.rows) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolFiles, { onDone: () => void reload() }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelpNote, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Maak eerst de klasmappen. Daarna zet je leerlingen erin, met de hand of via een bestand. Bij een leerling zie je ook de ouderprofielen." }) }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger",
				role: "alert",
				children: error
			}) : null,
			!roster ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfielSkeleton, {}) : null,
			roster ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-soft lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)]",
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
							className: "mt-3 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-y-contain",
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Zoek",
								value: listQuery,
								onChange: (event) => setListQuery(event.target.value),
								placeholder: "Naam, klas of nummer"
							}), listQuery.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted",
								children: [listed.length, " resultaten"]
							}) : null]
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
							placeholder: "Naam of klas"
						}),
						poolQuery.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted",
							children: [pool.length, " resultaten"]
						}) : null,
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
							children: "Kolommen: voornaam, achternaam, klas, leerlingnummer. Nog niets is overgenomen. Kijk eerst het voorbeeld, de fouten en de dubbels na."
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
							importWarnings.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 list-disc pl-5 text-sm text-ihh-orange-ink",
								children: importWarnings.slice(0, 8).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
							}) : null,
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
							student.leavesOn ? ` · vertrekt ${student.leavesOn.split("-").reverse().join("-")}` : "",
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
//#endregion
export { ProfielPage as n, AdminRoutePage as t };
