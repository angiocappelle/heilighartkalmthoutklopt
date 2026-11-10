import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-DgGJOn8r.mjs";
import { a as disableMfa, c as replaceOwnerPassword, i as confirmMfa, n as beginMfa, o as getMfaStatus, u as verifyMfa } from "./api-C49ip6vU.mjs";
import { n as assertSafeUpload } from "./safe-file-UZEZ05e-.mjs";
import { u as getUnreadCount } from "./api-BixDdQOZ.mjs";
import { n as clearSchoolLogin, r as hasSchoolLogin } from "./school-login-D58ggSx1.mjs";
import { i as signIn, o as signOut } from "./client-dg5-ZeQb.mjs";
import { n as useCurrentUserState, t as useCurrentUser } from "./use-current-user-CBIG-Ati.mjs";
import { i as primaryModules, r as pinChoices, t as jumpTargets } from "./modules-BpXdfiSO.mjs";
import { B as CalendarDays, D as GraduationCap, E as HeartHandshake, F as CircleHelp, H as Calculator, N as Ellipsis, P as ClipboardCheck, R as ChevronDown, T as House, U as BookOpen, W as Bell, _ as Mail, c as Search, h as Menu, j as FileText, n as Users, p as Monitor, v as LogOut, x as Link2 } from "../_libs/lucide-react.mjs";
import { c as getMailConfirm, i as OutlookSignIn, o as confirmMailCode, r as Input, s as getFamilySwitch, t as Button, x as resendMailCode } from "./input-D_dd71DN.mjs";
import { a as DialogOverlay, c as DialogTrigger, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { a as DropdownMenuTrigger, i as DropdownMenuPortal, n as DropdownMenuContent, r as DropdownMenuItem, t as DropdownMenu } from "../_libs/@radix-ui/react-dropdown-menu+[...].mjs";
import { I as GROK_PROVIDERS, L as hasGateSessionMarker } from "./server-BMZK9bwK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/shell-CvoBvcDe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var allowed = new Set(pinChoices);
var getNavBar = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6a669de229334decc9f5e6782712a773ef82053481a19076316c9e01f9ae6931"));
var saveNavPins = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	return { pins: [...new Set((Array.isArray(input.pins) ? input.pins : []).filter((id) => allowed.has(id)))] };
}).handler(createSsrRpc("9162f2328f2238ee90961d06b9ab9e38d2524db066e77490dfc57df6106b59b9"));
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
var guide = {
	leerling: [
		{
			id: "aanmelden",
			title: "1. Aanmelden",
			href: "/",
			lead: "Je account maakt de school. Je kiest zelf je wachtwoord.",
			picture: "aanmelden",
			steps: [
				"Open de site. Kies Account maken alleen als de school je e-mailadres al heeft ingevuld. Een onbekend adres wordt geweigerd.",
				"Kies meteen een wachtwoord van minstens 10 tekens, met een letter en een cijfer. Herhaal het.",
				"Daarna komt er een mail met 6 cijfers. Kopieer die op de site. Zonder die code kom je niet binnen. Iemand die alleen je adres raadt, krijgt de mail niet.",
				"Daarna meld je aan met je wachtwoord. Leerlingen hebben geen authenticator nodig.",
				"Wachtwoord vergeten? Vraag het secretariaat. Zij wissen het. Je krijgt een mail met een code en kiest zelf een nieuw wachtwoord.",
				"Op een ander toestel meld je je opnieuw aan. Je gegevens blijven dezelfde."
			]
		},
		{
			id: "start",
			title: "2. Startpagina",
			href: "/",
			lead: "Na het aanmelden zie je in één oogopslag wat er speelt.",
			steps: [
				"Links staan de mededelingen van de school. In het midden staat de week. Rechts staat schoolinfo en links naar andere sites.",
				"Het menu bovenaan brengt je naar berichten, agenda, vakken, punten en je profiel.",
				"Het belletje toont wat nieuw is. Het vraagteken opent deze handleiding.",
				"Zoek bovenaan een pagina of een woord uit deze gids."
			]
		},
		{
			id: "berichten",
			title: "3. Berichten",
			href: "/berichten",
			lead: "Berichten is je postvak met de school. Geen privéchat.",
			picture: "bericht",
			steps: [
				"Ongelezen berichten krijgen een bolletje in de balk.",
				"Nieuw bericht: typ de naam van een leerkracht. Je hoeft geen adres te kennen.",
				"Een bestand voeg je toe met Bijlage. Maximaal drie bestanden.",
				"Ouders zien alleen berichten die naar hen zijn gestuurd, niet jouw hele postvak. Zij antwoorden de leerkracht. Zij starten geen nieuw gesprek."
			]
		},
		{
			id: "planner",
			title: "4. Agenda",
			href: "/planner",
			lead: "Hier staat je week: lessen, taken en toetsen.",
			picture: "agenda",
			steps: [
				"De agenda opent meteen op deze week. Pijlen gaan naar de volgende week.",
				"Klik een leeg vak om zelf een to do te zetten. Die staat in de agenda en in Nog te doen.",
				"Geef een vak een kleur. Die kleur zie alleen jij, zodat jouw week overzichtelijk blijft.",
				"Filter op enkel toetsen of enkel taken als je wilt studeren.",
				"Een taak uit een vak verschijnt hier ook, met de deadline.",
				"Bij een lesuur kan een korte opmerking van de leerkracht staan. Die zien jij en je ouders. Het is geen zorgfiche."
			]
		},
		{
			id: "vakken",
			title: "5. Vakken",
			href: "/vakken",
			lead: "Elk vak is een map met nieuws, bestanden en taken.",
			steps: [
				"Kies een vak in het menu. Je ziet nieuws, documenten, links en oefeningen.",
				"Een taak lever je in bij Uploadzone. Na de deadline staat er te laat.",
				"Een oefening mag je herhalen. Een toets maar één keer, soms met een tijdslimiet.",
				"Download een document door erop te tikken. De leerkracht ziet dat niet als een inzending."
			]
		},
		{
			id: "punten",
			title: "6. Punten en rapport",
			href: "/punten",
			lead: "Je ziet een cijfer pas wanneer de leerkracht of de school het vrijgeeft.",
			picture: "punten",
			steps: [
				"Bij Punten kies je de periode. Per vak zie je dagelijks werk, het examen en het totaal.",
				"Groen is minstens de helft. Rood ligt eronder. Een opmerking van de leerkracht staat bij het cijfer.",
				"WA, OA, VRIJ en NA zijn geen nul. Die tellen niet mee.",
				"Een leerkracht kan een cijfer later zichtbaar maken. Tot die datum zie je het niet.",
				"Tijdens de examens kan de school alle cijfers tijdelijk verbergen.",
				"Het rapport opent pas als de school die periode publiceert. Ouders zien hetzelfde rapport als jij."
			]
		},
		{
			id: "afwezig",
			title: "7. Afwezigheden",
			href: "/afwezigheden",
			lead: "Je ziet of je aanwezig, te laat of afwezig was.",
			steps: [
				"Open Afwezigheden. Elke les staat op aanwezig, te laat of afwezig.",
				"Een gewettigde afwezigheid zet het secretariaat, bijvoorbeeld na een doktersbriefje.",
				"Zelf een afwezigheid wegklikken kan niet."
			]
		},
		{
			id: "profiel",
			title: "8. Profiel, ouders en oudercontact",
			href: "/profiel",
			lead: "Je gegevens, je ouders, en wat jij niet ziet.",
			steps: [
				"Je ziet je naam, klas en foto. Telefoon en foto wijzig je zelf.",
				"Bij Belletje kies je wat er bovenaan verschijnt: berichten, agenda of punten. Er gaat geen extra mail uit.",
				"In je profiel zie je de twee ouderadressen. Die vult het secretariaat in, niet jij. Zo kan niemand een rapport of een strafstudie naar een ander adres sturen.",
				"Je wachtwoord wijzig je daar ook.",
				"Oudercontact boeken je ouders zelf. Jij ziet die uren niet. Het secretariaat kan je er een mail over sturen.",
				"Vorig schooljaar blijft later inkijkbaar, ook als het nieuwe jaar al bezig is."
			]
		},
		{
			id: "rekentoestel",
			title: "9. Rekentoestel",
			href: "/rekentoestel",
			lead: "Rekenen, grafieken, een tabel en statistiek. Rechtsboven in de balk.",
			steps: [
				"Je tikt de toetsen of je typt de berekening. Enter of = geeft het antwoord.",
				"Graden of radialen kies je bovenaan. −2^2 is −4. Een komma is een decimaalteken.",
				"Bij Grafiek zet je tot zes functies. Sleep om te verschuiven. Tik voor een punt.",
				"Je werkruimte wordt voor jou bewaard. Een andere leerling ziet die niet.",
				"Tijdens een toets open je alleen de link van je leerkracht. Mails, punten en je gewone rekenwerk zijn dan dicht tot de leerkracht stopt. Klaar melden opent ze niet."
			]
		}
	],
	leerkracht: [
		{
			id: "aanmelden",
			title: "1. Aanmelden met code",
			href: "/",
			lead: "Na het wachtwoord vraagt Klopt een code uit je authenticator.",
			picture: "aanmelden",
			steps: [
				"Staat Microsoft 365 aan, dan gebruik je de knop Aanmelden met Microsoft 365. Dan heb je geen apart Klopt-wachtwoord, geen mailcode en geen extra authenticator. Het wachtwoord van Klopt blijft werken voor wie geen Microsoft-account gebruikt, en voor de beheerder.",
				"De eerste keer scan je de QR-code met Google Authenticator, Microsoft Authenticator of 1Password. Noteer de 8 herstelcodes op papier.",
				"Bij elk nieuw toestel, en na 4 uur niets doen, vul je de 6 cijfers opnieuw in. Zonder code kom je de site niet in.",
				"Leerlingen en ouders slaan deze stap over. Zelf uitzetten kan niet. Een andere beheerder doet dat onder Beveiliging als je telefoon weg is."
			]
		},
		{
			id: "start",
			title: "2. Startpagina",
			href: "/",
			lead: "Je vertrekt elke dag van hetzelfde scherm.",
			steps: [
				"Links de mededelingen, in het midden de week, rechts de schoolinfo.",
				"Beheerders passen de kaders aan met het potlood en de weekkalender met Kalender aanpassen.",
				"Het menu bovenaan bundelt alles. Vink aan wat je in de balk wilt houden. Start blijft altijd staan.",
				"Het belletje toont ongelezen berichten. Het vraagteken opent deze handleiding."
			]
		},
		{
			id: "berichten",
			title: "3. Berichten en groepen",
			href: "/berichten",
			lead: "Eén bericht naar een klas, een vak of een graad.",
			picture: "bericht",
			steps: [
				"Nieuw bericht. In Aan typ je een naam, of je duwt op de + naast Cc / Bcc.",
				"De + opent de groepen. Zoek op klas, vak, jaar of graad. De groep komt als één blauw label in Aan.",
				"Voorbeelden: 3HWA · leerlingen, Vak · Wiskunde, Jaar 1 · leerkrachten, 2e graad · leerkrachten.",
				"Cc en Bcc open je met Cc / Bcc. Daar staat dezelfde +.",
				"Bijlage voegt tot drie bestanden toe. Een ouder kan alleen antwoorden, geen nieuw gesprek starten."
			]
		},
		{
			id: "planner",
			title: "4. Agenda en lesuren",
			href: "/planner",
			lead: "Je week, je lesonderwerp en je vergaderingen op één blad.",
			picture: "agenda",
			steps: [
				"Klik het plusje tussen de uren. Kies to do, les of vergadering. Een toets komt in het belletje, niet in een mail.",
				"Een to do of vergadering komt vanzelf in de agenda en blijft in de lijst ernaast.",
				"Collega's voor een vergadering zoek je op naam. Je hoeft niet door de hele lijst.",
				"Geef een vak een kleur. Die kleur is alleen voor jouw agenda en kleurt de bovenrand van het uur.",
				"Bij een lesuur vul je het lesonderwerp, het huiswerk en een korte opmerking per leerling in. Die is geen zorgfiche.",
				"Een toets of taak krijgt een soort: groot, klein, examen of iets om niet te vergeten.",
				"Met de zoekbalk bekijk je de agenda van een andere klas, leerling of collega."
			]
		},
		{
			id: "aanwezig",
			title: "5. Aanwezigheden",
			href: "/afwezigheden",
			lead: "Elke les begint op aanwezig. Jij wijzigt alleen wie afwijkt.",
			steps: [
				"Open het lesuur. Elke leerling staat standaard aanwezig.",
				"Tik de naam: groen is aanwezig, oranje is te laat, rood is afwezig.",
				"Bevestig de lijst. Het secretariaat ziet meteen wie afwezig is na het eerste en na het vijfde lesuur.",
				"Een briefje wettigen doet het secretariaat, niet de vakleerkracht."
			]
		},
		{
			id: "vak",
			title: "6. Vakomgeving",
			href: "/vakken",
			lead: "Materiaal één keer opladen, voor al je klassen van dat jaar.",
			steps: [
				"Geef je een vak aan meerdere klassen van hetzelfde jaar, dan upload je documenten en links één keer. Een ander jaar is een apart vak.",
				"Bij Klassen en collega's hang je zelf een klas aan je vak, of je voegt een collega toe die het vak ook geeft.",
				"Bij Documenten zet je bestanden. Bij Links zet je sites die leerlingen in de les nodig hebben.",
				"In de uploadzone leveren leerlingen taken in. Jij geeft feedback en een cijfer terug.",
				"Een oefening verbeter je automatisch. Een open vraag kijk je zelf na."
			]
		},
		{
			id: "punten",
			title: "7. Punten",
			href: "/punten",
			lead: "Het puntenboek is een tabel. Enter springt naar de volgende leerling.",
			picture: "punten",
			steps: [
				"Kies bovenaan de klas en het vak. Maak eerst een periode als die er nog niet is.",
				"Nieuwe evaluatie: titel, soort, maximum en gewicht. Overhoring, synthese, taak en praktijk zijn dagelijks werk. Examen staat apart.",
				"Typ een cijfer, of V, G, ONV, WA, OA, VRIJ of NA. Enter gaat naar de volgende leerling. Je mag een kolom uit Excel plakken.",
				"Een korte opmerking bij dat cijfer zien ouders meteen. Zichtbaar vanaf laat je leeg als het cijfer meteen getoond mag worden.",
				"Het totaal volgt de vakregel: bijvoorbeeld 40% dagelijks werk en 60% examen. Een ontbrekend examen telt nog niet als nul.",
				"Tijdens de examens kan een beheerder alle punten verbergen voor leerlingen en ouders. Jij ziet ze nog.",
				"Na de deliberatie kan de directie het puntenboek bevriezen. Dan kan je niets meer wijzigen."
			]
		},
		{
			id: "rapport",
			title: "8. Rapport en feedback",
			href: "/rapporten",
			lead: "Eerst de punten van de klas, daarna je zin.",
			steps: [
				"Kies periode en klas. De tabel toont elk vak van elke leerling. Een cijfer onder de norm is rood.",
				"Klik een naam. Bij je eigen vak schrijf je de feedback. Die komt op het rapport naast dat vak.",
				"Een zin die je vaak gebruikt, bewaar je als standaardzin. Bij de volgende leerling kies je ze en pas je ze aan.",
				"Een beheerder kan een standaardzin voor alle leerkrachten zetten.",
				"Ben je titularis, dan schrijf je onderaan ook de algemene feedback. Andere leerkrachten zien die niet.",
				"Leerlingen zien het rapport pas nadat de school de periode publiceert.",
				"Afwezigheden komen mee op het rapport: ongewettigde lesuren, gewettigde lesuren en te laat, geteld binnen de periode.",
				"Onder deliberatie zet de titularis het A-, B- of C-attest, een clausulering, een waarschuwing of een vakantietaak. De fiche toont zelf het voorstel op basis van de tekorten."
			]
		},
		{
			id: "zorg",
			title: "9. Zorg",
			href: "/zorg",
			lead: "Wat je schrijft, verschijnt bij de leerling. Jij kiest wie het mag lezen.",
			steps: [
				"Open de klas en dan de leerling. Bovenaan staan foto, klas en titularis.",
				"Gezondheid toont medische notities. Ondersteuning toont afspraken zoals extra tijd.",
				"Klassenraad en oudercontact staan in een eigen blok.",
				"Bij een nieuwe notitie kies je wie mag lezen: leerling en ouders, enkel leerkrachten, of intern voor zorgteam en directie.",
				"Intern houdt de notitie weg bij andere leerkrachten. Enkel leerkrachten houdt ze weg bij ouders en de leerling."
			]
		},
		{
			id: "oudercontact",
			title: "10. Oudercontact",
			href: "/oudercontact",
			lead: "Ouders boeken. Jij ziet de kalender.",
			steps: [
				"De administratie zet de avond klaar en plant pauzes. Zelf een half uur dichtdoen kan niet. Je vraagt de pauze aan.",
				"Ouders zien alleen de vrije kwartieren van de leerkrachten van hun kind. Ze vullen hun naam in.",
				"Jij ziet een korte kalender: uur, ouder en leerling.",
				"Ongeveer 24 uur op voorhand staat de afspraak in het belletje."
			]
		},
		{
			id: "profiel",
			title: "11. Eigen profiel",
			href: "/profiel",
			lead: "Je gegevens en je wachtwoord.",
			steps: [
				"Je ziet je vakken en klassen. Telefoon en foto pas je zelf aan.",
				"Bij Belletje kies je wat er bovenaan verschijnt. Er gaat geen extra mail uit.",
				"Je wachtwoord wijzig je onder Wachtwoord. Andere sessies worden dan afgemeld."
			]
		},
		{
			id: "beheer",
			title: "12. Beheer, voor administrators",
			href: "/profiel",
			lead: "Leerlingen, leerkrachten en roosters komen uit een bestand. Groepen volgen vanzelf.",
			steps: [
				"Nieuwe mensen voeg je eerst zelf toe, met hun e-mailadres. Zij maken zelf een account en bevestigen de code uit hun mail. Vertrok die mail niet, dan staat de code bij Wachtwoorden. Geef hem alleen aan die persoon.",
				"Onder Leerlingen, Leerkrachten of Mailgroepen kies je Bestand inlezen. Een CSV wordt meteen overgenomen. Excel sla je eerst op als CSV.",
				"Leerlingen: voornaam, achternaam, klas, leerlingnummer. Leerkrachten: voornaam, achternaam, email, untiscode, vak, klas. Rooster: klas, leerkracht, vak, lokaal, dag, lesuur.",
				"Mailgroepen voor klas, vak, jaar en graad ontstaan vanzelf. Eigen groepen blijven staan.",
				"Onder Rechten geef je volledige toegang: beheerder, secretariaat of directie. Die persoon moet eerst één keer aangemeld zijn.",
				"Een wachtwoord wissen doe je onder Beveiliging. De persoon krijgt een code in de mail en kiest zelf een nieuw wachtwoord.",
				"Oudercontact zet je klaar met datum, van en tot. De avond blijft dicht tot de pauzes erin staan en je ze openzet.",
				"Het volgend schooljaar zet je klaar zonder het lopende jaar te sluiten.",
				"Onder Beveiliging staat het logboek van punten, afwezigheden, zorgfiches en wachtwoorden."
			]
		},
		{
			id: "proef",
			title: "13. Eerste proef met collega's",
			href: "/profiel",
			lead: "Tien collega's zijn genoeg om te starten.",
			steps: [
				"Jij blijft beheerder met je eigen adres.",
				"Voeg elke collega toe onder Leerkrachten, met het echte e-mailadres. Nog geen wachtwoord invullen.",
				"De collega opent de site, kiest account maken en gebruikt datzelfde adres plus een eigen wachtwoord van minstens 10 tekens, met een letter en een cijfer. Daarna de code uit de mail.",
				"Daarna vult die de code uit een authenticator in.",
				"Wil iemand ook de administratie zien, dan geef je onder Rechten de functie beheerder. Dat kan pas nadat die één keer is aangemeld.",
				"Met Bekijk als kijk je hun scherm na, zonder hun wachtwoord.",
				"Deel geen wachtwoorden. Iedereen kiest het zijne."
			]
		},
		{
			id: "rekentoestel",
			title: "14. Rekentoestel in de les",
			href: "/rekentoestel",
			lead: "Hetzelfde toestel als de leerlingen, met een eigen werkruimte. Een toets sluit de rest van Klopt.",
			steps: [
				"Rekentoestel staat rechtsboven. Berekeningen blijven in de browser. Alleen de werkruimte gaat naar de server.",
				"Toets starten kies je daar: klas, duur en wetenschappelijk of grafisch. Leerlingen zijn vooraf aangemeld. Jamf Teacher schermt de iPad apart af.",
				"Aangesloten betekent dat Klopt de leerling recent zag, niet dat Jamf aan staat. Alleen jij of een beheerder beëindigt de toets. Daarna hef je Jamf ook op.",
				"Matrices en kansverdelingen zitten er nog niet in."
			]
		}
	]
};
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [chrome, children] });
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
				children: "Telefoon kwijt? Een herstelcode werkt één keer. Zonder codes zet een andere beheerder de authenticator uit onder Beveiliging, waarna je ze opnieuw koppelt."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm",
				children: state.enrolled ? state.verified ? "Dit toestel is bevestigd." : "Dit toestel moet nog een code invullen." : "Je komt wel binnen zolang dit uitstaat."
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
				children: "De code blijft 4 uur geldig op dit toestel. Na 4 uur zonder gebruik, of op een ander toestel, vul je ze opnieuw in. Een andere telefoon koppel je door de code hier uit te zetten en daarna opnieuw te scannen."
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
			}) : !state?.enrolled || setup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-col gap-2",
				children: setup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SetupForm, {
					setup,
					code,
					onCode: setCode,
					onSubmit: () => confirmMfa({ data: code }).then((result) => setCodes(result.codes)).catch((caught) => setError(errorText(caught)))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: () => beginMfa().then(setSetup).catch((caught) => setError(errorText(caught))),
					children: "QR-code maken"
				})
			}) : state.mode === "required" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Uitzetten kan niet. Een andere beheerder doet dat onder Beveiliging als je telefoon weg is."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex flex-col gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					disableMfa({ data: code }).then(() => window.location.reload()).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Code uit de app, of een herstelcode",
						value: code,
						onChange: (event) => setCode(event.target.value),
						autoComplete: "one-time-code"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "outline",
						children: "Uitzetten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-left text-sm font-medium text-ihh-blue",
						onClick: () => beginMfa().then(setSetup).catch((caught) => setError(errorText(caught))),
						children: "Nieuwe QR-code maken"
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
	zorg: HeartHandshake
};
function NavGlyph({ id, className = "size-4" }) {
	const Icon = navIcon[id];
	if (!Icon) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
		className: `${className} shrink-0`,
		"aria-hidden": true
	});
}
var navButton = "inline-flex h-10 shrink-0 items-center gap-1 rounded-xl px-2.5 text-sm font-medium text-on-primary hover:bg-on-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-primary";
var menuContent = "z-50 min-w-56 rounded-2xl border border-line bg-surface p-1 text-ink shadow-card";
var menuItem = "flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm outline-none data-[highlighted]:bg-ihh-blue-soft";
function searchHits(data, query, path, staff) {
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
		{
			id: "handleiding",
			title: "Handleiding",
			detail: "Voor leerlingen en leerkrachten",
			href: "/handleiding"
		},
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
	const chapters = ["leerling", "leerkracht"].flatMap((audience) => guide[audience].map((chapter) => ({
		id: `${audience}-${chapter.id}`,
		title: chapter.title,
		detail: audience === "leerling" ? "Handleiding leerling" : "Handleiding leerkracht",
		href: `/handleiding#${chapter.id}`
	})));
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
	const path = useRouterState({ select: (state) => state.location.pathname });
	const [viewing, setViewing] = (0, import_react.useState)(null);
	const signedIn = useCurrentUserState();
	(0, import_react.useEffect)(() => {
		if (!signedIn.user) return;
		getViewState().then((state) => setViewing(state.viewing)).catch(() => setViewing(null));
	}, [signedIn.user?.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
					className: "sticky top-0 z-30 border-b-[3px] border-ihh-orange bg-ihh-blue text-on-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex h-14 items-center gap-1 px-2 sm:gap-2 sm:px-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/",
								"aria-label": "Instituut Heilig Hart",
								className: "flex h-10 shrink-0 items-center rounded-lg bg-white px-1.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: "/logo-ihh-mark.png",
									alt: "",
									className: "h-8 w-auto"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
								className: "hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto lg:flex",
								"aria-label": "Hoofdmenu",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									data,
									path
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "ml-auto flex shrink-0 items-center gap-0.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolButtons, {
									data,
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
		className: "flex items-center gap-2 overflow-x-auto border-t border-white/15 px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "shrink-0 text-xs font-semibold uppercase tracking-wide text-on-primary/70",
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
			className: `h-9 shrink-0 rounded-full px-3 text-sm font-semibold ${child.id === active ? "bg-white text-ihh-blue" : "bg-white/15 text-white"}`,
			children: [child.name, child.className ? ` · ${child.className}` : ""]
		}, child.id))]
	});
}
function ProfileBubble({ path, viewing }) {
	const { user } = useCurrentUserState();
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/login",
		className: `${navButton} px-3`,
		children: "Aanmelden"
	});
	const name = viewing?.name || user?.displayName || user?.primaryEmail || "";
	const initials = name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "·";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/profiel",
		"aria-label": viewing ? `Je bekijkt ${name}` : "Profiel",
		title: name,
		className: `flex size-10 items-center justify-center rounded-full ${path.startsWith("/profiel") ? "bg-on-primary/15" : ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `flex size-8 items-center justify-center rounded-full text-sm font-semibold text-ink ${viewing ? "bg-white" : "bg-ihh-orange"}`,
			children: initials
		})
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
	(0, import_react.useEffect)(() => {
		if (isPending || !user) return;
		getNavBar().then((bar) => {
			setContact(bar.contact);
			setDesk(bar.desk);
			setCanPin(bar.canPin);
			setStaff(bar.staff);
		}).catch(() => void 0);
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
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/mijn-vakken",
							className: `flex h-12 items-center gap-3 rounded-xl px-3 text-base ${path.startsWith("/mijn-vakken") ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}`,
							children: "Klassen en collega's"
						})
					}) : null,
					desk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/admin/$tab",
							params: { tab: "leerlingen" },
							className: `flex h-12 items-center rounded-xl px-3 text-base font-semibold ${path.startsWith("/admin") ? "bg-ihh-blue-soft text-ihh-blue" : "text-ihh-blue"}`,
							children: "Administratie"
						})
					}) : null,
					!(contact && !staff) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/rekentoestel",
							className: `flex h-12 items-center rounded-xl px-3 text-base ${path.startsWith("/rekentoestel") ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}`,
							children: "Rekentoestel"
						})
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/profiel",
							className: "flex h-12 items-center rounded-xl px-3 text-base",
							children: "Profiel"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/handleiding",
							className: "flex h-12 items-center rounded-xl px-3 text-base",
							children: "Handleiding"
						})
					})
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
			canPin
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
	const className = bottom ? `relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[12px] font-semibold ${active ? "text-white" : "text-on-primary/70"}` : sheet ? `flex h-12 items-center gap-3 rounded-xl px-3 text-base ${active ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}` : inMenu ? `${menuItem} ${active ? "bg-ihh-blue-soft" : ""}` : `${navButton} ${active ? "bg-on-primary/15" : ""}`;
	const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		bottom && active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-x-3 top-0 h-0.5 rounded-full bg-ihh-orange" }) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavGlyph, {
				id,
				className: bottom ? "size-5" : "size-4"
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
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/admin/$tab",
					params: { tab: "leerlingen" },
					className: `${menuItem} ${path.startsWith("/admin") ? "bg-ihh-blue-soft" : ""}`,
					children: "Administratie"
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
function CoursesMenu({ path, canPin }) {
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
			className: `${navButton} ${active ? "bg-on-primary/15" : ""}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
					className: "size-4",
					"aria-hidden": true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hidden sm:inline",
					children: "Vakken"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
					className: "size-3.5 opacity-80",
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
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/vakken",
							className: menuItem,
							children: "Alle vakken"
						})
					}), canPin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/mijn-vakken",
							className: menuItem,
							children: "Klassen en collega's"
						})
					}) : null]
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
		getNavBar().then((bar) => setShow(!(bar.contact && !bar.staff))).catch(() => setShow(true));
	}, [user?.id, isPending]);
	if (!show) return null;
	const active = path.startsWith("/rekentoestel");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/rekentoestel",
		className: `${navButton} px-2 ${active ? "bg-on-primary/15" : ""}`,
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/admin/$tab",
		params: { tab: "leerlingen" },
		className: `${navButton} hidden sm:inline-flex`,
		children: "Admin"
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
	const { user, isPending } = useCurrentUserState();
	(0, import_react.useEffect)(() => {
		if (isPending) return;
		if (!user) {
			setContact(true);
			setStaff(false);
			return;
		}
		getNavBar().then((bar) => {
			setContact(bar.contact);
			setStaff(bar.staff);
		}).catch(() => {
			setContact(false);
			setStaff(false);
		});
	}, [user?.id, isPending]);
	const hits = (0, import_react.useMemo)(() => searchHits(data, query, path, staff).filter((hit) => contact || hit.id !== "oudercontact" && !hit.id.endsWith("-oudercontact") && hit.href !== "/oudercontact"), [
		data,
		query,
		path,
		contact,
		staff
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
							className: "block rounded-xl px-3 py-2 hover:bg-ihh-blue-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm font-semibold",
								children: hit.title
							}), hit.detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm text-muted",
								children: hit.detail
							}) : null]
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
export { submitQuiz as C, setView as S, saveCourseFolder as _, downloadCourseBlob as a, saveCourseTask as b, getNavBar as c, guide as d, handInTask as f, saveCourseFile as g, reviewTask as h, SignInGate as i, getQuiz as l, rememberedChild as m, MfaSetup as n, getCourseRoom as o, rememberChild as p, PlatformShell as r, getMyCourses as s, MfaReminder as t, getViewState as u, saveCourseLink as v, saveQuiz as x, saveCoursePost as y };
