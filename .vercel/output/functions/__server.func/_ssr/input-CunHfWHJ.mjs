import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BVwO3Car.mjs";
import { t as passwordProblem } from "./password-rules-BZc6sMRP.mjs";
import { a as signInWithEmail, s as signUpWithEmail } from "./client-dg5-ZeQb.mjs";
import { b as LoaderCircle } from "../_libs/lucide-react.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/input-CunHfWHJ.js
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
var getSchoolCard = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e6e4786df84fd372daf7a4d99a5b9dfe46ab9e906c431e44c2d20f3e45beb6af"));
var saveSchoolCard = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = text(input.name, 80);
	const phone = text(input.phone, 30);
	if (name.length < 2) throw new Error("De schoolnaam is te kort.");
	if (phone && !/^[0-9+().\s-]{6,30}$/.test(phone)) throw new Error("Telefoonnummer is ongeldig.");
	return {
		name,
		address: text(input.address, 160),
		phone,
		website: text(input.website, 120).replace(/^https?:\/\//, "")
	};
}).handler(createSsrRpc("ba8ec07c78672ded8ab11073653e3d95b0d57e3bd11a4c8e41a3df38d9e7a75d"));
var getStudentGuardians = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((studentId) => {
	const id = typeof studentId === "string" ? studentId.trim() : "";
	if (id.length < 8) throw new Error("Kies een leerling.");
	return id;
}).handler(createSsrRpc("37eede859fe610ca8b5c0a8d47b4c3faa059bdffb0033875c0d0c6dfdb4f8a94"));
var saveGuardians = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const studentId = typeof input.studentId === "string" ? input.studentId.trim() : "";
	if (studentId.length < 8) throw new Error("Kies een leerling.");
	const filled = [];
	for (const slot of [
		1,
		2,
		3
	]) {
		const row = input.guardians?.find((item) => item.slot === slot);
		const name = text(row?.name, 80);
		const raw = text(row?.email, 120).toLowerCase();
		if (!name && !raw) continue;
		if (name.length < 2) throw new Error(`Naam van ouder ${slot} ontbreekt.`);
		filled.push({
			name,
			email: emailOf(raw)
		});
	}
	if (filled.length === 0) throw new Error("Vul minstens één ouder in.");
	const seen = /* @__PURE__ */ new Set();
	for (const row of filled) {
		if (seen.has(row.email)) throw new Error("Een leerling kan hetzelfde ouderadres maar één keer hebben.");
		seen.add(row.email);
	}
	return {
		studentId,
		rows: filled.map((row, index) => ({
			slot: index + 1,
			name: row.name,
			email: row.email
		}))
	};
}).handler(createSsrRpc("6ee5408081f8d75b4bf42f1b8f594d94060921afaaf724116ca0a64943e4a088"));
var listParents = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("065129b1e162b894afabe48876ffb2b5e91a0de6dbde113dea1badd229d96f7d"));
var linkParent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const studentId = typeof input.studentId === "string" ? input.studentId.trim() : "";
	if (studentId.length < 8) throw new Error("Kies een leerling.");
	return {
		studentId,
		email: emailOf(input.email)
	};
}).handler(createSsrRpc("5c0b5f33dd563f1ec3a45d8bc34b2235527130079cd45288552bf446b13c49ab"));
var resetParentPassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((email) => emailOf(email)).handler(createSsrRpc("ab560f07bb91d7be65bdc842c2751b24b537567822f81ddd2389a98f52bffd49"));
var getParentWelcome = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("a65f876eef1d2bb89f5075cae98b1ed0c0e8163ebae8d9d791d2d25033f93cb3"));
var sendParentWelcomes = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("998b42e30e88efc4e731057d9b146a5a1001a0d5368b6974b56f9fcbe8bc7590"));
var getFamilySwitch = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("7a9ed525cf4a4b859999ce1312d35bdaf2b9c3e8c8d47b91f3368f3556161621"));
var getSchoolDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("342cd45929694e028ec6769f7d0c17d179e605c3e6dbc12c73243a9324fb0c92"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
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
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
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
var getMailConfirm = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("5c0f8296a83104e5992e5b0f7ef243e1a31824fd32469c9c4189c68187d28584"));
var confirmMailCode = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => {
	const clean = typeof code === "string" ? code.replace(/\D/g, "").slice(0, 6) : "";
	if (clean.length !== 6) throw new Error("Vul de 6 cijfers uit de mail in.");
	return clean;
}).handler(createSsrRpc("d9691029aff15f267a8d7a4f67c5b679387f1280a4a2a4fc025240aa9fd21c57"));
var resendMailCode = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("6ae1c9f32fcbe72fbe9d10b2633527eca6c43cfda1b6c9d02502a8da7a18423b"));
var applyMailedCode = createServerFn({ method: "POST" }).validator((input) => {
	const email = text(input.email, 120).toLowerCase();
	const code = typeof input.code === "string" ? input.code.replace(/\D/g, "").slice(0, 6) : "";
	const password = typeof input.password === "string" ? input.password : "";
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Vul een geldig schooladres in.");
	if (code.length !== 6) throw new Error("Vul de 6 cijfers uit de mail in.");
	return {
		email,
		code,
		password
	};
}).handler(createSsrRpc("3dc9c1bc045cb27e71610d907295fe003580bc59f087baf50614545c28488efe"));
var getMicrosoftReady = createServerFn({ method: "GET" }).handler(createSsrRpc("b42765f851466280c893505f242e9c8667e2e7a6d9013bd1653141bfba1198f9"));
var getMicrosoftSettings = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("3b2c8826adae0103a98b0ad4e4d152d7f83820e8483fee8683df196653bf7672"));
var saveMicrosoftSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	tenant: typeof input.tenant === "string" ? input.tenant.trim().slice(0, 80) : "",
	clientId: typeof input.clientId === "string" ? input.clientId.trim().slice(0, 80) : "",
	secret: typeof input.secret === "string" ? input.secret.trim().slice(0, 200) : "",
	enabled: Boolean(input.enabled)
})).handler(createSsrRpc("93af03189029a3ae8ef97ce0339330df46f24be89ee2eae5ddad35ada968112d"));
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihh-blue focus-visible:ring-offset-2 focus-visible:ring-offset-page disabled:pointer-events-none disabled:opacity-50", {
	variants: {
		variant: {
			primary: "bg-ihh-blue text-on-primary shadow-soft hover:bg-ihh-blue-hover",
			secondary: "bg-ihh-orange text-ink shadow-soft hover:bg-ihh-orange-hover",
			outline: "border border-line bg-surface text-ink hover:border-ihh-blue/40 hover:bg-ihh-blue-soft",
			ghost: "text-ink hover:bg-ihh-blue-soft"
		},
		size: {
			sm: "h-10 px-3 text-sm",
			md: "h-11 px-4 text-sm",
			lg: "h-12 px-5 text-base"
		}
	},
	defaultVariants: {
		variant: "primary",
		size: "md"
	}
});
function Button({ className, variant, size, loading = false, leftIcon, rightIcon, children, disabled, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type,
		className: cn(buttonVariants({
			variant,
			size
		}), className),
		disabled: disabled || loading,
		"aria-busy": loading || void 0,
		...props,
		children: [
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
				className: "size-4 animate-spin",
				"aria-hidden": true
			}) : leftIcon,
			children,
			!loading ? rightIcon : null
		]
	});
}
function OutlookSignIn({ callbackURL, initialEmail = "", justSet = false }) {
	const [mode, setMode] = (0, import_react.useState)("in");
	const [email, setEmail] = (0, import_react.useState)(initialEmail);
	const [password, setPassword] = (0, import_react.useState)("");
	const [again, setAgain] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	const [microsoft, setMicrosoft] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (initialEmail) setEmail(initialEmail);
	}, [initialEmail]);
	(0, import_react.useEffect)(() => {
		getMicrosoftReady().then(setMicrosoft).catch(() => setMicrosoft(false));
	}, []);
	async function submit(event) {
		event.preventDefault();
		const address = email.trim().toLowerCase();
		if (!address.includes("@") || !address.includes(".")) {
			setError("Vul een geldig schooladres in.");
			return;
		}
		if (mode !== "in") {
			const problem = passwordProblem(password);
			if (problem) {
				setError(problem);
				return;
			}
			if (password !== again) {
				setError("De twee wachtwoorden verschillen.");
				return;
			}
		} else if (password.length < 1) {
			setError("Vul je wachtwoord in.");
			return;
		}
		setBusy(true);
		setError(null);
		try {
			if (mode === "code") {
				await applyMailedCode({ data: {
					email: address,
					code,
					password
				} });
				await signInWithEmail(address, password, callbackURL);
			} else if (mode === "up") {
				const label = name.trim() || address.split("@")[0] || "Leerling";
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
				setError("Dit adres heeft al een account. Meld je aan met het wachtwoord, of vul de code uit je mail in.");
				setMode("in");
			} else if (/invalid email or password|INVALID_EMAIL_OR_PASSWORD/i.test(message)) setError("Adres of wachtwoord klopt niet. Eerste keer? Maak hieronder een account.");
			else if (/tekens|letter|cijfer|staat nog niet|code klopt|verlopen|Te veel/i.test(message)) setError(message);
			else if (/FORBIDDEN/i.test(message)) setError("Dit adres staat nog niet in de school. Vraag de beheerder om je eerst toe te voegen.");
			else setError("Aanmelden lukte niet. Controleer het adres en probeer opnieuw.");
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [microsoft ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "inline-flex h-11 items-center justify-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
			onClick: () => {
				const url = "/api/microsoft/start";
				if (window.top && window.top !== window.self) window.open(url, "klopt-microsoft", "popup,width=480,height=720");
				else window.location.assign(url);
			},
			children: "Aanmelden met Microsoft 365"
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "flex flex-col gap-3",
			onSubmit: (event) => void submit(event),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: justSet ? "Je wachtwoord is ingesteld. Meld je aan met het nieuwe." : mode === "code" ? "Vul de code uit je schoolmail en kies je wachtwoord. Zo weten we dat het adres van jou is." : mode === "up" ? "Gebruik het adres dat de school al heeft ingevuld. Kies meteen een wachtwoord. Daarna krijg je een code in die mail." : "Meld aan met je schoolaccount. Met Microsoft 365 als de school dat aanzet, of met het wachtwoord van Klopt."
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
				mode === "code" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm",
					children: ["Code uit de mail", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: code,
						onChange: (event) => setCode(event.target.value),
						inputMode: "numeric",
						autoComplete: "one-time-code",
						placeholder: "123456",
						className: "h-11 rounded-xl border border-line bg-surface px-3 text-sm tracking-widest focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm",
					children: [mode === "in" ? "Wachtwoord" : "Nieuw wachtwoord", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						required: true,
						value: password,
						onChange: (event) => setPassword(event.target.value),
						autoComplete: mode === "in" ? "current-password" : "new-password",
						className: "h-11 rounded-xl border border-line bg-surface px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
					})]
				}),
				mode !== "in" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted",
					children: "Minstens 10 tekens, met een letter en een cijfer."
				}) : null,
				mode !== "in" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1 text-sm",
					children: ["Herhaal het wachtwoord", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						required: true,
						value: again,
						onChange: (event) => setAgain(event.target.value),
						autoComplete: "new-password",
						className: "h-11 rounded-xl border border-line bg-surface px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
					})]
				}) : null,
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-ihh-orange",
					children: error
				}) : null,
				sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Als dit adres een account heeft, sturen we een mail met een code. Geen mail? Vraag de beheerder om je wachtwoord te wissen."
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					loading: busy,
					children: mode === "code" ? "Code en wachtwoord bewaren" : mode === "in" ? "Aanmelden" : "Account maken"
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
					children: mode === "in" ? "Nog geen account? Maak er een met het adres van de school." : "Ik heb al een account."
				}),
				mode !== "code" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-left text-sm font-medium text-ihh-blue",
					onClick: () => {
						setMode("code");
						setError(null);
					},
					children: "Ik heb een code uit mijn mail"
				}) : null
			]
		})]
	});
}
function isoToFlemish(iso) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
	const [year, month, day] = iso.split("-");
	return `${day}/${month}/${year}`;
}
function flemishToIso(value) {
	const match = value.trim().match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
	if (!match) return null;
	const day = Number(match[1]);
	const month = Number(match[2]);
	const year = Number(match[3]);
	if (month < 1 || month > 12 || day < 1 || day > 31 || year < 2e3 || year > 2100) return null;
	const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
	const check = /* @__PURE__ */ new Date(`${iso}T00:00:00Z`);
	if (check.getUTCFullYear() !== year || check.getUTCMonth() + 1 !== month || check.getUTCDate() !== day) return null;
	return iso;
}
/** Tekstveld dd/mm/jjjj. De waarde naar de pagina blijft jjjj-mm-dd. */
function DateField({ id, name, value, defaultValue, required, disabled, className, ariaLabel, onChange }) {
	const controlled = value !== void 0;
	const [iso, setIso] = (0, import_react.useState)(value || defaultValue || "");
	const [text, setText] = (0, import_react.useState)(isoToFlemish(value || defaultValue || ""));
	(0, import_react.useEffect)(() => {
		if (!controlled) return;
		setIso(value || "");
		setText(isoToFlemish(value || ""));
	}, [controlled, value]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [name ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type: "hidden",
		name,
		value: controlled ? value || "" : iso
	}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		id,
		type: "text",
		inputMode: "numeric",
		lang: "nl-BE",
		autoComplete: "off",
		placeholder: "dd/mm/jjjj",
		"aria-label": ariaLabel,
		required,
		disabled,
		value: text,
		onChange: (event) => {
			const next = event.target.value;
			setText(next);
			if (next.trim() === "") {
				setIso("");
				onChange?.("");
				return;
			}
			const parsed = flemishToIso(next);
			if (parsed) {
				setIso(parsed);
				onChange?.(parsed);
			}
		},
		className
	})] });
}
function Input({ id, label, hint, error, leftIcon, rightIcon, className, disabled, type, value, defaultValue, name, required, onChange, ...props }) {
	const generatedId = (0, import_react.useId)();
	const inputId = id ?? generatedId;
	const message = error || hint;
	const messageId = message ? `${inputId}-message` : void 0;
	const fieldClass = cn("h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink shadow-soft placeholder:text-muted", "transition-colors duration-200 focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none", "disabled:cursor-not-allowed disabled:bg-chip disabled:opacity-70", leftIcon && "pl-10", rightIcon && "pr-10", error && "border-danger focus:border-danger focus:ring-danger", className);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex w-full flex-col gap-1.5",
		children: [
			label ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: inputId,
				className: "text-sm font-medium text-ink",
				children: label
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [
					leftIcon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted",
						"aria-hidden": true,
						children: leftIcon
					}) : null,
					type === "date" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateField, {
						id: inputId,
						name,
						value: typeof value === "string" ? value : void 0,
						defaultValue: typeof defaultValue === "string" ? defaultValue : void 0,
						required,
						disabled,
						className: fieldClass,
						onChange: (iso) => onChange?.({ target: { value: iso } })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: inputId,
						name,
						type,
						value,
						defaultValue,
						required,
						disabled,
						onChange,
						"aria-invalid": error ? true : void 0,
						"aria-describedby": messageId,
						className: fieldClass,
						...props
					}),
					rightIcon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted",
						"aria-hidden": true,
						children: rightIcon
					}) : null
				]
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: messageId,
				className: cn("text-sm", error ? "text-danger" : "text-muted"),
				children: message
			}) : null
		]
	});
}
//#endregion
export { sendParentWelcomes as A, saveGuardians as C, saveSchoolCard as D, saveProfile as E, wipePassword as M, saveSettings as O, resetParentPassword as S, saveMicrosoftSettings as T, listAccessPeople as _, cn as a, noteOwnPassword as b, getMailConfirm as c, getMyAccount as d, getParentWelcome as f, linkParent as g, getStudentGuardians as h, OutlookSignIn as i, setPasswordFromMail as j, saveStudentPhoto as k, getMailLink as l, getSchoolDesk as m, DateField as n, confirmMailCode as o, getSchoolCard as p, Input as r, getFamilySwitch as s, Button as t, getMicrosoftSettings as u, listParents as v, saveMailLink as w, resendMailCode as x, listPasswordMails as y };
