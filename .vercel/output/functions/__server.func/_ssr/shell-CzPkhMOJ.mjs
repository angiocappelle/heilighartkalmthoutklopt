import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { A as MessagesSquare, Ct as Calculator, Et as Archive, F as Megaphone, G as KeyRound, I as Mail, L as LogOut, P as Menu, Q as GraduationCap, R as LogIn, Tt as Bell, V as Link2, Y as House, Z as HeartHandshake, _ as Search, a as UserPlus, at as FileText, c as Target, ct as Ellipsis, ft as ClipboardCheck, gt as ChevronDown, h as Settings, i as UserRound, k as Monitor, p as ShieldCheck, pt as CircleHelp, r as Users, rt as FolderOpen, wt as BookOpen, x as QrCode, xt as CalendarDays } from "../_libs/lucide-react.mjs";
import { r as Input, t as Button } from "./input-BRNOis38.mjs";
import { b as Link, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { a as disableMfa, c as replaceMfa, i as confirmMfa, l as replaceOwnerPassword, n as beginMfa, o as getMfaStatus, u as verifyMfa } from "./api-xb0ZIJsp.mjs";
import { n as assertSafeUpload } from "./safe-file-UZEZ05e-.mjs";
import { u as getUnreadCount } from "./api-1GfibQGQ.mjs";
import { n as clearSchoolLogin, r as hasSchoolLogin } from "./school-login-D58ggSx1.mjs";
import { i as signIn, o as signOut, t as authClient } from "./client-DF0Z2VKi.mjs";
import { i as primaryModules, r as pinChoices, t as jumpTargets } from "./modules-BpXdfiSO.mjs";
import { a as getMailConfirm, i as getFamilySwitch, n as OutlookSignIn, r as confirmMailCode, t as HeadingMark, v as resendMailCode } from "./outlook-sign-in-CQ8kfMwK.mjs";
import { a as DialogOverlay, c as DialogTrigger, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { a as DropdownMenuTrigger, i as DropdownMenuPortal, n as DropdownMenuContent, r as DropdownMenuItem, t as DropdownMenu } from "../_libs/@radix-ui/react-dropdown-menu+[...].mjs";
import { I as GROK_PROVIDERS, L as hasGateSessionMarker } from "./server-Ed9-JS01.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/shell-CzPkhMOJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Current user + loading state. Same behavior in live preview and when deployed:
*   - Auth enabled -> the real signed-in user; `user` is `null` while
*                            the session resolves (`isPending: true`) and when
*                            signed out (`isPending: false`). Session comes from
*                            Better Auth `useSession()` → `/api/auth/get-session`
*                            (cookie when deployed; bearer in live preview).
*   - Auth disabled (`VITE_AUTH_ENABLED=false`) -> `DEV_USER`, never pending.
*
* Protect a route by waiting out `isPending` before acting on `user` —
* redirecting on `user: null` alone bounces signed-in visitors to sign-in on
* every hard reload:
*
*   import { RedirectToSignIn } from "@/lib/auth/gates";
*   const { user, isPending } = useCurrentUserState();
*   if (isPending) return null;              // still resolving — don't redirect yet
*   if (!user) return <RedirectToSignIn />;  // definitely signed out
*
* `authEnabled` is a module-level constant fixed at load, so the guarded hook
* call keeps a stable hook order across every render of a given component.
*/
function useCurrentUserState() {
	return useSessionUserState();
}
function useSessionUserState() {
	const { data, isPending } = authClient.useSession();
	const id = data?.user.id;
	const displayName = data?.user.name ?? null;
	const primaryEmail = data?.user.email ?? null;
	const profileImageUrl = data?.user.image ?? null;
	const user = (0, import_react.useMemo)(() => id ? {
		id,
		displayName,
		primaryEmail,
		profileImageUrl,
		isDevFallback: false
	} : null, [
		id,
		displayName,
		primaryEmail,
		profileImageUrl
	]);
	return (0, import_react.useMemo)(() => ({
		user,
		isPending
	}), [user, isPending]);
}
/**
* Convenience view of `useCurrentUserState().user` for display (e.g.
* `user?.displayName ?? "Guest"`). NOTE: `null` means *loading OR signed out* —
* for redirects/guards use `useCurrentUserState()` and check `isPending`.
*/
function useCurrentUser() {
	return useCurrentUserState().user;
}
var allowed = new Set(pinChoices);
var getNavBar = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6a669de229334decc9f5e6782712a773ef82053481a19076316c9e01f9ae6931"));
var saveNavPins = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	return { pins: [...new Set((Array.isArray(input.pins) ? input.pins : []).filter((id) => allowed.has(id)))] };
}).handler(createSsrRpc("9162f2328f2238ee90961d06b9ab9e38d2524db066e77490dfc57df6106b59b9"));
var getSchoolSwitches = createServerFn({ method: "GET" }).handler(createSsrRpc("c54ec04f0053ef4b8dce0c45a177884f58f977148ac89072026f991e27648d82"));
var setCalculatorOpen = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((open) => open === true).handler(createSsrRpc("d0d8d218625c5144e4e30e54610faf032dafa7bd00a8a1d4f7bc93d0460bfb37"));
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function splitCourse(id) {
	if (id.startsWith("gedeeld~")) {
		const parts = id.slice(8).split("~");
		if (parts.length < 2 || !parts[0] || !parts[1]) return null;
		const token = parts.slice(2).join("~");
		const grade = !token || token === "-" ? "" : decodeURIComponent(token);
		return {
			kind: "shared",
			teacherId: parts[0],
			subjectId: parts[1],
			grade
		};
	}
	const cut = id.indexOf("~");
	if (cut < 1 || cut === id.length - 1) return null;
	return {
		kind: "class",
		classId: id.slice(0, cut),
		subjectId: id.slice(cut + 1)
	};
}
function courseKey(id) {
	const key = splitCourse(id);
	if (!key) throw new Error("Dit vak bestaat niet.");
	return key;
}
function fileOf(name, mime, content) {
	if (typeof content !== "string" || !content) return null;
	const raw = content.includes(",") ? content.slice(content.indexOf(",") + 1) : content;
	const cleanName = plain(name, 140) || "bestand";
	const cleanMime = plain(mime, 120);
	return assertSafeUpload(cleanName, cleanMime, raw);
}
var getMyCourses = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("143457112bc93ed08282333825cc03c7bd34dff3dde7bd1da2364a3c2dc64320"));
var getCourseRoom = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((courseId) => ({
	courseId,
	key: courseKey(courseId)
})).handler(createSsrRpc("636688e1fdebdb67b5ae27b8ae1f1554e9bee626b644d4bc33865f54c7db97f8"));
var saveCoursePost = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 120);
	if (title.length < 2) throw new Error("Geef het nieuws een titel.");
	return {
		key: courseKey(input.courseId),
		title,
		body: plain(input.body, 2e3),
		share: Boolean(input.share)
	};
}).handler(createSsrRpc("bec026c6ef6b0db84718dda24ed6ceabcbf18e48e66bc0ec3eca5e598a9e57fe"));
var saveCourseFolder = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = plain(input.name, 80);
	if (name.length < 1) throw new Error("Geef de map een naam.");
	const visibleFrom = typeof input.visibleFrom === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.visibleFrom) ? input.visibleFrom : "";
	return {
		key: courseKey(input.courseId),
		parentId: plain(input.parentId, 80),
		name,
		visibleFrom,
		share: Boolean(input.share)
	};
}).handler(createSsrRpc("a5081bcf9f94871efd358bd07b2e4ee7c639e533efa1497c181b4a584b6aed0d"));
var saveCourseFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const file = fileOf(input.name, input.mime, input.content);
	if (!file) throw new Error("Kies een document om te uploaden.");
	const folderId = plain(input.folderId, 80);
	if (!folderId && !input.courseId) throw new Error("Kies eerst een vak.");
	return {
		key: input.courseId ? courseKey(input.courseId) : null,
		folderId,
		file,
		share: Boolean(input.share)
	};
}).handler(createSsrRpc("21eae7c464273c4271f51aeb4a995cf32141fdc399c4dea1cc7a2eeab0ddf571"));
var setCourseFileVisible = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input?.id, 80);
	if (!id) throw new Error("Kies een bestand.");
	return {
		id,
		visible: Boolean(input?.visible)
	};
}).handler(createSsrRpc("d791b5321f286ae2c415f977bcf9bbd64b7bba516b8a9c7e98e2e8d9c1bc4ad6"));
var setCourseFileWindow = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input?.id, 80);
	if (!id) throw new Error("Kies een bestand.");
	const from = input?.visibleFrom ? String(input.visibleFrom) : "";
	const until = input?.visibleUntil ? String(input.visibleUntil) : "";
	if (from && !/^\d{4}-\d{2}-\d{2}$/.test(from)) throw new Error("Kies een geldige begindatum.");
	if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) throw new Error("Kies een geldige einddatum.");
	if (from && until && until < from) throw new Error("De einddatum ligt voor de begindatum.");
	return {
		id,
		from,
		until
	};
}).handler(createSsrRpc("65dd437d0698ef39f4e676183e4c8f5616d601c9b24fddaafb6ab60c67500ec1"));
var removeCourseFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(typeof input === "string" ? input : input?.id, 80);
	if (!id) throw new Error("Kies een bestand.");
	return id;
}).handler(createSsrRpc("95f5bcd6375dbbb1967c754071ae2090cd5ce445854129654c7c91c7526a0e32"));
var saveCourseLink = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	const url = plain(input.url, 400);
	if (title.length < 2) throw new Error("Geef de link een naam.");
	if (!/^https?:\/\//.test(url)) throw new Error("De link moet met http:// of https:// beginnen.");
	return {
		key: courseKey(input.courseId),
		title,
		url,
		note: plain(input.note, 300),
		share: input.share !== false
	};
}).handler(createSsrRpc("e9d7b4d1fb86b914804c34c3d53f78846e9a3dd921c770236625db811ceb4e27"));
var saveCourseTask = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef de opdracht een titel.");
	if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input.dueAt ?? "")) throw new Error("Kies een deadline met uur.");
	const maxScore = Number(input.maxScore ?? 20);
	if (!Number.isFinite(maxScore) || maxScore <= 0 || maxScore > 100) throw new Error("De maximumscore ligt tussen 1 en 100.");
	return {
		key: courseKey(input.courseId),
		title,
		instructions: plain(input.instructions, 2e3),
		dueAt: input.dueAt,
		groupWork: Boolean(input.groupWork),
		maxScore,
		file: fileOf(input.fileName, input.fileMime, input.fileBase64),
		share: input.share !== false
	};
}).handler(createSsrRpc("f868fe6ceeec65d5516e139d0a4208c188496c49a481edd824c587baaab28c35"));
var handInTask = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const file = fileOf(input.fileName, input.fileMime, input.fileBase64);
	if (!file || !plain(input.taskId, 80)) throw new Error("Kies het bestand dat je inlevert.");
	return {
		taskId: plain(input.taskId, 80),
		file
	};
}).handler(createSsrRpc("b60271fc0797f8c6b3e3bb0eea31279eddd686e272356a72ad13b862e1bbdc73"));
var reviewTask = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const score = input.score === null || input.score === void 0 || input.score === "" ? null : Number(input.score);
	if (score !== null && (!Number.isFinite(score) || score < 0 || score > 100)) throw new Error("Het cijfer klopt niet.");
	return {
		submissionId: plain(input.submissionId, 80),
		feedback: plain(input.feedback, 2e3),
		score,
		file: fileOf(input.fileName, input.fileMime, input.fileBase64)
	};
}).handler(createSsrRpc("0bb0125b8237b28e15ae0816c07855d0d7e296e65228715dc8dec9f52b3940b3"));
function questionsOf(value) {
	if (!Array.isArray(value) || value.length === 0 || value.length > 20) throw new Error("Voeg 1 tot 20 vragen toe.");
	return value.map((item, index) => {
		const row = item;
		const prompt = plain(row.prompt, 400);
		if (!prompt) throw new Error(`Vraag ${index + 1} is leeg.`);
		const id = plain(row.id, 40) || `q${index + 1}`;
		if (row.kind === "choice") {
			const choices = (row.choices ?? []).map((choice) => plain(choice, 160)).filter(Boolean).slice(0, 6);
			const correct = Number(row.correct);
			if (choices.length < 2 || !Number.isInteger(correct) || correct < 0 || correct >= choices.length) throw new Error(`Meerkeuzevraag ${index + 1} is onvolledig.`);
			return {
				id,
				kind: "choice",
				prompt,
				choices,
				correct
			};
		}
		if (row.kind === "gap") {
			const answer = plain(row.answer, 120);
			if (!answer) throw new Error(`Invulvraag ${index + 1} heeft geen antwoord.`);
			return {
				id,
				kind: "gap",
				prompt,
				answer
			};
		}
		if (row.kind === "match") {
			const pairs = (row.pairs ?? []).map((pair) => ({
				left: plain(pair.left, 80),
				right: plain(pair.right, 80)
			})).filter((pair) => pair.left && pair.right).slice(0, 6);
			if (pairs.length < 2) throw new Error(`Koppelvraag ${index + 1} heeft minstens twee paren nodig.`);
			return {
				id,
				kind: "match",
				prompt,
				pairs
			};
		}
		if (row.kind === "open") return {
			id,
			kind: "open",
			prompt
		};
		throw new Error(`Vraag ${index + 1} heeft een onbekend type.`);
	});
}
var saveQuiz = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef de oefening een titel.");
	const mode = input.mode === "exam" ? "exam" : "practice";
	const minutes = input.minutes ? Number(input.minutes) : null;
	if (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 180)) throw new Error("De tijdslimiet ligt tussen 1 en 180 minuten.");
	return {
		key: courseKey(input.courseId),
		title,
		mode,
		minutes,
		questions: questionsOf(input.questions),
		share: input.share !== false
	};
}).handler(createSsrRpc("0b93f6a777fbba974d7a0758e7398bcaee28249eab08ce1c7be93ba91c016c1f"));
var getQuiz = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((quizId) => plain(quizId, 80)).handler(createSsrRpc("d9bcc03baed4c93436b0e5f8c5cc5321b0feebb472cdba6e8a82820bfcbebd52"));
var submitQuiz = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!plain(input.quizId, 80) || !input.answers || typeof input.answers !== "object") throw new Error("Antwoorden ontbreken.");
	const answers = {};
	for (const [key, value] of Object.entries(input.answers).slice(0, 30)) answers[plain(key, 40)] = plain(value, 500);
	return {
		quizId: plain(input.quizId, 80),
		answers
	};
}).handler(createSsrRpc("b45b01f793bf598fef0b00bbec00db749eac67f1c946f529e3142337cf627db9"));
var downloadCourseBlob = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => {
	if (input.kind !== "file" && input.kind !== "task" && input.kind !== "handin" && input.kind !== "return") throw new Error("Onbekend bestand.");
	return {
		kind: input.kind,
		id: plain(input.id, 80)
	};
}).handler(createSsrRpc("ef3fc59cc6da04b9e57c16a6af243ad289b9556d36a9ef02a70418ca1c593cad"));
var audienceLabel = {
	leerling: "Leerling",
	ouder: "Ouder",
	leerkracht: "Leerkracht"
};
var audienceIntro = {
	leerling: {
		title: "Kies wat je wilt doen",
		text: "Je hoeft Klopt niet te kennen. Kies hieronder je vraag. Elke uitleg zegt eerst waar je tikt, en daarna wat je doet."
	},
	ouder: {
		title: "Kies wat je wilt doen",
		text: "Je ziet de agenda, de punten en het rapport van je kind. Kies hieronder je vraag. Het secretariaat helpt als iets niet lukt."
	},
	leerkracht: {
		title: "Kies wat je wilt doen",
		text: "De gewone taken staan bovenaan. Beheer staat apart, onderaan. Je hoeft dat deel niet te lezen als je geen beheerder bent."
	}
};
var wants = {
	leerling: [
		{
			label: "Ik kan niet aanmelden",
			chapter: "aanmelden"
		},
		{
			label: "Waar staat mijn agenda?",
			chapter: "agenda"
		},
		{
			label: "Ik moet een taak indienen",
			chapter: "vakken"
		},
		{
			label: "Ik zie mijn punten niet",
			chapter: "punten"
		},
		{
			label: "Ik was afwezig",
			chapter: "afwezig"
		},
		{
			label: "Er is een toets met het rekentoestel",
			chapter: "toets"
		},
		{
			label: "Ik ben mijn wachtwoord kwijt",
			chapter: "hulp"
		}
	],
	ouder: [
		{
			label: "Ik kan niet aanmelden",
			chapter: "aanmelden"
		},
		{
			label: "Ik heb twee kinderen",
			chapter: "kind"
		},
		{
			label: "Waar staat de agenda?",
			chapter: "agenda"
		},
		{
			label: "Ik zie de punten niet",
			chapter: "punten"
		},
		{
			label: "Mijn kind is ziek",
			chapter: "afwezig"
		},
		{
			label: "Ik wil een oudercontact",
			chapter: "contact"
		},
		{
			label: "Ik ben mijn wachtwoord kwijt",
			chapter: "hulp"
		}
	],
	leerkracht: [
		{
			label: "Ik kom er niet in",
			chapter: "aanmelden"
		},
		{
			label: "Een bericht naar een klas",
			chapter: "berichten"
		},
		{
			label: "Een les of toets in de agenda",
			chapter: "agenda"
		},
		{
			label: "Leerplandoelen per vak",
			chapter: "doelen"
		},
		{
			label: "Een bestand tonen of verbergen",
			chapter: "vak"
		},
		{
			label: "Aanwezigheden aanduiden",
			chapter: "aanwezig"
		},
		{
			label: "Punten ingeven",
			chapter: "punten"
		},
		{
			label: "Een toets op het rekentoestel",
			chapter: "toets"
		},
		{
			label: "Iemand toevoegen",
			chapter: "beheer"
		}
	]
};
var guide = {
	leerling: [
		{
			id: "waar",
			group: "Beginnen",
			title: "Zo vind je alles terug",
			href: "/",
			where: "De blauwe balk",
			lead: "Op een computer en een brede iPad staat het menu bovenaan. Op een telefoon staat het onderaan.",
			steps: [
				"Onderaan of bovenaan tik je Start, Agenda, Punten of Berichten.",
				"De rest zit onder Meer: vakken, afwezigheden, rapport, profiel en deze handleiding.",
				"Het vraagteken opent opnieuw deze pagina.",
				"Het belletje toont wat nieuw is. De ronde bol met je initialen is je profiel."
			]
		},
		{
			id: "aanmelden",
			group: "Beginnen",
			title: "Aanmelden, de eerste keer",
			href: "/login",
			where: "Knop Aanmelden",
			lead: "De school zet je e-mailadres eerst klaar. Een onbekend adres werkt niet.",
			steps: [
				"Open de site en kies Aanmelden.",
				"Staat Aanmelden met Outlook er, dan mag je die knop gebruiken met je schooladres. Een wachtwoord blijft ook werken.",
				"Kies Account maken alleen de eerste keer, als je nog geen wachtwoord hebt. Gebruik het adres dat de school kent.",
				"Kies een wachtwoord van minstens 10 tekens, met een letter en een cijfer. Herhaal het.",
				"Er komt een mail met 6 cijfers. Zet die op de site. Kijk ook bij ongewenste mail.",
				"Daarna meld je aan met dat wachtwoord of met Outlook. Jij hebt geen authenticator nodig. Dat is alleen voor leerkrachten."
			],
			watch: "Deel je wachtwoord met niemand, ook niet met een klasgenoot."
		},
		{
			id: "start",
			group: "Elke dag",
			title: "Startpagina",
			href: "/",
			where: "Start",
			lead: "Dit is het scherm na het aanmelden.",
			steps: [
				"Links staan mededelingen van de school.",
				"In het midden staat je week.",
				"Rechts staan links naar andere schoolsites. SharePoint en Teams staan daar ook, zodra de school de adressen invult. Op een school-iPad openen die zonder nieuw wachtwoord.",
				"Tik een blok om het te openen. Lege blokken hoef je niet te zoeken."
			]
		},
		{
			id: "berichten",
			group: "Elke dag",
			title: "Een bericht lezen of sturen",
			href: "/berichten",
			where: "Berichten",
			lead: "Dit is je postvak met de school. Geen privéchat.",
			steps: [
				"Een bolletje bij Berichten betekent dat er iets ongelezen is. Tik het bericht.",
				"Nieuw bericht: tik de knop en typ de naam van een leerkracht. Je hoeft geen e-mailadres te kennen.",
				"Een bestand voeg je toe met Bijlage. Je mag er drie toevoegen.",
				"Verstuur. Het antwoord komt in hetzelfde gesprek."
			],
			watch: "Je ouders zien alleen berichten die naar hen zijn gestuurd. Zij zien niet jouw hele postvak."
		},
		{
			id: "agenda",
			group: "Elke dag",
			title: "Agenda, taken en toetsen",
			href: "/planner",
			where: "Agenda",
			lead: "Hier staat je week: lessen, huiswerk en toetsen.",
			steps: [
				"Bovenaan kies je de week. Vandaag brengt je terug naar deze week.",
				"Alles, Lessen, Taken of Toetsen filtert de week. De rest blijft staan, maar wordt stiller.",
				"Op een tablet zie je één dag. Tik een andere dag, of veeg. Op een groot scherm zie je de hele week, met het uur links.",
				"Tik een leeg uur om zelf een to do te zetten, bijvoorbeeld Boek meebrengen. Op een groot scherm verschijnt het plusje als je over het uur gaat.",
				"Een leerkracht kan iets alleen voor jou in de agenda zetten. Andere leerlingen zien dat niet.",
				"Geef een vak een kleur als je de week duidelijker wilt. Die kleur zie alleen jij.",
				"Een taak uit een vak staat hier ook, met de deadline."
			]
		},
		{
			id: "vakken",
			group: "Elke dag",
			title: "Vak openen en een taak indienen",
			href: "/vakken",
			where: "Meer, dan Vakken",
			lead: "Elk vak is een map met nieuws, bestanden en taken.",
			steps: [
				"Kies het vak.",
				"De onderdelen staan in een rij: Nieuws, Documenten, Links, Uploadzone en Oefeningen. Op een tablet schuif je die rij opzij.",
				"Je ziet alleen bestanden die de leerkracht zichtbaar heeft gezet, en alleen binnen de periode die daarbij staat.",
				"Een taak lever je in bij Uploadzone. Kies je bestand en verstuur. Downloaden bij Documenten is geen inzending.",
				"Na de deadline staat er te laat. Dien hem toch in als de leerkracht dat vraagt.",
				"Een oefening mag je opnieuw maken. Een toets in het vak maar één keer."
			]
		},
		{
			id: "punten",
			group: "Elke dag",
			title: "Punten en rapport",
			href: "/punten",
			where: "Punten, en Rapporten onder Meer",
			lead: "Je ziet een cijfer pas wanneer de leerkracht of de school het vrijgeeft.",
			steps: [
				"Open Punten en kies de periode.",
				"Per vak zie je dagelijks werk, het examen en het totaal.",
				"Groen is minstens de helft. Rood ligt eronder.",
				"WA, OA, VRIJ en NA zijn geen nul. Die tellen niet mee.",
				"Het rapport staat onder Meer, bij Rapporten. Het opent pas als de school de periode publiceert."
			],
			watch: "Zie je nog niets, dan is het cijfer nog verborgen. Vernieuwen helpt niet. Wacht tot de leerkracht het vrijgeeft."
		},
		{
			id: "afwezig",
			group: "Elke dag",
			title: "Afwezigheden bekijken",
			href: "/afwezigheden",
			where: "Meer, dan Afwezigheden",
			lead: "Je ziet of je aanwezig, te laat of afwezig was.",
			steps: [
				"Open Afwezigheden.",
				"Elke les staat op aanwezig, te laat of afwezig.",
				"Een doktersbriefje geef je af op school. Het secretariaat zet de afwezigheid op gewettigd."
			],
			watch: "Zelf een afwezigheid wegklikken kan niet."
		},
		{
			id: "profiel",
			group: "Elke dag",
			title: "Profiel en wachtwoord",
			href: "/profiel",
			where: "De ronde bol rechtsboven, of Meer en dan Profiel",
			lead: "Hier pas je alleen je eigen gegevens aan.",
			steps: [
				"Telefoon en foto mag je zelf wijzigen.",
				"Je klas en je ouderadressen wijzigt het secretariaat. Zo gaat een rapport niet naar een verkeerd adres.",
				"Je wachtwoord wijzig je onder Aanmelden.",
				"Bij Belletje kies je wat er bovenaan verschijnt. Er gaat geen extra mail uit.",
				"Onder Meldingscentrum kies je een mail bij een taak, toets, leerlingnotitie of punt. Eigen niet-storen-uren zetten de mail uit tot het uur voorbij is."
			]
		},
		{
			id: "rekentoestel",
			group: "Elke dag",
			title: "Rekentoestel",
			href: "/rekentoestel",
			where: "Meer, dan Rekentoestel",
			lead: "Rekenen, een grafiek, een tabel en statistiek. Je werk blijft van jou.",
			steps: [
				"Tik de toetsen of typ de berekening. Daarna = of Enter.",
				"Graden of radialen kies je bovenaan. Een komma is een decimaalteken.",
				"Bij Grafiek zet je een functie. Sleep om te verschuiven. Tik voor een punt op de kromme.",
				"Je werkruimte wordt voor jou bewaard. Een andere leerling ziet die niet."
			],
			watch: "Dit is geen exacte algebra. Een integraal of afgeleide is een benadering."
		},
		{
			id: "toets",
			group: "Elke dag",
			title: "Tijdens een toets",
			href: "/rekentoestel",
			where: "De link of code van je leerkracht",
			lead: "Tijdens een toets zie je alleen het rekentoestel. De rest van Klopt is dicht.",
			steps: [
				"Meld je aan vóór de toets begint.",
				"Open de link van je leerkracht, of vul de korte code in. De code vervangt je aanmelding niet.",
				"Je krijgt een lege werkruimte. Je gewone berekeningen komen niet mee.",
				"Klaar? Tik Ik ben klaar. Dat stopt de toets niet.",
				"Mails, punten en lessen blijven dicht tot de leerkracht de toets beëindigt. Opnieuw laden of een andere pagina openen helpt niet."
			],
			watch: "De iPad zelf wordt apart afgeschermd door de school, via Jamf Teacher. Klopt vergrendelt alleen Klopt."
		},
		{
			id: "hulp",
			group: "Hulp",
			title: "Lukt het niet?",
			href: "/login",
			where: "Vraag het secretariaat",
			lead: "Probeer eerst dit. Daarna helpt de school je verder.",
			steps: [
				"Wachtwoord vergeten: vul je schooladres in en tik Wachtwoord vergeten. Je krijgt een mail met een code en kiest zelf een nieuw wachtwoord.",
				"Geen mail met 6 cijfers: kijk bij ongewenste mail en wacht een minuut. Vraag daarna de code aan het secretariaat. Die geven ze alleen aan jou.",
				"Een pagina blijft leeg: vernieuw één keer. Werkt het nog niet, sluit het tabblad en meld opnieuw aan.",
				"Je zit op het rekentoestel vast tijdens een toets: dat hoort zo. Alleen de leerkracht stopt de toets.",
				"Op een ander toestel meld je opnieuw aan. Je gegevens blijven dezelfde."
			]
		}
	],
	ouder: [
		{
			id: "waar",
			group: "Beginnen",
			title: "Zo vind je alles terug",
			href: "/",
			where: "De blauwe balk",
			lead: "Je volgt één kind tegelijk. Op een computer en een brede iPad staat het menu bovenaan. Op een telefoon staat het onderaan.",
			steps: [
				"Op een computer staat het menu bovenaan. Op een iPad of telefoon staat het onderaan.",
				"Start, Agenda, Punten en Berichten gebruik je het meest.",
				"Onder Meer zitten afwezigheden, het rapport, oudercontact en deze handleiding.",
				"Het vraagteken opent deze pagina opnieuw."
			]
		},
		{
			id: "aanmelden",
			group: "Beginnen",
			title: "Aanmelden, de eerste keer",
			href: "/login",
			where: "Knop Aanmelden",
			lead: "De school vult je e-mailadres in. Daarna kies jij zelf het wachtwoord.",
			steps: [
				"Open de link in de mail van de school, of ga naar Aanmelden.",
				"Staat Aanmelden met Outlook er, dan mag je die knop gebruiken met het adres dat de school kent.",
				"Kies Account maken met datzelfde adres als je nog geen wachtwoord hebt.",
				"Kies een wachtwoord van minstens 10 tekens, met een letter en een cijfer.",
				"Zet de 6 cijfers uit de mail op de site.",
				"De volgende keren meld je aan met dat wachtwoord of met Outlook, als die knop er staat. Een authenticator heb je niet nodig."
			]
		},
		{
			id: "kind",
			group: "Beginnen",
			title: "Twee of meer kinderen",
			href: "/",
			where: "De balk Kind, onder het menu",
			lead: "Heb je meer dan één kind op school, dan wissel je bovenaan van kind.",
			steps: [
				"Onder de blauwe balk staan de namen.",
				"Tik de naam die je wilt zien.",
				"Agenda, punten, rapport en afwezigheden wisselen mee.",
				"Je berichten blijven van jouw account."
			],
			watch: "Zie je maar één kind terwijl je er twee hebt, dan ontbreekt de koppeling. Het secretariaat zet die."
		},
		{
			id: "agenda",
			group: "Elke dag",
			title: "Agenda van je kind",
			href: "/planner",
			where: "Agenda",
			lead: "Je ziet lessen, taken, toetsen en een korte opmerking van de leerkracht.",
			steps: [
				"Open Agenda. De titel zegt van welk kind de week is.",
				"Pijlen gaan naar een andere week. Vandaag brengt je terug.",
				"Op een tablet zie je één dag. Op een groot scherm de hele week.",
				"Een taak of toets uit een vak staat op de dag van de deadline.",
				"Een korte opmerking bij een lesuur is voor jou en je kind. Het is geen zorgfiche."
			],
			watch: "Je kan de agenda bekijken. Lessen wissen of verzetten kan je niet."
		},
		{
			id: "punten",
			group: "Elke dag",
			title: "Punten en rapport",
			href: "/punten",
			where: "Punten, en Rapporten onder Meer",
			lead: "Je ziet hetzelfde als je kind, pas wanneer de school het vrijgeeft.",
			steps: [
				"Open Punten en kies de periode.",
				"Groen is minstens de helft. Rood ligt eronder.",
				"Een opmerking van de leerkracht staat bij het cijfer.",
				"Het rapport open je onder Meer, bij Rapporten.",
				"Tijdens de examens kan de school alle cijfers even verbergen. Dat is normaal."
			]
		},
		{
			id: "afwezig",
			group: "Elke dag",
			title: "Een afwezigheid melden",
			href: "/afwezigheden",
			where: "Meer, dan Afwezigheden",
			lead: "Je ziet het overzicht en je kan een ziekte of afspraak melden.",
			steps: [
				"Open Afwezigheden. Kies het juiste kind als je er meer hebt.",
				"Onderaan staat Afwezigheid melden.",
				"Kies van en tot, schrijf de reden en voeg eventueel een attest toe.",
				"Tik Melding sturen."
			],
			watch: "De melding is nog geen gewettigde afwezigheid. Het secretariaat zet dat zodra het attest in orde is."
		},
		{
			id: "berichten",
			group: "Elke dag",
			title: "Berichten",
			href: "/berichten",
			where: "Berichten",
			lead: "Je leest wat de school naar jou stuurt, en je kan antwoorden.",
			steps: [
				"Open Berichten en tik het gesprek.",
				"Een antwoord schrijf je onderaan hetzelfde gesprek.",
				"Een bestand voeg je toe met Bijlage."
			],
			watch: "Je kan geen nieuw gesprek starten en je ziet de berichten van je kind niet."
		},
		{
			id: "contact",
			group: "Elke dag",
			title: "Een uur voor oudercontact kiezen",
			href: "/oudercontact",
			where: "Meer, dan Oudercontact",
			lead: "Je boekt zelf een vrij kwartier bij de leerkrachten van je kind.",
			steps: [
				"Open Oudercontact wanneer de school de avond heeft opengesteld.",
				"Je ziet alleen vrije kwartieren.",
				"Kies een uur en vul je naam in.",
				"Ongeveer een dag op voorhand verschijnt de afspraak in het belletje."
			],
			watch: "Je kind ziet deze uren niet. Een leerkracht kan een pauze niet zelf dichtdoen. Dat doet de administratie."
		},
		{
			id: "vorig",
			group: "Elke dag",
			title: "Vorig schooljaar",
			href: "/vorig-jaar",
			where: "Zoeken op Vorig schooljaar, of de link in je profiel",
			lead: "Een afgesloten jaar blijft inkijkbaar. Het verdwijnt niet wanneer het nieuwe jaar start.",
			steps: [
				"Open Vorig schooljaar.",
				"Je ziet het archief, niet de nieuwe lessen.",
				"Het lopende jaar staat op de gewone pagina's."
			]
		},
		{
			id: "hulp",
			group: "Hulp",
			title: "Lukt het niet?",
			href: "/login",
			where: "Vraag het secretariaat",
			lead: "Dit zijn de dingen die het vaakst vastlopen.",
			steps: [
				"Wachtwoord vergeten: op het aanmeldscherm tik je Wachtwoord vergeten. De code komt in je mail. Daarmee kies je zelf een nieuw wachtwoord.",
				"Geen code in de mail: kijk bij ongewenste mail. Het secretariaat kan de code tonen, alleen aan jou.",
				"Je ziet het verkeerde kind: tik de andere naam onder de blauwe balk.",
				"Geen punten of rapport: de school heeft die periode nog niet vrijgegeven.",
				"Een pagina laadt niet: vernieuw één keer en meld opnieuw aan."
			]
		}
	],
	leerkracht: [
		{
			id: "waar",
			group: "Beginnen",
			title: "Zo vind je alles terug",
			href: "/",
			where: "De blauwe balk",
			lead: "Op een computer en een brede iPad staat het menu bovenaan. Op een telefoon tik je onderaan op Meer.",
			steps: [
				"Start, Berichten en Agenda staan altijd dichtbij.",
				"Onder Menu kies je wat je in de balk wilt houden. Start blijft altijd staan.",
				"Op een telefoon zitten punten, afwezigheden, zorg, reservaties en het rekentoestel onder Meer.",
				"Het vraagteken is deze handleiding. Het belletje is wat nieuw is. De ronde bol is je profiel.",
				"Beheerders zien onder Meer ook Administratie."
			]
		},
		{
			id: "aanmelden",
			group: "Beginnen",
			title: "Aanmelden",
			href: "/login",
			where: "Knop Aanmelden",
			lead: "Je meldt aan zoals altijd. Mail en authenticator rond je af in je profiel. Tot dan blijven punten, zorg en beheer dicht, de rest van de site niet.",
			steps: [
				"Kies Aanmelden met Outlook als die knop er staat. Je schooladres telt dan als bevestigde mail, en je hebt geen aparte authenticator nodig.",
				"Staat Aanmelden met Smartschool er ook, dan werkt dat hetzelfde. De knop verschijnt pas als de school die koppeling aanzet.",
				"Zonder die knoppen meld je aan met je wachtwoord. In je profiel, onder Aanmelden, bevestig je je schoolmail en kies je Authenticator instellen.",
				"Scan de QR-code met Google Authenticator, Microsoft Authenticator of 1Password. Vul de 6 cijfers in.",
				"Noteer de 8 herstelcodes op papier en leg ze weg. Elk werkt één keer.",
				"Op een nieuw toestel, en na 4 uur niets doen, vul je de 6 cijfers opnieuw in."
			],
			watch: "Een nieuwe QR-code vraagt eerst de huidige code. Zelf de authenticator uitzetten kan niet. Is je telefoon weg, dan doet een andere beheerder dat onder Beveiliging en 2FA."
		},
		{
			id: "start",
			group: "Elke dag",
			title: "Startpagina",
			href: "/",
			where: "Start",
			lead: "Mededelingen, de week en schoolinfo op één scherm.",
			steps: [
				"Links de mededelingen, in het midden de week, rechts de schoolinfo. SharePoint en Teams staan bij de schoolinfo als de adressen zijn ingevuld.",
				"Beheerders passen de kaders aan met het potlood.",
				"De weekkalender past een beheerder aan met Kalender aanpassen."
			]
		},
		{
			id: "berichten",
			group: "Elke dag",
			title: "Een bericht naar een klas of vak",
			href: "/berichten",
			where: "Berichten, dan Nieuw bericht",
			lead: "Je stuurt naar een persoon of naar een hele groep in één keer.",
			steps: [
				"Tik Nieuw bericht.",
				"In Aan typ je een naam, of je duwt op + naast Cc / Bcc.",
				"De + opent de groepen. Zoek op klas, vak, jaar of graad. De groep komt als één blauw label.",
				"Voorbeelden: 3HWA · leerlingen, Vak · Wiskunde, Jaar 1 · leerkrachten.",
				"Bijlage voegt tot drie bestanden toe."
			],
			watch: "Een ouder kan alleen antwoorden. Die kan geen nieuw gesprek starten."
		},
		{
			id: "agenda",
			group: "Elke dag",
			title: "Les, toets of vergadering in de agenda",
			href: "/planner",
			where: "Agenda",
			lead: "Je week, je lesonderwerp en je afspraken staan op één blad.",
			steps: [
				"Bovenaan kies je Agenda, Klasrooster of Lokaalrooster. Het klasrooster is de week van die klas: vak, leerkracht en lokaal. Het lokaalrooster toont welk vak in dat lokaal zit. Beide komen uit hetzelfde Untis-bestand.",
				"De startpagina toont vandaag groot: volgende les, taken, punten en berichten. Daaronder de weeklijst en de maand. Vorige indeling zet de oude pagina terug.",
				"In de agenda zie je op een groot scherm het rustige weekrooster. Op een iPad of telefoon zie je één grote dag, met Vorige en Volgende.",
				"Op een tablet zie je één dag. Tik een andere dag of veeg. Op een groot scherm zie je de hele week, met begin- en einduur links.",
				"Tik het plusje om iets te plannen. Kies to do, les, vergadering of leerlingen. Op een groot scherm verschijnt dat plusje als je over het uur gaat.",
				"Tik een blokje dat jij zette, bijvoorbeeld Leerlingen, om de tekst, de namen of de datum te wijzigen. Verwijderen vraagt eerst om een bevestiging.",
				"Leerlingen: zoek de namen. Alleen die leerlingen zien het in hun agenda, niet de hele klas.",
				"Een toets of taak zet je op het tabblad Toets. Wijzig of Weg past die aan of haalt die weg.",
				"Een mail bij een taak, toets of leerlingnotitie gaat alleen als de school dat aanzet en de persoon het wil. Administratie, Meldingen, is het controlescherm. Standaard geen mail tussen 21:00 en 07:00.",
				"Tik een lesuur. Bovenaan staan knoppen met een symbool: Aanwezig, Kopieer, Vak, Punten en Doelen.",
				"Daaronder kies je een tabblad: Les, Toets, Inhoud of Opmerking. Zo blijft het uur op één scherm.",
				"Kopieer, bovenaan het uur, zet de les op andere uren. Per dag staan de lesuren onder elkaar. Je vinkt aan waar de les naartoe moet. Je ziet de vakken van de klas. Geeft je er twee, dan kies je welk vak. Andere klassen vinkt enkel de parallelklassen van dit vak aan.",
				"Op het tabblad Inhoud koppel je leerplandoelen en een lesfiche. Bewaar. De doelen komen afgevinkt op de pagina Leerplandoelen.",
				"Op het tabblad Opmerking schrijf je één korte regel bij een leerling. Die zien ook de ouders.",
				"Collega's voor een vergadering zoek je op naam.",
				"Met de zoekbalk bekijk je de agenda van een andere klas, leerling of collega."
			],
			watch: "De korte regel bij een leerling zien ook de ouders. Het is geen zorgfiche. Die schrijf je onder Zorg."
		},
		{
			id: "aanwezig",
			group: "In de klas",
			title: "Aanwezigheden",
			href: "/afwezigheden",
			where: "Afwezigheden",
			lead: "Iedereen begint op aanwezig. Jij wijzigt alleen wie afwijkt.",
			steps: [
				"Open het lesuur in de agenda en tik Aanwezig. Of open Afwezigheden en kies het uur van nu.",
				"Tik de naam: groen is aanwezig, oranje is te laat, rood is afwezig.",
				"Bevestig de lijst.",
				"Het secretariaat ziet daarna wie afwezig is."
			],
			watch: "Een briefje wettigen doet het secretariaat, niet de vakleerkracht."
		},
		{
			id: "vak",
			group: "In de klas",
			title: "Materiaal en taken in je vak",
			href: "/vakken",
			where: "Vakken",
			lead: "Bestanden en links zet je één keer klaar voor de klassen van hetzelfde jaar.",
			steps: [
				"Open het vak. Op een tablet staan de onderdelen in een rij bovenaan. Schuif ze opzij als je er meer ziet dan op het scherm past. Op een breed scherm staan ze links.",
				"Bij Documenten upload je een bestand. Het is meteen zichtbaar voor de leerlingen.",
				"Zet Zichtbaar uit om het te verbergen. Jij ziet het nog, grijs, met de tekst dat leerlingen het niet zien.",
				"Van en Tot zetten een periode op dat ene bestand. Laat ze leeg als er geen datum nodig is. Buiten die periode zien leerlingen het niet, ook niet via een oude link.",
				"Verwijderen vraagt eerst om Zeker, weg. Daarna is het bestand weg.",
				"Een map kan een eigen startdatum hebben. Die geldt voor de hele map, bovenop het vinkje van elk bestand.",
				"Bij Links zet je sites voor de les. Taken dien je leerlingen in bij Uploadzone. Jij geeft feedback en een cijfer terug.",
				"Een oefening kan automatisch verbeterd worden. Een open vraag kijk je zelf na.",
				"Een ander leerjaar is een apart vak. Daar upload je opnieuw."
			]
		},
		{
			id: "klassen",
			group: "In de klas",
			title: "Klassen en collega's",
			href: "/mijn-vakken",
			where: "Meer, dan Klassen en collega's",
			lead: "Hier koppel je een klas of een collega aan je vak.",
			steps: [
				"Open Klassen en collega's.",
				"Hang een klas aan je vak, of voeg de collega toe die het vak ook geeft.",
				"Daarna zien zij hetzelfde materiaal van dat jaar."
			]
		},
		{
			id: "doelen",
			group: "In de klas",
			title: "Leerplandoelen en lesfiches",
			href: "/leerplandoelen",
			where: "Meer, dan Leerplandoelen. Op een computer ook onder Vakken of Menu.",
			lead: "Per vak zie je elk doel. Een groen vinkje betekent dat het doel al aan een les in de agenda hangt.",
			steps: [
				"Open Leerplandoelen en kies je vak. Bovenaan staat hoeveel doelen al afgevinkt zijn.",
				"Nog open toont alleen wat je nog moet inplannen. Afgevinkt toont de rest.",
				"Meerdere leerplannen? Kies er één. Klopt gokt niet.",
				"In de agenda open je het lesuur. Bij Lesinhoud kies je de doelen en tik je Lesinhoud bewaren.",
				"Een toets of taak met hetzelfde doel krijgt het label Ingepland en geëvalueerd.",
				"Op het tabblad Lesfiches maak je een fiche: titel, verloop, doelen. Bewaar ze.",
				"In de agenda tik je Lesfiche en koppel je die fiche aan het uur. De doelen komen dan ook afgevinkt.",
				"Kopieer deze les zet die voorbereiding op andere uren. Kies het vak als je er twee aan dezelfde klas geeft."
			],
			watch: "Een vinkje telt lessen in de agenda. Het is geen officiële sync met LLinkid."
		},
		{
			id: "punten",
			group: "In de klas",
			title: "Punten ingeven",
			href: "/punten",
			where: "Punten",
			lead: "Je geeft één toets tegelijk in. Bovenaan staat hoe dit vak op het rapport telt.",
			steps: [
				"Kies bovenaan de klas en het vak. Maak eerst een periode als die er nog niet is.",
				"Het balkje zegt of dit vak permanente evaluatie is, of een verdeling dagelijks werk en examen. Een eigen klasregel staat erbij.",
				"Nieuwe evaluatie: titel, soort, maximum en gewicht. Toets, synthese, taak en praktijk zijn dagelijks werk. Examen staat apart.",
				"Gewicht 2 telt dubbel zo zwaar als gewicht 1, binnen die groep. Het is geen 2% van het rapport.",
				"Typ een cijfer, of V, G, ONV, WA, OA, VRIJ of NA.",
				"Je mag een kolom uit Excel plakken. Heel het rooster toont alle toetsen naast elkaar.",
				"Een korte opmerking bij dat cijfer zien ouders meteen.",
				"Laat Zichtbaar vanaf leeg als het cijfer meteen getoond mag worden. Vul een datum in als je het nog wilt verbergen."
			],
			watch: "Tijdens de examens kan een beheerder alle punten verbergen voor leerlingen en ouders. Jij ziet ze nog. Na de deliberatie kan het puntenboek bevriezen. Dan wijzig je niets meer."
		},
		{
			id: "rapport",
			group: "In de klas",
			title: "Feedback op het rapport",
			href: "/rapporten",
			where: "Rapporten",
			lead: "Eerst kies je de klas. Daarna schrijf je een zin bij je vak.",
			steps: [
				"Kies periode en klas. Een cijfer onder de norm is rood.",
				"Tik een naam. Bij je eigen vak schrijf je de feedback.",
				"Een zin die je vaak gebruikt, bewaar je als standaardzin. Bij de volgende leerling kies je ze en pas je ze aan.",
				"Ben je titularis, dan schrijf je onderaan ook de algemene feedback. Andere leerkrachten zien die niet.",
				"Leerlingen zien het rapport pas nadat de school de periode publiceert."
			],
			watch: "Onder deliberatie zet de titularis het attest, een clausulering, een waarschuwing of een vakantietaak. Het voorstel op het scherm volgt de tekorten. Jij bevestigt het."
		},
		{
			id: "zorg",
			group: "In de klas",
			title: "Zorgfiche",
			href: "/zorg",
			where: "Zorg",
			lead: "Eén fiche per leerling. Jij kiest wie de notitie mag lezen.",
			steps: [
				"Open de klas en daarna de leerling. Bovenaan staan foto, klas en titularis.",
				"Gezondheid toont medische notities. Ondersteuning toont afspraken, zoals extra tijd.",
				"Klassenraad en oudercontact staan in een eigen blok.",
				"Bij een nieuwe notitie kies je: leerling en ouders, enkel leerkrachten, of intern voor zorgteam en directie."
			],
			watch: "Intern zien andere leerkrachten niet. Enkel leerkrachten zien ouders en de leerling niet."
		},
		{
			id: "oudercontact",
			group: "In de klas",
			title: "Oudercontact",
			href: "/oudercontact",
			where: "Oudercontact",
			lead: "Ouders boeken zelf. Jij ziet daarna de kalender.",
			steps: [
				"De administratie zet de avond klaar en plant pauzes.",
				"Jij ziet uur, ouder en leerling.",
				"Ongeveer 24 uur op voorhand staat de afspraak in het belletje."
			],
			watch: "Zelf een half uur dichtdoen kan niet. Je vraagt de pauze aan bij de administratie. De administratie wist alleen een voorbije avond, mailt ouders als de avond opengaat, en kan de dag voordien herinneren wie nog niet boekte. Per leerkracht en per klas zie je wie komt."
		},
		{
			id: "reservaties",
			group: "In de klas",
			title: "Een lokaal of een probleem melden",
			href: "/reservaties",
			where: "Reservaties",
			lead: "Eerst kies je voor wie het is. Daarna reserveer je iets, of je meldt een defect.",
			steps: [
				"Open Reservaties.",
				"Kies voor wie het is: ICT, de werkman of het secretariaat.",
				"Kies of je iets wilt reserveren, of een probleem wilt melden.",
				"Een lokaal dat al bezet is op dat uur kan je niet nog eens nemen."
			]
		},
		{
			id: "rekentoestel",
			group: "In de klas",
			title: "Rekentoestel in de les",
			href: "/rekentoestel",
			where: "Meer, dan Rekentoestel",
			lead: "Hetzelfde toestel als de leerlingen, met jouw eigen werkruimte.",
			steps: [
				"Open Rekentoestel.",
				"Berekeningen gebeuren in de browser. Alleen jouw werkruimte wordt bewaard.",
				"Een leerling ziet jouw grafieken niet."
			],
			watch: "Matrices, stelsels, kansrekenen en kansverdelingen zitten er nog niet in. Er zijn geen knoppen voor."
		},
		{
			id: "toets",
			group: "In de klas",
			title: "Een toets starten en stoppen",
			href: "/rekentoestel",
			where: "Rekentoestel, knop Toets starten",
			lead: "Deelnemers zien alleen het rekentoestel. De rest van Klopt is voor hen dicht.",
			steps: [
				"Laat de leerlingen eerst aanmelden, vóór je de iPads afschermt.",
				"Tik Toets starten. Kies titel, klas, duur, en wetenschappelijk of grafisch.",
				"Vink de controlelijst aan en controleer de namen.",
				"Na het starten geef je de link of de korte code. De code vindt alleen de toets. Ze vervangt de aanmelding niet.",
				"Op het scherm zie je: nog niet aangesloten, aangesloten, verbinding onzeker, of afgerond.",
				"Stoppen doe je met de knop om te beëindigen, en je bevestigt. Een leerling kan de toets niet zelf stoppen."
			],
			watch: "Aangesloten betekent dat Klopt de leerling recent zag, niet dat Jamf aan staat. De geplande tijd heft de blokkade niet op. Alleen beëindigen doet dat. Jamf Teacher zet je daarna apart af."
		},
		{
			id: "profiel",
			group: "Elke dag",
			title: "Eigen profiel",
			href: "/profiel",
			where: "De ronde bol rechtsboven",
			lead: "Je vakken, je telefoon en je wachtwoord.",
			steps: [
				"Telefoon en foto pas je zelf aan.",
				"Je wachtwoord wijzig je onder Aanmelden. Andere sessies worden dan afgemeld.",
				"Bij Belletje kies je wat er bovenaan verschijnt. Er gaat geen extra mail uit.",
				"Onder Meldingscentrum kies je een mail bij een taak, toets, leerlingnotitie of punt. Eigen niet-storen-uren zetten de mail uit tot het uur voorbij is."
			]
		},
		{
			id: "leerplan",
			group: "Alleen beheer",
			title: "Een vak één keer aan een leerplan koppelen",
			href: "/admin/doelen",
			where: "Administratie, dan Leerplankoppelingen",
			lead: "Dit doe je per vak, graad en richting. Daarna hergebruikt Klopt die koppeling bij de passende klassen.",
			steps: [
				"Open Leerplankoppelingen.",
				"Kies het schoolvak, en daarna graad, stroom of finaliteit, en studierichting waar dat nodig is.",
				"Plak de officiële bronlink van LLinkid. Titel, code, versie en geldigheid blijven leeg als je ze niet kent. Verzin ze niet.",
				"Bevestig de koppeling. Klopt onthoudt wie dat deed en wanneer.",
				"Importeer de doelen alleen na het voorbeeld. Annuleren wijzigt niets.",
				"Nieuwe en gewijzigde doelen blijven op controle nodig tot iemand ze nakeekt."
			],
			watch: "Een opgeslagen bronlink is geen automatische synchronisatie. Klopt haalt de doelen niet zelf van LLinkid. De startset is niet officieel gecontroleerd."
		},
		{
			id: "beheer",
			group: "Alleen beheer",
			title: "Mensen, groepen en rechten",
			href: "/admin/leerlingen",
			where: "Meer, dan Administratie",
			lead: "Nieuwe mensen komen uit een bestand, of je voegt ze één voor één toe.",
			steps: [
				"Voeg iemand eerst toe met het echte e-mailadres. Die kiest zelf een wachtwoord, of meldt aan met Outlook of Smartschool als die knop aan staat.",
				"Wie nog niet in Klopt staat en via Outlook of Smartschool aanmeldt, vult een aanvraag in. Een beheerder keurt die goed. Daarna komt er een welkomstmail.",
				"Vertrok de mail niet, dan staat de code bij Wachtwoorden. Geef hem alleen aan die persoon.",
				"Onder Leerlingen, Leerkrachten of Mailgroepen kies je Bestand inlezen. Excel sla je eerst op als CSV.",
				"Leerlingen: voornaam, achternaam, klas, leerlingnummer. Leerkrachten: voornaam, achternaam, email, untiscode, vak, klas. Rooster: klas, leerkracht, vak, lokaal, dag, lesuur.",
				"Groepen voor klas, vak, jaar en graad ontstaan vanzelf.",
				"Onder Rechten geef je beheerder, secretariaat of directie. Dat kan pas nadat die persoon één keer is aangemeld.",
				"Een wachtwoord wissen doe je onder Beveiliging en 2FA."
			]
		},
		{
			id: "schooljaar",
			group: "Alleen beheer",
			title: "Volgend schooljaar",
			href: "/admin/schooljaar",
			where: "Administratie, dan Schooljaar",
			lead: "Je zet het volgende jaar klaar zonder het lopende jaar te sluiten.",
			steps: [
				"Leerlingen en ouders blijven het lopende jaar zien tot je het nieuwe jaar start.",
				"Tik Klassen en leerlingen overnemen, of lees een klaslijst in. Iedereen op die lijst komt in de klas uit het bestand. Wie er niet op staat, of op Geen volgende klas staat, blijft nog 3 weken en hoort daarna niet meer bij de actieve school. Die leerling wordt niet gewist.",
				"Leerkrachten blijven. Vak, titularis en documenten gaan mee met de klas. Taken, toetsen en punten van dit jaar blijven in het archief.",
				"Pas als je het nieuwe jaar start, wordt het oude een archief. Daarna laad je het Untis-rooster."
			]
		},
		{
			id: "meekijken",
			group: "Alleen beheer",
			title: "De site bekijken als iemand anders",
			href: "/profiel",
			where: "Profiel, blok Bekijk de site als",
			lead: "Zo controleer je wat een leerling, leerkracht of ouder ziet, zonder hun wachtwoord.",
			steps: [
				"Open je profiel en ga naar Bekijk de site als.",
				"Kies de persoon en tik Als leerling, Als leerkracht of Als ouder.",
				"Een oranje balk blijft staan. Agenda, punten en rapport volgen die persoon.",
				"Het postvak blijft van jou.",
				"Stoppen doe je met de knop in de oranje balk."
			]
		},
		{
			id: "hulp",
			group: "Hulp",
			title: "Lukt het niet?",
			href: "/profiel",
			where: "Eerst dit, daarna een beheerder",
			lead: "De meeste blokkades hebben een vaste oorzaak.",
			steps: [
				"Wachtwoord vergeten: op het aanmeldscherm tik je Wachtwoord vergeten. De code komt in je schoolmail.",
				"Na het wachtwoord blijft de site vragen om een code: dat is de authenticator. Zonder die 6 cijfers kom je er niet in.",
				"De authenticator-app is weg: een andere beheerder zet tweestapsverificatie uit onder Beveiliging en 2FA. Jij stelt ze daarna opnieuw in.",
				"Een leerling zit vast op het rekentoestel: de toets loopt nog. Beëindig ze op Rekentoestel. De geplande eindtijd doet dat niet vanzelf.",
				"Een ouder ziet geen punten: de periode is nog niet vrijgegeven, of de examens verbergen de cijfers.",
				"Een klas heeft geen leerplandoelen: er is nog geen bevestigde koppeling voor die graad of richting. Klopt neemt dan niet stilletjes een ander leerplan.",
				"Iets anders: kijk onder Auditlog wat er wijzigde. Gok geen wachtwoord en deel het niet."
			]
		}
	]
};
function chapterAnchor(audience, id) {
	return `${audience}-${id}`;
}
function guideAudience(flags) {
	if (flags.staff) return "leerkracht";
	if (flags.contact) return "ouder";
	return "leerling";
}
function visibleChapters(audience, admin) {
	return guide[audience].filter((chapter) => admin || chapter.group !== "Alleen beheer");
}
var getNotices = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f0dc8253293858b6556fe7369a41cadcb9a5e65809f2826534c47d45c69d7765"));
var getViewState = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("9a5ae737cc0421633d9460bbe3fdfde433c8a61ae295b6bf0ae8849728c9b5e3"));
var setView = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (input.kind !== "student" && input.kind !== "teacher" && input.kind !== "parent") throw new Error("Kies een leerling, een leerkracht of een ouder.");
	if (typeof input.id !== "string" || input.id.length < 4 || input.id.length > 90) throw new Error("Die persoon bestaat niet.");
	return {
		kind: input.kind,
		id: input.id
	};
}).handler(createSsrRpc("2d05c927533d6b94befd60a98d3428d2594a08803c7533411f53f7e011e375d9"));
var clearView = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("ecce7ee186bc98d55481931390c934a489117e156951a453e291feacf6518edc"));
var key = "klopt-kind";
/** Which child a parent last chose. Empty on the server and in a fresh tab. */
function rememberedChild() {
	try {
		return sessionStorage.getItem(key) ?? "";
	} catch {
		return "";
	}
}
function rememberChild(id) {
	try {
		if (id) sessionStorage.setItem(key, id);
		else sessionStorage.removeItem(key);
	} catch {}
}
function resolveSignInGateState(input) {
	if (input.isPending) return "pending";
	return input.hasUser ? "signed_in" : "signed_out";
}
var subscribeToNothing = () => () => {};
var noGateSessionOnServer = () => false;
function SignInGate({ children, fallback }) {
	const { user, isPending } = useCurrentUserState();
	const state = resolveSignInGateState({
		isPending,
		hasUser: user !== null
	});
	if (state === "pending") return null;
	if (state === "signed_in") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: fallback ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInButtons, {}) });
}
function SignInButtons() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex w-full max-w-sm flex-col gap-2",
		children: GROK_PROVIDERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => signIn(p.providerId, { callbackURL: "/" }),
			className: "w-full cursor-pointer rounded-md border border-neutral-300 px-4 py-2 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900",
			children: ["Continue with ", p.label]
		}, p.providerId))
	});
}
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of) and the session is not
* gate-materialized — behind the gate the next request signs the viewer
* straight back in, so a sign-out control there is a broken loop.
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const gateSession = (0, import_react.useSyncExternalStore)(subscribeToNothing, hasGateSessionMarker, noGateSessionOnServer);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			!gateSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
var gatePass = null;
function mayPass(state, mailNeeded) {
	if (mailNeeded) return false;
	if (state.microsoft) return true;
	if ((state.staff || state.owner) && state.enrolled && !state.verified) return false;
	if (state.owner && state.rescue) return false;
	if (!state.staff && !state.owner) return !(hasGateSessionMarker() && !hasSchoolLogin());
	return true;
}
function MailCode({ email, mailed, onDone }) {
	const [code, setCode] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sending, setSending] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(mailed);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/logo-ihh.png",
				alt: "Instituut Heilig Hart. Klopt voor jou.",
				className: "h-24 w-auto"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-ihh-blue",
				children: "Eerste keer"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: Mail,
				children: "Bevestig je schoolmail"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: sent ? `We stuurden een code naar ${email}. Kopieer de 6 cijfers hier. Daarna kom je binnen met je wachtwoord.` : `De mail naar ${email} is nog niet vertrokken. Het secretariaat ziet de code en geeft die alleen aan jou.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					setError(null);
					confirmMailCode({ data: code }).then(onDone).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Code uit de mail",
						inputMode: "numeric",
						autoComplete: "one-time-code",
						value: code,
						onChange: (event) => setCode(event.target.value),
						required: true
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						disabled: sending,
						children: busy ? "Bezig met controleren…" : "Code bevestigen"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: busy || sending,
				className: "text-left text-sm font-medium text-ihh-blue disabled:opacity-50",
				onClick: () => {
					setSending(true);
					setError(null);
					resendMailCode().then((next) => setSent(next.mailed)).catch((caught) => setError(errorText(caught))).finally(() => setSending(false));
				},
				children: "Stuur de code opnieuw"
			})
		]
	});
}
function OwnerPassword() {
	const [password, setPassword] = (0, import_react.useState)("");
	const [again, setAgain] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/logo-ihh.png",
				alt: "Instituut Heilig Hart. Klopt voor jou.",
				className: "h-24 w-auto"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-ihh-blue",
				children: "Beheerder"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: KeyRound,
				children: "Kies je eigen wachtwoord"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Je bent binnen als beheerder. Kies nu een wachtwoord dat alleen jij kent. Minstens 10 tekens, met een letter en een cijfer."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					if (password !== again) {
						setError("De twee wachtwoorden verschillen.");
						return;
					}
					setBusy(true);
					setError(null);
					replaceOwnerPassword({ data: password }).then(() => window.location.assign("/profiel")).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Nieuw wachtwoord",
						type: "password",
						autoComplete: "new-password",
						value: password,
						onChange: (event) => setPassword(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Herhaal het wachtwoord",
						type: "password",
						autoComplete: "new-password",
						value: again,
						onChange: (event) => setAgain(event.target.value),
						required: true
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: "Wachtwoord bewaren"
					})
				]
			})
		]
	});
}
function SchoolSignIn() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/logo-ihh.png",
				alt: "Instituut Heilig Hart. Klopt voor jou.",
				className: "h-24 w-auto"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-ihh-blue",
				children: "Eerst aanmelden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: LogIn,
				children: "Aanmelden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld aan met Microsoft 365 als de school dat aanzet, of met je Klopt-wachtwoord. Wie het wachtwoord gebruikt, vult daarna de authenticator in."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, {
				callbackURL: "/",
				initialEmail: "angiocappelle@gmail.com"
			})
		]
	});
}
function backToLogin() {
	clearSchoolLogin();
	signOut("/login").catch(() => {
		window.location.href = "/login";
	});
}
function MfaGate({ chrome, children }) {
	const signedIn = useCurrentUserState();
	const [state, setState] = (0, import_react.useState)(null);
	const [mail, setMail] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [freshQr, setFreshQr] = (0, import_react.useState)(false);
	function reload() {
		setError(null);
		getMfaStatus().then(setState).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		if (!signedIn.user) return;
		let live = true;
		getMailConfirm().then((next) => {
			if (live) setMail(next);
		}).catch((caught) => {
			if (live) setError(errorText(caught));
		});
		return () => {
			live = false;
		};
	}, [signedIn.user?.id]);
	(0, import_react.useEffect)(() => {
		if (!signedIn.user || !mail || mail.needed) return;
		reload();
	}, [signedIn.user?.id, mail?.needed]);
	(0, import_react.useEffect)(() => {
		if (!signedIn.user || !mail || !state) return;
		const pass = mayPass(state, mail.needed);
		gatePass = {
			userId: signedIn.user.id,
			pass
		};
		if (!state.microsoft) state.enrolled;
	}, [
		signedIn.user?.id,
		mail,
		state
	]);
	if (!signedIn.user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [chrome, children] });
	const cachedPass = gatePass?.userId === signedIn.user.id && gatePass.pass;
	if (!mail && !error || mail && !mail.needed && !state && !error) return cachedPass ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [chrome, children] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [chrome, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto h-16 max-w-3xl animate-pulse bg-chip" })] });
	if (!mail) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-3 px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: Mail,
				children: "Schoolmail"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				onClick: () => window.location.reload(),
				children: "Opnieuw proberen"
			})
		]
	});
	if (mail.needed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCode, {
		email: mail.email,
		mailed: mail.mailed,
		onDone: () => getMailConfirm().then(setMail).catch((caught) => setError(errorText(caught)))
	});
	if (!state) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-3 px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: ShieldCheck,
				children: "Tweestapsverificatie"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				onClick: reload,
				children: "Opnieuw proberen"
			})
		]
	});
	if (state.microsoft) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [chrome, children] });
	const mustCode = (state.staff || state.owner) && state.enrolled && !state.verified;
	if (mustCode && !freshQr) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/logo-ihh.png",
				alt: "Instituut Heilig Hart. Klopt voor jou.",
				className: "h-24 w-auto"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-ihh-blue",
				children: "Dit toestel"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: ShieldCheck,
				children: "Code nog eens invullen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "De authenticator staat al aan, maar dit toestel is nog niet bevestigd. Zonder die 6 cijfers blijven beheer en leerkrachtenpagina's dicht."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Verify, {
				onDone: reload,
				onError: setError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-left text-sm font-medium text-ihh-blue",
				onClick: () => setFreshQr(true),
				children: "Geen toegang meer tot die app? Nieuwe QR-code"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-left text-sm font-medium text-ihh-blue",
				onClick: backToLogin,
				children: "Terug naar het aanmeldscherm"
			})
		]
	});
	if (mustCode || freshQr) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/logo-ihh.png",
				alt: "Instituut Heilig Hart. Klopt voor jou.",
				className: "h-24 w-auto"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-ihh-blue",
				children: "Opnieuw koppelen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: QrCode,
				children: "Nieuwe QR-code"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "De oude code op je telefoon werkt daarna niet meer. Scan de nieuwe en vul de 6 cijfers in."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Enroll, {
				initial: null,
				onDone: () => {
					setFreshQr(false);
					reload();
				},
				onError: setError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-left text-sm font-medium text-ihh-blue",
				onClick: () => setFreshQr(false),
				children: "Terug naar de code"
			})
		]
	});
	if (state.owner && state.rescue) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerPassword, {});
	if (!state.staff && !state.owner && hasGateSessionMarker() && !hasSchoolLogin()) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolSignIn, {});
	const setupDue = state.staff && !state.microsoft && !state.enrolled;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		state.emailDue || setupDue ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-b border-ihh-orange/30 bg-ihh-orange-soft px-3 py-3 text-sm text-ihh-orange-ink",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold",
					children: "Nog één stap voor je leerkrachtenwerk"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1",
					children: [
						state.emailDue ? "Bevestig je schoolmail. " : "",
						setupDue ? "Stel daarna de authenticator in. " : "",
						"Je blijft aangemeld. De startpagina blijft open. Punten, zorg, rapporten en beheer wachten tot dit klaar is."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/profiel",
					hash: "tweestaps",
					className: "mt-2 inline-flex h-10 items-center font-semibold text-ihh-blue",
					children: "Naar je profiel"
				})
			]
		}) : null,
		chrome,
		children
	] });
}
function SetupForm({ setup, code, onCode, onSubmit }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			onSubmit();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-center gap-2 rounded-2xl bg-page p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: setup.qr,
					alt: "QR-code om Klopt toe te voegen in je authenticator",
					width: 220,
					height: 220,
					className: "rounded-xl bg-white p-2"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center text-sm text-muted",
					children: "Scan met Google Authenticator, Microsoft Authenticator of 1Password. De sleutel hoef je niet over te tikken."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
						className: "cursor-pointer font-medium text-ihh-blue",
						children: "Lukt scannen niet? Toon de sleutel"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 break-all rounded-xl bg-page px-3 py-2 font-mono text-sm tracking-widest",
						children: setup.secret
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-muted",
						children: [
							"Account: ",
							setup.email || "Klopt",
							" · Uitgever: Klopt"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Code uit de app",
				value: code,
				onChange: (event) => onCode(event.target.value),
				inputMode: "numeric",
				autoComplete: "one-time-code",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				children: "Bevestigen"
			})
		]
	});
}
function RecoverySheet({ codes, onDone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Schrijf deze 8 codes op papier. Elk werkt één keer als je telefoon weg is. Ze worden niet opnieuw getoond."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid grid-cols-2 gap-2 rounded-2xl bg-page p-3 font-mono text-sm",
				children: codes.map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: code }, code))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				onClick: onDone,
				children: "Ik heb ze genoteerd"
			})
		]
	});
}
function MfaReminder() {
	const [show, setShow] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		getMfaStatus().then((next) => setShow((next.staff || next.owner) && !next.enrolled)).catch(() => setShow(false));
	}, []);
	if (!show) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "rounded-xl bg-ihh-blue-soft px-3 py-2 text-sm",
		children: ["Tweestapsverificatie staat uit. In je profiel, onder Aanmelden, kies je Authenticator instellen. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/profiel",
			hash: "tweestaps",
			className: "font-semibold text-ihh-blue",
			children: "Naar die stap"
		})]
	});
}
function SchoolMailCard() {
	const [state, setState] = (0, import_react.useState)(null);
	const [code, setCode] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		getMfaStatus().then(setState).catch((caught) => setError(errorText(caught)));
	}, []);
	if (!state?.emailDue) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "schoolmail",
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Schoolmail bevestigen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Leerkrachten en het secretariaat doen dit één keer. Een Microsoft 365-aanmelding telt als bevestigd adres. Leerlingen en ouders hebben deze extra stap niet."
			}),
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-ok",
				children: note
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-col gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					loading: busy,
					onClick: () => {
						setBusy(true);
						setError(null);
						resendMailCode().then((next) => setNote(next.mailed ? `De code is onderweg naar ${state.email}.` : "De mail is niet vertrokken. Het secretariaat ziet de code en geeft die alleen aan jou.")).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
					},
					children: "Stuur een code"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "flex flex-col gap-3",
					onSubmit: (event) => {
						event.preventDefault();
						setBusy(true);
						setError(null);
						confirmMailCode({ data: code }).then(() => window.location.assign("/profiel")).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Code uit de mail",
						inputMode: "numeric",
						autoComplete: "one-time-code",
						value: code,
						onChange: (event) => setCode(event.target.value)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: "Code bevestigen"
					})]
				})]
			})
		]
	});
}
function MfaSetup() {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [setup, setSetup] = (0, import_react.useState)(null);
	const [code, setCode] = (0, import_react.useState)("");
	const [codes, setCodes] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [state, setState] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getMfaStatus().then((next) => {
			setState(next);
			if (!next.microsoft) next.enrolled;
			if (open && !next.enrolled && !next.microsoft) beginMfa().then(setSetup).catch((caught) => setError(errorText(caught)));
		}).catch((caught) => setError(errorText(caught)));
	}, [open]);
	if (!state) {
		if (!error) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Tweestapsverificatie"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-danger",
				children: error
			})]
		});
	}
	if (!state.staff && !state.owner) return null;
	if (!open) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "tweestaps",
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Tweestapsverificatie"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `rounded-full px-2 py-0.5 text-xs font-semibold ${state.enrolled ? "bg-ok-soft text-ok" : "bg-ihh-orange-soft text-ihh-orange-ink"}`,
					children: state.enrolled ? "Actief" : "Nog niet actief"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "mt-2 list-decimal pl-5 text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Kies Authenticator instellen en maak een QR-code." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Scan die met Google Authenticator, Microsoft Authenticator of 1Password." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Vul de 6 cijfers in en schrijf de 8 herstelcodes op papier." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Een nieuwe telefoon koppelen kan alleen met de huidige 6 cijfers of een herstelcode. Zonder die code blijft de oude authenticator aan. Is de telefoon weg, dan zet een andere beheerder ze uit onder Beveiliging."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm",
				children: state.enrolled ? state.verified ? "Dit toestel is bevestigd." : "Dit toestel moet nog een code invullen." : "De startpagina blijft open. Punten, zorg, rapporten en beheer blijven dicht tot de authenticator aan staat."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				className: "mt-3",
				onClick: () => setOpen(true),
				children: state.enrolled ? "Authenticator beheren" : "Authenticator instellen"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Authenticator"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "De code blijft 4 uur geldig op dit toestel. Een nieuwe QR-code vervangt de oude pas nadat je de nieuwe 6 cijfers bevestigt. Daarvoor heb je de huidige code of een herstelcode nodig."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			codes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecoverySheet, {
					codes,
					onDone: () => window.location.reload()
				})
			}) : setup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SetupForm, {
					setup,
					code,
					onCode: setCode,
					onSubmit: () => confirmMfa({ data: code }).then((result) => setCodes(result.codes)).catch((caught) => setError(errorText(caught)))
				})
			}) : !state.enrolled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				className: "mt-3",
				variant: "outline",
				onClick: () => beginMfa().then(setSetup).catch((caught) => setError(errorText(caught))),
				children: "QR-code maken"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex flex-col gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					replaceMfa({ data: code }).then((next) => {
						setSetup(next);
						setCode("");
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Huidige code of herstelcode",
						value: code,
						onChange: (event) => setCode(event.target.value),
						autoComplete: "one-time-code"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Nieuwe QR-code"
					}),
					state.mode === "required" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Uitzetten kan niet. Zonder telefoon en zonder herstelcode doet een andere beheerder dat onder Beveiliging."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => disableMfa({ data: code }).then(() => window.location.reload()).catch((caught) => setError(errorText(caught))),
						children: "Uitzetten"
					})
				]
			})
		]
	});
}
function Enroll({ initial, onDone, onError }) {
	const [setup, setSetup] = (0, import_react.useState)(initial);
	const [code, setCode] = (0, import_react.useState)("");
	const [codes, setCodes] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (initial) return;
		let live = true;
		beginMfa().then((next) => {
			if (live) setSetup(next);
		}).catch((caught) => {
			if (live) onError(errorText(caught));
		});
		return () => {
			live = false;
		};
	}, [initial]);
	if (codes) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecoverySheet, {
		codes,
		onDone
	});
	if (!setup) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "QR-code maken…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SetupForm, {
		setup,
		code,
		onCode: setCode,
		onSubmit: () => confirmMfa({ data: code }).then((result) => setCodes(result.codes)).catch((caught) => onError(errorText(caught)))
	});
}
function Verify({ onDone, onError }) {
	const [code, setCode] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-2",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			verifyMfa({ data: code }).then(onDone).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			label: "Code uit de app, of een herstelcode",
			value: code,
			onChange: (event) => setCode(event.target.value),
			autoComplete: "one-time-code",
			required: true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "submit",
			loading: busy,
			children: busy ? "Bezig met controleren…" : "Verder"
		})]
	});
}
createServerFn({ method: "GET" }).handler(createSsrRpc("b42765f851466280c893505f242e9c8667e2e7a6d9013bd1653141bfba1198f9"));
var getMicrosoftSettings = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("3b2c8826adae0103a98b0ad4e4d152d7f83820e8483fee8683df196653bf7672"));
var getMicrosoftPlaces = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("84116f8de60dc66ca7c2a8f7cb59acaec52d580cad40e0957f7526e4301bb497"));
var saveMicrosoftSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	tenant: typeof input.tenant === "string" ? input.tenant.trim().slice(0, 80) : "",
	clientId: typeof input.clientId === "string" ? input.clientId.trim().slice(0, 80) : "",
	secret: typeof input.secret === "string" ? input.secret.trim().slice(0, 200) : "",
	enabled: Boolean(input.enabled),
	sharepoint: typeof input.sharepoint === "string" ? input.sharepoint.trim().slice(0, 400) : "",
	teams: typeof input.teams === "string" ? input.teams.trim().slice(0, 400) : ""
})).handler(createSsrRpc("93af03189029a3ae8ef97ce0339330df46f24be89ee2eae5ddad35ada968112d"));
function useMicrosoftPlaces() {
	const [places, setPlaces] = (0, import_react.useState)({
		sharepoint: "",
		teams: ""
	});
	(0, import_react.useEffect)(() => {
		getMicrosoftPlaces().then(setPlaces).catch(() => setPlaces({
			sharepoint: "",
			teams: ""
		}));
	}, []);
	return places;
}
function MicrosoftPlacesCard() {
	const places = useMicrosoftPlaces();
	if (!places.sharepoint && !places.teams) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-base font-semibold",
				children: "Microsoft 365"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Op een schooltoestel dat al bij Microsoft is aangemeld, opent dit zonder nieuw wachtwoord."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [places.sharepoint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceLink, {
					href: places.sharepoint,
					label: "SharePoint"
				}) : null, places.teams ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceLink, {
					href: places.teams,
					label: "Teams"
				}) : null]
			})
		]
	});
}
function PlaceLink({ href, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href,
		target: "_blank",
		rel: "noreferrer",
		className: "inline-flex h-11 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
		children: label
	});
}
var navIcon = {
	start: House,
	vakken: BookOpen,
	links: Link2,
	afwezigheden: ClipboardCheck,
	berichten: Mail,
	planner: CalendarDays,
	oudercontact: Users,
	punten: GraduationCap,
	rapporten: FileText,
	reservaties: Monitor,
	zorg: HeartHandshake,
	"mijn-vakken": Users,
	leerplandoelen: Target,
	handleiding: CircleHelp,
	archief: Archive,
	profiel: UserRound,
	rekentoestel: Calculator,
	admin: Settings
};
function NavGlyph({ id, className = "size-4" }) {
	const Icon = navIcon[id];
	if (!Icon) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
		className: `${className} shrink-0`,
		"aria-hidden": true
	});
}
var navButton = "inline-flex h-10 shrink-0 items-center gap-1 rounded-xl px-2.5 text-sm font-medium text-ink hover:bg-chip focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihh-blue";
var menuContent = "z-50 min-w-56 rounded-2xl border border-line bg-surface p-1 text-ink shadow-card";
var menuItem = "flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm outline-none data-[highlighted]:bg-ihh-blue-soft";
var ShellContext = (0, import_react.createContext)(false);
var sharedBoard;
var boardListeners = /* @__PURE__ */ new Set();
function rememberBoard(data) {
	if (!data || data === sharedBoard) return;
	sharedBoard = data;
	boardListeners.forEach((listen) => listen());
}
function useSharedBoard(own) {
	const [board, setBoard] = (0, import_react.useState)(own ?? sharedBoard);
	(0, import_react.useEffect)(() => {
		rememberBoard(own);
		const listen = () => setBoard(sharedBoard);
		boardListeners.add(listen);
		setBoard(own ?? sharedBoard);
		return () => {
			boardListeners.delete(listen);
		};
	}, [own]);
	return own ?? board;
}
function barePath(path) {
	const here = path.replace(/\/$/, "") || "/";
	return here === "/login" || here === "/aanvraag" || here.startsWith("/toets/");
}
function searchHits(data, query, path, staff, audience, admin) {
	const needle = query.trim().toLowerCase();
	const pages = [
		{
			id: "start",
			title: "Start",
			detail: "Na het aanmelden",
			href: "/"
		},
		{
			id: "berichten",
			title: "Berichten",
			detail: "Postvak",
			href: "/berichten"
		},
		{
			id: "planner",
			title: "Agenda",
			detail: "Lessen, taken en toetsen",
			href: "/planner"
		},
		{
			id: "oudercontact",
			title: "Oudercontact",
			detail: "Zelf een uur kiezen",
			href: "/oudercontact"
		},
		{
			id: "punten",
			title: "Punten",
			detail: "Resultaten",
			href: "/punten"
		},
		{
			id: "rapporten",
			title: "Rapporten",
			detail: "Commentaar en afdrukken",
			href: "/rapporten"
		},
		...staff ? [{
			id: "reservaties",
			title: "Reservaties",
			detail: "Lokalen, karren en ICT",
			href: "/reservaties"
		}] : [],
		{
			id: "afwezigheden",
			title: "Afwezigheden",
			detail: "Aanwezig, te laat of afwezig",
			href: "/afwezigheden"
		},
		{
			id: "zorg",
			title: "Zorg",
			detail: "Leerlingvolgsysteem",
			href: "/zorg"
		},
		{
			id: "vakken",
			title: "Vakken",
			detail: "Lesmateriaal en opdrachten",
			href: "/vakken"
		},
		{
			id: "mijn-vakken",
			title: "Klassen en collega's",
			detail: "Klassen en collega's bij je vak",
			href: "/mijn-vakken"
		},
		...staff ? [{
			id: "leerplandoelen",
			title: "Leerplandoelen",
			detail: "Doelen per vak en lesfiches",
			href: "/leerplandoelen"
		}] : [],
		{
			id: "handleiding",
			title: "Handleiding",
			detail: audience === "ouder" ? "Voor ouders" : audience === "leerkracht" ? "Voor leerkrachten" : audience === "leerling" ? "Voor leerlingen" : "Meld je aan",
			href: "/handleiding"
		},
		...audience === "leerkracht" ? [{
			id: "handleiding-volledig",
			title: "Uitgebreide handleiding",
			detail: admin ? "Leerkracht en beheer" : "Alles voor leerkrachten",
			href: "/handleiding#uitgebreid"
		}] : [],
		{
			id: "archief",
			title: "Vorig schooljaar",
			detail: "Een afgesloten jaar bekijken",
			href: "/vorig-jaar"
		},
		{
			id: "profiel",
			title: "Profiel",
			detail: "Account en beheer",
			href: "/profiel"
		},
		{
			id: "rekentoestel",
			title: "Rekentoestel",
			detail: "Rekenen, grafieken en statistiek",
			href: "/rekentoestel"
		}
	];
	const chapters = audience ? visibleChapters(audience, admin).map((chapter) => ({
		id: chapterAnchor(audience, chapter.id),
		title: chapter.title,
		detail: `Handleiding ${audienceLabel[audience].toLowerCase()}`,
		href: `/handleiding#${chapterAnchor(audience, chapter.id)}`
	})) : [];
	const jumps = jumpTargets.map((target) => ({
		id: target.href,
		title: target.label,
		detail: "Op de startpagina",
		href: `${path === "/" ? "" : "/"}${target.href}`
	}));
	const pool = [
		...pages,
		...chapters,
		...jumps
	];
	if (!needle) return pool.slice(0, 8);
	const hits = pool.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(needle));
	if (data) {
		for (const notice of data.notices) if (`${notice.title} ${notice.body}`.toLowerCase().includes(needle)) hits.push({
			id: notice.id,
			title: notice.title,
			detail: "Mededeling",
			href: `/#${notice.id}`
		});
	}
	return hits.slice(0, 12);
}
function PlatformShell({ data, children }) {
	const hosted = (0, import_react.useContext)(ShellContext);
	const path = useRouterState({ select: (state) => state.location.pathname });
	const board = useSharedBoard(data);
	const [viewing, setViewing] = (0, import_react.useState)(null);
	const signedIn = useCurrentUserState();
	(0, import_react.useEffect)(() => {
		if (hosted || !signedIn.user) return;
		getViewState().then((state) => setViewing(state.viewing)).catch(() => setViewing(null));
	}, [hosted, signedIn.user?.id]);
	if (hosted || barePath(path)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShellContext.Provider, {
		value: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-screen max-w-full bg-page pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MfaGate, {
				chrome: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					viewing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sticky top-0 z-40 flex flex-wrap items-center justify-between gap-2 bg-ihh-orange px-3 py-3 text-sm text-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold",
								children: ["Meekijken als ", viewing.kind === "student" ? "leerling" : viewing.kind === "parent" ? "ouder" : "leerkracht"]
							}),
							" · ",
							viewing.name,
							viewing.detail ? ` · ${viewing.detail}` : "",
							". Het postvak blijft van jou."
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-xl bg-white px-3 py-2 text-sm font-semibold text-ihh-orange-ink",
							onClick: () => {
								clearView().then(() => window.location.assign("/profiel"));
							},
							children: "Stoppen en terug naar mijn account"
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "sticky top-0 z-30 border-b border-line bg-surface text-ink",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex h-16 items-center gap-1 px-3 sm:px-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/",
									"aria-label": "Klopt",
									className: "mr-3 shrink-0 text-2xl font-semibold tracking-tight text-ihh-blue",
									children: "Klopt"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
									className: "hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto lg:flex",
									"aria-label": "Hoofdmenu",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
										data: board,
										path
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "ml-auto flex shrink-0 items-center gap-0.5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolButtons, {
										data: board,
										path,
										viewing
									})
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FamilySwitch, { viewingParent: viewing?.kind === "parent" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BottomBar, { path })
				] }),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-w-0 max-w-full",
					children
				})
			})
		})
	});
}
function FamilySwitch({ viewingParent }) {
	const { user } = useCurrentUserState();
	const [children, setChildren] = (0, import_react.useState)([]);
	const [active, setActive] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) {
			setChildren([]);
			return;
		}
		getFamilySwitch().then((data) => {
			setChildren(data.children);
			const stored = rememberedChild();
			const id = !viewingParent && data.children.some((child) => child.id === stored) ? stored : data.activeId;
			setActive(id);
		}).catch(() => setChildren([]));
	}, [user?.id, viewingParent]);
	if (children.length < 2) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 overflow-x-auto border-t border-line px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "shrink-0 text-xs font-semibold uppercase tracking-wide text-muted",
			children: "Kind"
		}), children.map((child) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			disabled: busy,
			onClick: () => {
				if (child.id === active) return;
				setBusy(true);
				rememberChild(child.id);
				(viewingParent && child.guardianId ? setView({ data: {
					kind: "parent",
					id: child.guardianId
				} }) : Promise.resolve()).then(() => window.location.reload()).catch(() => setBusy(false));
			},
			className: `h-9 shrink-0 rounded-full px-3 text-sm font-semibold ${child.id === active ? "bg-ihh-blue text-on-primary" : "bg-chip text-ink"}`,
			children: [child.name, child.className ? ` · ${child.className}` : ""]
		}, child.id))]
	});
}
function ProfileBubble({ path, viewing }) {
	const { user } = useCurrentUserState();
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href: "/api/microsoft/start",
		className: "inline-flex h-10 items-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary",
		children: "Aanmelden met Outlook"
	});
	const name = viewing?.name || user?.displayName || user?.primaryEmail || "";
	const initials = name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "·";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/profiel",
		"aria-label": viewing ? `Je bekijkt ${name}` : "Profiel",
		title: name,
		className: `inline-flex h-10 items-center gap-2 rounded-full pr-2 pl-1 text-sm font-medium text-ink hover:bg-chip ${path.startsWith("/profiel") ? "bg-chip" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `flex size-8 items-center justify-center rounded-full text-xs font-semibold ${viewing ? "bg-ihh-orange text-ink" : "bg-chip text-ihh-blue"}`,
				children: initials
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hidden max-w-[14rem] truncate md:inline",
				children: viewing ? name : "Instituut Heilig Hart"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
				className: "hidden size-4 text-muted md:block",
				"aria-hidden": true
			})
		]
	});
}
function BottomBar({ path }) {
	const items = [
		"start",
		"planner",
		"punten",
		"berichten"
	];
	const [typing, setTyping] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		function sync(event) {
			const node = event.target;
			const tag = node instanceof HTMLElement ? node.tagName : "";
			setTyping(tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT");
		}
		function clear() {
			window.setTimeout(() => {
				const tag = document.activeElement?.tagName;
				setTyping(tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT");
			}, 0);
		}
		document.addEventListener("focusin", sync);
		document.addEventListener("focusout", clear);
		return () => {
			document.removeEventListener("focusin", sync);
			document.removeEventListener("focusout", clear);
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: `fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ihh-blue text-on-primary lg:hidden ${typing ? "hidden" : ""}`,
		style: { paddingBottom: "env(safe-area-inset-bottom)" },
		"aria-label": "Snelmenu",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-16 items-stretch",
			children: [items.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleLink, {
				id,
				path,
				bottom: true
			}, id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoreSheet, { path })]
		})
	});
}
function MoreSheet({ path }) {
	const { user, isPending } = useCurrentUserState();
	const cached = readNavSnap();
	const [contact, setContact] = (0, import_react.useState)(cached?.contact ?? true);
	const [desk, setDesk] = (0, import_react.useState)(cached?.desk ?? false);
	const [canPin, setCanPin] = (0, import_react.useState)(cached?.canPin ?? false);
	const [staff, setStaff] = (0, import_react.useState)(cached?.staff ?? false);
	const [calcOn, setCalcOn] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (isPending || !user) return;
		getNavBar().then((bar) => {
			setContact(bar.contact);
			setDesk(bar.desk);
			setCanPin(bar.canPin);
			setStaff(bar.staff);
		}).catch(() => void 0);
		getSchoolSwitches().then((next) => setCalcOn(next.calculator)).catch(() => setCalcOn(false));
	}, [user?.id, isPending]);
	const moreActive = [
		"/vakken",
		"/vak/",
		"/afwezigheden",
		"/rapporten",
		"/reservaties",
		"/zorg",
		"/oudercontact",
		"/admin",
		"/profiel",
		"/handleiding",
		"/mijn-vakken",
		"/leerplandoelen",
		"/rekentoestel"
	].some((item) => path === item || path.startsWith(item));
	const extra = [
		"vakken",
		"afwezigheden",
		"rapporten",
		...staff ? ["reservaties"] : [],
		"zorg",
		...contact ? ["oudercontact"] : []
	];
	const places = useMicrosoftPlaces();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTrigger, {
		className: `relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[12px] font-semibold ${moreActive ? "text-white" : "text-on-primary/70"}`,
		"aria-label": "Meer",
		children: [
			moreActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-x-3 top-0 h-0.5 rounded-full bg-ihh-orange" }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
				className: "size-5",
				"aria-hidden": true
			}),
			"Meer"
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: "fixed inset-x-0 bottom-0 z-50 max-h-[min(32rem,85dvh)] overflow-y-auto rounded-t-3xl bg-surface px-3 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "px-2 text-base font-semibold",
				children: "Meer"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
				className: "sr-only",
				children: "De rest van de schoolpagina's."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-col",
				children: [
					extra.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleLink, {
							id,
							path,
							sheet: true
						})
					}, id)),
					canPin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/mijn-vakken",
							className: `flex h-12 items-center gap-3 rounded-xl px-3 text-base ${path.startsWith("/mijn-vakken") ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
								className: "size-5 shrink-0 text-ihh-blue",
								"aria-hidden": true
							}), "Klassen en collega's"]
						})
					}) : null,
					staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/leerplandoelen",
							className: `flex h-12 items-center gap-3 rounded-xl px-3 text-base ${path.startsWith("/leerplandoelen") ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, {
								className: "size-5 shrink-0 text-ihh-blue",
								"aria-hidden": true
							}), "Leerplandoelen"]
						})
					}) : null,
					desk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/admin/$tab",
							params: { tab: "aanvragen" },
							className: "flex h-12 items-center gap-3 rounded-xl px-3 text-base",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, {
								className: "size-5 shrink-0 text-ihh-blue",
								"aria-hidden": true
							}), "Nieuwe aanmeldingen"]
						})
					}) : null,
					desk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/admin/$tab",
							params: { tab: "leerlingen" },
							className: `flex h-12 items-center gap-3 rounded-xl px-3 text-base font-semibold ${path.startsWith("/admin") ? "bg-ihh-blue-soft text-ihh-blue" : "text-ihh-blue"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, {
								className: "size-5 shrink-0",
								"aria-hidden": true
							}), "Administratie"]
						})
					}) : null,
					calcOn && !(contact && !staff) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/rekentoestel",
							className: `flex h-12 items-center gap-3 rounded-xl px-3 text-base ${path.startsWith("/rekentoestel") ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calculator, {
								className: "size-5 shrink-0 text-ihh-blue",
								"aria-hidden": true
							}), "Rekentoestel"]
						})
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/profiel",
							className: "flex h-12 items-center gap-3 rounded-xl px-3 text-base",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, {
								className: "size-5 shrink-0 text-ihh-blue",
								"aria-hidden": true
							}), "Profiel"]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/handleiding",
							className: "flex h-12 items-center gap-3 rounded-xl px-3 text-base",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleHelp, {
								className: "size-5 shrink-0 text-ihh-blue",
								"aria-hidden": true
							}), "Handleiding"]
						})
					}),
					places.sharepoint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: places.sharepoint,
						target: "_blank",
						rel: "noreferrer",
						className: "flex h-12 items-center gap-3 rounded-xl px-3 text-base font-semibold text-ihh-blue",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
							className: "size-5 shrink-0",
							"aria-hidden": true
						}), "SharePoint"]
					}) : null,
					places.teams ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: places.teams,
						target: "_blank",
						rel: "noreferrer",
						className: "flex h-12 items-center gap-3 rounded-xl px-3 text-base font-semibold text-ihh-blue",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessagesSquare, {
							className: "size-5 shrink-0",
							"aria-hidden": true
						}), "Teams"]
					}) : null
				]
			})
		]
	})] })] });
}
function moduleLabel(id) {
	return primaryModules.find((item) => item.id === id)?.label ?? id;
}
var navSnap = null;
var navKey = "klopt-nav";
function readNavSnap() {
	if (navSnap) return navSnap;
	if (typeof sessionStorage === "undefined") return null;
	try {
		const raw = sessionStorage.getItem(navKey);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed || !Array.isArray(parsed.pins)) return null;
		navSnap = {
			pins: parsed.pins.filter((id) => typeof id === "string"),
			canPin: Boolean(parsed.canPin),
			contact: Boolean(parsed.contact),
			desk: Boolean(parsed.desk),
			staff: parsed.staff === true
		};
		return navSnap;
	} catch {
		return null;
	}
}
function writeNavSnap(next) {
	navSnap = next;
	try {
		sessionStorage.setItem(navKey, JSON.stringify(next));
	} catch {}
}
function Bar({ data, path }) {
	const { user, isPending } = useCurrentUserState();
	const cached = readNavSnap();
	const [pins, setPins] = (0, import_react.useState)(cached?.pins ?? []);
	const [canPin, setCanPin] = (0, import_react.useState)(cached?.canPin ?? false);
	const [contact, setContact] = (0, import_react.useState)(cached?.contact ?? true);
	const [desk, setDesk] = (0, import_react.useState)(cached?.desk ?? false);
	const [staff, setStaff] = (0, import_react.useState)(cached?.staff ?? false);
	(0, import_react.useEffect)(() => {
		if (isPending) return;
		if (!user) {
			setPins([]);
			setCanPin(false);
			setContact(true);
			setDesk(false);
			setStaff(false);
			return;
		}
		getNavBar().then((bar) => {
			const next = {
				pins: bar.pins,
				canPin: bar.canPin,
				contact: bar.contact,
				desk: bar.desk,
				staff: bar.staff
			};
			writeNavSnap(next);
			setPins(next.pins);
			setCanPin(next.canPin);
			setContact(next.contact);
			setDesk(next.desk);
			setStaff(next.staff);
		}).catch(() => {
			if (!readNavSnap()) {
				setPins([]);
				setCanPin(false);
				setContact(false);
				setDesk(false);
			}
		});
	}, [user?.id, isPending]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleLink, {
			id: "start",
			path
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoursesMenu, {
			path,
			canPin,
			staff
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleLink, {
			id: "berichten",
			path
		}),
		user && !canPin && pins.includes("punten") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleLink, {
			id: "punten",
			path
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleLink, {
			id: "planner",
			path
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MainMenu, {
			data,
			path,
			pins,
			canPin,
			contact,
			desk,
			staff,
			onPins: setPins
		})
	] });
}
function ModuleLink({ id, path, compact = false, inMenu = false, bottom = false, sheet = false }) {
	const label = id === "planner" && !inMenu ? "Agenda" : moduleLabel(id);
	const active = id === "start" ? path === "/" : id === "vakken" ? path.startsWith("/vakken") || path.startsWith("/vak/") : path.startsWith(`/${id}`);
	const bare = !bottom && !sheet && !inMenu;
	const className = bottom ? `relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[12px] font-semibold ${active ? "text-white" : "text-on-primary/70"}` : sheet ? `flex h-12 items-center gap-3 rounded-xl px-3 text-base ${active ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}` : inMenu ? `${menuItem} ${active ? "bg-ihh-blue-soft" : ""}` : `relative inline-flex h-16 items-center px-3 text-sm font-semibold ${active ? "text-ihh-blue" : "text-ink/75 hover:text-ink"}`;
	const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		bare && active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-x-2 bottom-0 h-0.5 bg-ihh-blue" }) : null,
		bottom && active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-x-3 top-0 h-0.5 rounded-full bg-ihh-orange" }) : null,
		bare ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavGlyph, {
				id,
				className: bottom || sheet ? "size-5" : "size-4"
			}), id === "berichten" && bottom ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute -top-2 -right-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCount, { path })
			}) : null]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: compact && !inMenu && !bottom ? "hidden sm:inline" : "max-w-full truncate",
			children: label
		}),
		id === "berichten" && !inMenu && !bottom ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCount, { path }) : null
	] });
	if (id === "start") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/",
		className,
		children: inner
	});
	if (id === "berichten") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/berichten",
		className,
		children: inner
	});
	if (id === "planner") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/planner",
		className,
		children: inner
	});
	if (id === "oudercontact") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/oudercontact",
		className,
		children: inner
	});
	if (id === "punten") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/punten",
		search: {
			klas: "",
			vak: ""
		},
		className,
		children: inner
	});
	if (id === "rapporten") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/rapporten",
		search: {
			period: "",
			classes: "",
			afdruk: ""
		},
		className,
		children: inner
	});
	if (id === "reservaties") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/reservaties",
		className,
		children: inner
	});
	if (id === "zorg") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/zorg",
		className,
		children: inner
	});
	if (id === "afwezigheden") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/afwezigheden",
		search: {
			slot: "",
			date: ""
		},
		className,
		children: inner
	});
	if (id === "vakken") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/vakken",
		className,
		children: inner
	});
	return null;
}
function MainMenu({ data, path, pins, canPin, contact, desk, staff, onPins }) {
	const [note, setNote] = (0, import_react.useState)(null);
	const links = (data?.links ?? []).filter((link) => Boolean(link.showInMenu && link.url));
	const places = useMicrosoftPlaces();
	const daily = [
		"berichten",
		"planner",
		"afwezigheden",
		"punten",
		...staff ? ["reservaties"] : []
	];
	function toggle(id) {
		const next = pins.includes(id) ? pins.filter((item) => item !== id) : [...pins, id];
		setNote(null);
		const previous = pins;
		onPins(next);
		saveNavPins({ data: { pins: next } }).catch(() => {
			onPins(previous);
			setNote("Bewaren lukte niet.");
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuTrigger, {
		className: navButton,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {
				className: "size-4",
				"aria-hidden": true
			}),
			"Menu",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
				className: "size-3.5 opacity-80",
				"aria-hidden": true
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuPortal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
		className: `${menuContent} max-h-[min(32rem,70vh)] w-80 overflow-y-auto`,
		sideOffset: 8,
		align: "start",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-muted uppercase",
				children: "Dagelijks"
			}),
			desk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/admin/$tab",
					params: { tab: "leerlingen" },
					className: `${menuItem} ${path.startsWith("/admin") ? "bg-ihh-blue-soft" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, {
						className: "size-4 shrink-0 text-ihh-blue",
						"aria-hidden": true
					}), "Administratie"]
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-0.5 px-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleLink, {
							id: "start",
							path,
							inMenu: true
						})
					}),
					daily.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleLink, {
							id,
							path,
							inMenu: true
						})
					}, id)),
					[
						"rapporten",
						"zorg",
						"oudercontact"
					].filter((id) => id !== "oudercontact" || contact).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModuleLink, {
							id,
							path,
							inMenu: true
						})
					}, id))
				]
			}),
			staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/leerplandoelen",
					className: `${menuItem} ${path.startsWith("/leerplandoelen") ? "bg-ihh-blue-soft" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, {
						className: "size-4 shrink-0 text-ihh-blue",
						"aria-hidden": true
					}), "Leerplandoelen"]
				})
			}) : null,
			places.sharepoint || places.teams ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "px-3 pt-3 pb-1 text-xs font-semibold tracking-wide text-muted uppercase",
					children: "Microsoft 365"
				}),
				places.sharepoint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						className: menuItem,
						href: places.sharepoint,
						target: "_blank",
						rel: "noreferrer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
							className: "size-4 shrink-0 text-ihh-blue",
							"aria-hidden": true
						}), "SharePoint"]
					})
				}) : null,
				places.teams ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						className: menuItem,
						href: places.teams,
						target: "_blank",
						rel: "noreferrer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessagesSquare, {
							className: "size-4 shrink-0 text-ihh-blue",
							"aria-hidden": true
						}), "Teams"]
					})
				}) : null
			] }) : null,
			links.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 pt-3 pb-1 text-xs font-semibold tracking-wide text-muted uppercase",
				children: "Links"
			}), links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					className: menuItem,
					href: link.url,
					target: "_blank",
					rel: "noreferrer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
						className: "size-4 shrink-0 text-ihh-blue",
						"aria-hidden": true
					}), link.label]
				})
			}, link.id))] }) : null,
			canPin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 border-t border-line px-3 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-wide text-muted uppercase",
						children: "Vast in de balk"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted",
						children: "Vink aan wat in de balk blijft. Start blijft altijd staan."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 flex flex-col gap-1",
						children: pinChoices.filter((id) => (id !== "oudercontact" || contact) && (id !== "reservaties" || staff)).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-sm hover:bg-ihh-blue-soft",
							onPointerDown: (event) => event.preventDefault(),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: pins.includes(id),
									onChange: () => toggle(id)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavGlyph, { id }),
								moduleLabel(id)
							]
						}) }, id))
					}),
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-ihh-orange",
						children: note
					}) : null
				]
			}) : null
		]
	}) })] });
}
function CoursesMenu({ path, canPin, staff }) {
	const { user } = useCurrentUserState();
	const [courses, setCourses] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!user) return;
		getMyCourses().then(setCourses).catch(() => setCourses([]));
	}, [user?.id]);
	const needle = query.trim().toLowerCase();
	const list = (courses ?? []).filter((course) => `${course.name} ${course.groupLabel}`.toLowerCase().includes(needle));
	const active = path.startsWith("/vak");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, {
		onOpenChange: () => setQuery(""),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuTrigger, {
			className: `relative inline-flex h-16 items-center gap-1 px-3 text-sm font-semibold ${active ? "text-ihh-blue" : "text-ink/75 hover:text-ink"}`,
			children: [
				active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-x-2 bottom-0 h-0.5 bg-ihh-blue" }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Vakken" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
					className: "size-3.5 opacity-70",
					"aria-hidden": true
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuPortal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
			className: `${menuContent} w-80`,
			sideOffset: 8,
			align: "start",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-2 pt-2",
					onPointerDown: (event) => event.stopPropagation(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: query,
						onChange: (event) => setQuery(event.target.value),
						onKeyDown: (event) => event.stopPropagation(),
						placeholder: "Naam of vak",
						className: "h-10 w-full rounded-xl border border-line px-3 text-sm focus:border-ihh-blue focus:outline-none"
					}), needle ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "px-1 pt-1 text-xs text-muted",
						children: [list.length, " resultaten"]
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-1 max-h-80 overflow-y-auto",
					children: list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-3 py-3 text-sm text-muted",
						children: courses ? "Geen vak met die naam." : "Vakken laden…"
					}) : list.map((course) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/vak/$courseId",
							params: { courseId: course.id },
							className: menuItem,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "size-4 shrink-0 text-ihh-blue",
									"aria-hidden": true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "min-w-0 flex-1 truncate",
									children: course.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 text-xs text-muted",
									children: course.groupLabel
								})
							]
						})
					}, course.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-1 border-t border-line p-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/vakken",
								className: menuItem,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "size-4 shrink-0 text-ihh-blue",
									"aria-hidden": true
								}), "Alle vakken"]
							})
						}),
						canPin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/mijn-vakken",
								className: menuItem,
								children: "Klassen en collega's"
							})
						}) : null,
						staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/leerplandoelen",
								className: menuItem,
								children: "Leerplandoelen"
							})
						}) : null
					]
				})
			]
		}) })]
	});
}
function ToolButtons({ data, path, viewing }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalcLink, { path }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminMark, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notices, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchDialog, {
			data,
			path
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/handleiding",
			className: `${navButton} hidden px-2 sm:inline-flex`,
			"aria-label": "Handleiding",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleHelp, {
				className: "size-4",
				"aria-hidden": true
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountMenu, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileBubble, {
			path,
			viewing
		})
	] });
}
function CalcLink({ path }) {
	const { user, isPending } = useCurrentUserState();
	const [show, setShow] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (isPending || !user) {
			setShow(false);
			return;
		}
		Promise.all([getNavBar(), getSchoolSwitches()]).then(([bar, switches]) => setShow(switches.calculator && !(bar.contact && !bar.staff))).catch(() => setShow(false));
	}, [user?.id, isPending]);
	if (!show) return null;
	const active = path.startsWith("/rekentoestel");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/rekentoestel",
		className: `${navButton} px-2 ${active ? "bg-ihh-blue-soft text-ihh-blue" : ""}`,
		"aria-label": "Rekentoestel",
		"aria-current": active ? "page" : void 0,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calculator, {
			className: "size-4",
			"aria-hidden": true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "hidden sm:inline",
			children: "Rekentoestel"
		})]
	});
}
function AdminMark() {
	const { user, isPending } = useCurrentUserState();
	const [desk, setDesk] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (isPending || !user) return;
		getNavBar().then((bar) => setDesk(bar.desk)).catch(() => setDesk(false));
	}, [user?.id, isPending]);
	if (!desk) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/admin/$tab",
		params: { tab: "leerlingen" },
		className: `${navButton} hidden sm:inline-flex`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, {
			className: "size-4",
			"aria-hidden": true
		}), "Admin"]
	});
}
function Notices() {
	const { user } = useCurrentUserState();
	const [items, setItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		getNotices().then(setItems).catch(() => setItems([]));
	}, [user?.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTrigger, {
		className: `${navButton} relative px-2`,
		"aria-label": `Meldingen, ${items.length} ongelezen`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
			className: "size-4",
			"aria-hidden": true
		}), items.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute -top-0.5 right-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Count, { value: items.length })
		}) : null]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: "fixed top-16 right-3 z-50 w-[min(24rem,calc(100%-1.5rem))] rounded-3xl border border-line bg-surface p-4 text-ink shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "text-base font-semibold",
				children: "Meldingen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
				className: "mt-1 text-sm text-muted",
				children: "Berichten, agenda en punten, zoals je ze in je profiel aanzet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-3 flex flex-col gap-1",
				children: [items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-muted",
					children: "Geen meldingen."
				}) : null, items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: item.href,
						className: "block rounded-xl px-3 py-2 hover:bg-ihh-blue-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-semibold",
							children: item.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm text-muted",
							children: item.detail
						})]
					})
				}) }, item.id))]
			})
		]
	})] })] });
}
function MessageCount({ path }) {
	const { user } = useCurrentUserState();
	const [count, setCount] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let active = true;
		const load = () => {
			getUnreadCount().then((value) => {
				if (active) setCount(value);
			}).catch(() => {
				if (active) setCount(0);
			});
		};
		load();
		window.addEventListener("klopt-mail", load);
		return () => {
			active = false;
			window.removeEventListener("klopt-mail", load);
		};
	}, [user, path]);
	if (count < 1) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Count, { value: count });
}
function Count({ value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ihh-orange px-1 text-xs font-semibold text-ink",
		children: value
	});
}
function SearchDialog({ data, path }) {
	const [query, setQuery] = (0, import_react.useState)("");
	const [contact, setContact] = (0, import_react.useState)(false);
	const [staff, setStaff] = (0, import_react.useState)(false);
	const [desk, setDesk] = (0, import_react.useState)(false);
	const [calcOn, setCalcOn] = (0, import_react.useState)(false);
	const { user, isPending } = useCurrentUserState();
	(0, import_react.useEffect)(() => {
		if (isPending) return;
		getSchoolSwitches().then((next) => setCalcOn(next.calculator)).catch(() => setCalcOn(false));
		if (!user) {
			setContact(false);
			setStaff(false);
			setDesk(false);
			return;
		}
		getNavBar().then((bar) => {
			setContact(bar.contact);
			setStaff(bar.staff);
			setDesk(bar.desk);
		}).catch(() => {
			setContact(false);
			setStaff(false);
			setDesk(false);
		});
	}, [user?.id, isPending]);
	const hits = (0, import_react.useMemo)(() => searchHits(data, query, path, staff, user ? guideAudience({
		staff,
		contact
	}) : null, desk).filter((hit) => {
		if (!calcOn && (hit.id === "rekentoestel" || hit.href.startsWith("/rekentoestel"))) return false;
		return contact || hit.id !== "oudercontact" && !hit.id.endsWith("-oudercontact") && hit.href !== "/oudercontact";
	}), [
		data,
		query,
		path,
		contact,
		staff,
		desk,
		calcOn,
		user?.id
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		onOpenChange: () => setQuery(""),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			className: `${navButton} px-2`,
			"aria-label": "Zoeken",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
				className: "size-4",
				"aria-hidden": true
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed top-16 left-1/2 z-50 w-[min(32rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-4 text-ink shadow-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "text-base font-semibold",
					children: "Zoeken"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "Pagina, handleiding of mededeling",
					className: "mt-3 h-11 w-full rounded-xl border border-line px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none",
					autoFocus: true
				}),
				query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-muted",
					children: [hits.length, " resultaten"]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-muted",
					children: "Zoek een pagina, de handleiding of een mededeling."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 flex max-h-80 flex-col gap-1 overflow-auto",
					children: [query.trim() && hits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "px-2 py-3 text-sm text-muted",
						children: "Niets gevonden."
					}) : null, hits.map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: hit.href,
							className: "flex items-start gap-2 rounded-xl px-3 py-2 hover:bg-ihh-blue-soft",
							children: [hit.detail === "Mededeling" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, {
								className: "mt-0.5 size-4 shrink-0 text-ihh-blue",
								"aria-hidden": true
							}) : navIcon[hit.id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavGlyph, {
								id: hit.id,
								className: "mt-0.5 size-4 text-ihh-blue"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleHelp, {
								className: "mt-0.5 size-4 shrink-0 text-ihh-blue",
								"aria-hidden": true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-semibold",
									children: hit.title
								}), hit.detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm text-muted",
									children: hit.detail
								}) : null]
							})]
						})
					}) }, hit.id))]
				})
			]
		})] })]
	});
}
function AccountMenu() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
		className: `${navButton} px-2`,
		"aria-label": "Account",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
			className: "size-4",
			"aria-hidden": true
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuPortal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
		className: menuContent,
		sideOffset: 8,
		align: "end",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/profiel",
					className: menuItem,
					children: "Profiel"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/handleiding",
					className: menuItem,
					children: "Handleiding"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/vorig-jaar",
					className: menuItem,
					children: "Vorig schooljaar"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-2 py-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
			})
		]
	}) })] });
}
//#endregion
export { setCalculatorOpen as A, saveCourseFile as C, saveCourseTask as D, saveCoursePost as E, useCurrentUserState as F, visibleChapters as I, wants as L, setCourseFileWindow as M, setView as N, saveMicrosoftSettings as O, submitQuiz as P, reviewTask as S, saveCourseLink as T, guideAudience as _, SchoolMailCard as a, rememberedChild as b, chapterAnchor as c, getMicrosoftSettings as d, getMyCourses as f, getViewState as g, getSchoolSwitches as h, PlatformShell as i, setCourseFileVisible as j, saveQuiz as k, downloadCourseBlob as l, getQuiz as m, MfaSetup as n, SignInGate as o, getNavBar as p, MicrosoftPlacesCard as r, audienceIntro as s, MfaReminder as t, getCourseRoom as u, handInTask as v, saveCourseFolder as w, removeCourseFile as x, rememberChild as y };
