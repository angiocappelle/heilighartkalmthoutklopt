import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-B1gsLvHQ.mjs";
import { a as signInWithEmail, i as signIn, s as signUpWithEmail } from "./client-C6HJeygp.mjs";
import { a as GROK_PROVIDERS } from "./server-BoyN8vp6.mjs";
import { t as Button } from "./input-CLiG3-95.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/outlook-sign-in-DzZHhDKL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var languages = /* @__PURE__ */ new Set([
	"nl",
	"fr",
	"en"
]);
function text(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function emailOf(value) {
	const email = text(value, 120).toLowerCase();
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Dat e-mailadres is ongeldig.");
	return email;
}
function languageOf(value) {
	return languages.has(value) ? value : "nl";
}
function flag(value, fallback) {
	return typeof value === "boolean" ? value : fallback;
}
function num(value) {
	const parsed = typeof value === "number" ? value : Number(value);
	return Number.isFinite(parsed) ? parsed : 0;
}
var getMyAccount = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f6381bd9b3201d61d0bd736b7f370163cfb431f62a3a469e3af114b3b68c3abb"));
var saveStudentPhoto = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((content) => {
	if (typeof content !== "string" || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(content) || content.length > 18e4) throw new Error("Kies een kleinere foto.");
	return content;
}).handler(createSsrRpc("962a9f3ee9fbbc3fed812bdb28d95edc928483cdc19718cb36ccfa2563b8df5d"));
var saveSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const phone = text(input.phone, 30);
	if (phone && !/^[0-9+().\s-]{6,30}$/.test(phone)) throw new Error("Telefoonnummer is ongeldig.");
	return {
		phone,
		language: languageOf(input.language),
		notifyMail: flag(input.notifyMail, true),
		notifyPlanner: flag(input.notifyPlanner, true),
		notifyGrades: flag(input.notifyGrades, true)
	};
}).handler(createSsrRpc("126f84c782854ada497851f7505ce8944e1e9db9fab530f232f5f1337a7158a9"));
var saveProfile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const firstName = text(input.firstName, 80);
	const lastName = text(input.lastName, 80);
	const phone = text(input.phone, 30);
	if (firstName.length < 2) throw new Error("De naam is te kort.");
	if (phone && !/^[0-9+().\s-]{6,30}$/.test(phone)) throw new Error("Telefoonnummer is ongeldig.");
	return {
		firstName,
		lastName,
		phone
	};
}).handler(createSsrRpc("dc4425f80ecc6f8ab030fa5c5a26c53580f70fa462cd886d71fdfbc5ddd13e44"));
var saveGuardians = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const rows = [1, 2].map((slot) => {
		const row = input.guardians?.find((item) => item.slot === slot);
		const name = text(row?.name, 80);
		const email = emailOf(row?.email);
		if (name.length < 2) throw new Error(`Naam van ouder ${slot} ontbreekt.`);
		return {
			slot,
			name,
			email
		};
	});
	if (rows[0].email === rows[1].email) throw new Error("De twee ouderadressen moeten verschillen.");
	return rows;
}).handler(createSsrRpc("6ee5408081f8d75b4bf42f1b8f594d94060921afaaf724116ca0a64943e4a088"));
var getSchoolDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("342cd45929694e028ec6769f7d0c17d179e605c3e6dbc12c73243a9324fb0c92"));
var savePlannerItem = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = text(input.title, 120);
	if (!input.classId || title.length < 2) throw new Error("Klas en titel zijn verplicht.");
	const dueOn = /^\d{4}-\d{2}-\d{2}$/.test(input.dueOn ?? "") ? input.dueOn : "";
	return {
		classId: input.classId,
		title,
		body: text(input.body, 2e3),
		dueOn
	};
}).handler(createSsrRpc("e35eb6f6386badd45fbabf5686ba4822ea7cc8c1ccceb42c9d9aa76428b1c7fb"));
var saveGrade = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const subject = text(input.subject, 80);
	const score = num(input.score);
	const maxScore = num(input.maxScore);
	if (!input.studentId || subject.length < 1) throw new Error("Leerling en vak zijn verplicht.");
	if (maxScore <= 0 || maxScore > 100 || score < 0 || score > maxScore) throw new Error("Die punten kloppen niet.");
	return {
		studentId: input.studentId,
		subject,
		score,
		maxScore,
		note: text(input.note, 300)
	};
}).handler(createSsrRpc("56e30a6201987b84da7af3d0cbc72ea452284586aa5c1c0dfac921d2b06cdd26"));
function personKind(value) {
	if (value === "student" || value === "teacher" || value === "parent") return value;
	throw new Error("Kies een leerling, leerkracht of ouder.");
}
function personId(value) {
	const id = text(value, 80);
	if (!/^[\w.-]+$/.test(id)) throw new Error("Die persoon bestaat niet.");
	return id;
}
var noteOwnPassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("ea41650644403d8745961a50f728978ed4830a6017e12de9cec48548241f0c57"));
var listAccessPeople = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("589675fb0df0bc30236f5f6b2b8f688966d6551e8e4d605c40cdc1fcea232f96"));
var listPasswordMails = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("da076ac1598bb7ee586e449615a78146856bce767f60c7966f0365c20f8668c8"));
var wipePassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	kind: personKind(input?.kind),
	id: personId(input?.id)
})).handler(createSsrRpc("50940fac91de1d53faf3600e4dc8b92a1636e79e32ae7e6eeedca5b718f6d328"));
var getMailLink = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("ff727d768b28d2e10e246dfdc8acfb5aca62348772b30bca9541a919988fccbf"));
var saveMailLink = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const host = text(input.host, 200).replace(/^https?:\/\//, "").replace(/\/.*$/, "");
	const port = Math.round(num(input.port)) || 587;
	const username = text(input.username, 120);
	const password = typeof input.password === "string" ? input.password.slice(0, 200) : "";
	const from = text(input.from, 120);
	if (host && !/^[a-z0-9.-]+$/i.test(host)) throw new Error("Dat mailadres van de server klopt niet.");
	if (port < 1 || port > 65535) throw new Error("Die poort klopt niet.");
	if (from && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) throw new Error("Het afzenderadres is ongeldig.");
	return {
		host,
		port,
		username,
		password,
		from
	};
}).handler(createSsrRpc("873b394fb408aec14bcb97425668e65771b5b864274041c85f077a3fd6d865fb"));
var askPasswordMail = createServerFn({ method: "POST" }).validator((email) => {
	const address = text(email, 120).toLowerCase();
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return "";
	return address;
}).handler(createSsrRpc("2a3b27874e5868db75962e57d340db7f75f3817c4fb82e4c9b0028bdf1282843"));
var setPasswordFromMail = createServerFn({ method: "POST" }).validator((input) => {
	const token = typeof input.token === "string" ? input.token.trim().slice(0, 200) : "";
	const password = typeof input.password === "string" ? input.password : "";
	if (!token) throw new Error("Deze knop is ongeldig.");
	return {
		token,
		password
	};
}).handler(createSsrRpc("9a6c237c4a2047c8ccd9cca3d055c2c807c0ec18cfedac2df59ca6b3fbaa2e54"));
function OutlookSignIn({ callbackURL, initialEmail = "", justSet = false }) {
	const [mode, setMode] = (0, import_react.useState)("in");
	const [email, setEmail] = (0, import_react.useState)(initialEmail);
	const [password, setPassword] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (initialEmail) setEmail(initialEmail);
	}, [initialEmail]);
	async function submit(event) {
		event.preventDefault();
		const address = email.trim().toLowerCase();
		if (!address.includes("@") || !address.includes(".")) {
			setError("Vul een geldig schooladres in.");
			return;
		}
		if (password.length < 8) {
			setError("Het wachtwoord heeft minstens 8 tekens nodig.");
			return;
		}
		setBusy(true);
		setError(null);
		try {
			if (mode === "up") {
				const label = name.trim() || address.split("@")[0] || "Leerkracht";
				await signUpWithEmail({
					email: address,
					password,
					name: label,
					callbackURL
				});
			} else await signInWithEmail(address, password, callbackURL);
		} catch (caught) {
			const message = caught instanceof Error ? caught.message : "";
			if (/already|exists|USER_ALREADY/i.test(message)) {
				setError("Dit adres heeft al een account. Meld je aan met het wachtwoord.");
				setMode("in");
			} else if (/invalid email or password|INVALID_EMAIL_OR_PASSWORD/i.test(message)) setError("Adres of wachtwoord klopt niet. Eerste keer? Maak hieronder een account.");
			else setError("Aanmelden lukte niet. Controleer het adres en probeer opnieuw.");
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "flex flex-col gap-3",
			onSubmit: (event) => void submit(event),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: justSet ? "Je wachtwoord is ingesteld. Meld je aan met het nieuwe." : mode === "in" ? "Meld aan met je schoolaccount. Dit is het wachtwoord van Klopt, niet dat van Microsoft." : "Eerste keer: maak een account met je schooladres."
				}),
				mode === "up" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm",
					children: ["Naam", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: name,
						onChange: (event) => setName(event.target.value),
						autoComplete: "name",
						className: "h-11 rounded-xl border border-line bg-surface px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm",
					children: ["Schooladres", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "email",
						required: true,
						value: email,
						onChange: (event) => setEmail(event.target.value),
						placeholder: "naam@school.be",
						autoComplete: "username",
						className: "h-11 rounded-xl border border-line bg-surface px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm",
					children: ["Wachtwoord", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						required: true,
						value: password,
						onChange: (event) => setPassword(event.target.value),
						autoComplete: mode === "up" ? "new-password" : "current-password",
						className: "h-11 rounded-xl border border-line bg-surface px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
					})]
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-ihh-orange",
					children: error
				}) : null,
				sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Als dit adres een account heeft, sturen we een mail met een knop. Geen mail? Vraag de beheerder om je wachtwoord te wissen."
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					loading: busy,
					children: mode === "in" ? "Aanmelden" : "Account maken"
				}),
				mode === "in" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-left text-sm font-medium text-ihh-blue",
					onClick: () => {
						const address = email.trim().toLowerCase();
						if (!address.includes("@")) {
							setError("Vul eerst je e-mailadres in.");
							return;
						}
						setError(null);
						setBusy(true);
						askPasswordMail({ data: address }).then(() => setSent(true)).catch(() => setError("De mail kon niet klaargezet worden.")).finally(() => setBusy(false));
					},
					children: "Wachtwoord vergeten?"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-left text-sm font-medium text-ihh-blue",
					onClick: () => {
						setMode(mode === "in" ? "up" : "in");
						setError(null);
					},
					children: mode === "in" ? "Nog geen account? Maak er een met dit adres." : "Ik heb al een account."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-col gap-2",
			children: GROK_PROVIDERS.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => signIn(provider.providerId, { callbackURL }),
				className: "h-11 rounded-xl border border-line text-sm font-semibold hover:bg-ihh-blue-soft",
				children: ["Verder met ", provider.label]
			}, provider.providerId))
		})]
	});
}
//#endregion
export { listAccessPeople as a, saveGrade as c, savePlannerItem as d, saveProfile as f, wipePassword as g, setPasswordFromMail as h, getSchoolDesk as i, saveGuardians as l, saveStudentPhoto as m, getMailLink as n, listPasswordMails as o, saveSettings as p, getMyAccount as r, noteOwnPassword as s, OutlookSignIn as t, saveMailLink as u };
