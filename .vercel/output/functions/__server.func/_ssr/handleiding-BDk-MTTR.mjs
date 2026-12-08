import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { S as Printer, pt as CircleHelp } from "../_libs/lucide-react.mjs";
import { r as Input } from "./input-BRNOis38.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as OutlookSignIn, t as HeadingMark } from "./outlook-sign-in-CQ8kfMwK.mjs";
import { F as useCurrentUserState, I as visibleChapters, L as wants, _ as guideAudience, c as chapterAnchor, h as getSchoolSwitches, i as PlatformShell, p as getNavBar, s as audienceIntro } from "./shell-CzPkhMOJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/handleiding-BDk-MTTR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var fullArticles = [
	{
		id: "balk",
		group: "Rondkijken",
		title: "Waar alles staat",
		where: "De blauwe balk",
		href: "/",
		text: [
			"Op een computer staat het menu bovenaan. Op een telefoon staat het onderaan.",
			"Start, Agenda, Punten en Berichten zitten altijd bij de hand. De rest zit onder Meer: vakken, afwezigheden, rapport, zorg, oudercontact, reservaties, leerplandoelen, rekentoestel en deze handleiding.",
			"Zoeken (het vergrootglas) vindt pagina’s, hoofdstukken van jouw handleiding en mededelingen. Je ziet geen hoofdstukken van leerlingen of ouders.",
			"Rechtsboven zit je profiel. Een beheerder ziet daar ook Admin."
		]
	},
	{
		id: "aanmelden",
		group: "Rondkijken",
		title: "Aanmelden, wachtwoord en tweestapsverificatie",
		where: "Aanmelden, daarna Profiel",
		href: "/login",
		text: [
			"Je meldt aan met je schoolmail en je eigen wachtwoord. Staat de knop Aanmelden met Outlook of Aanmelden met Smartschool er, dan mag die ook. Die knoppen vervangen het wachtwoord niet voor altijd: mail en wachtwoord blijven werken.",
			"De eerste keer moet je account al bestaan. Je kiest dan zelf een wachtwoord. Ben je nog niet gekend, dan vul je een aanvraag in. Je komt pas binnen nadat een beheerder je als leerkracht of leerling in de juiste klas heeft gezet. Daarna komt er een welkomstmail.",
			"Wachtwoord vergeten: op het aanmeldscherm tik je Wachtwoord vergeten. De code komt in je mail, werkt een beperkte tijd en één keer. Een paar tikfouten op het schoolnetwerk zetten je account niet lang dicht.",
			"Leerkrachten, secretariaat en beheerders moeten tweestapsverificatie aanzetten voor ze de beschermde schermen gebruiken. Je scant de QR-code in een authenticator-app en bewaart de herstelcodes. Een nieuwe QR-code maak je niet zomaar zelf: dat zou de tweede stap uitschakelen. Weg toestel? Een andere beheerder zet 2FA uit onder Beveiliging en 2FA. Jij stelt ze daarna opnieuw in."
		]
	},
	{
		id: "profiel",
		group: "Rondkijken",
		title: "Profiel, meldingen en niet-storen",
		where: "De ronde bol rechtsboven",
		href: "/profiel",
		text: [
			"Telefoon en foto pas je zelf aan. Je wachtwoord wijzig je onder Aanmelden. Andere sessies worden dan afgemeld.",
			"Bij Belletje kies je wat er bovenaan in Klopt verschijnt. Dat is geen extra mail.",
			"Onder Meldingscentrum vink je aan waarvoor je een mail wilt: taak, toets, leerlingnotitie of punt. Wat je uit zet, blijft uit.",
			"Niet-storen-uren zetten die mail stil tot het uur voorbij is. Heeft de school standaarduren, dan gelden die, tenzij jij eigen uren invult.",
			"SharePoint en Teams staan hier of op de start als de school de links heeft gezet. Je hoeft daar niet opnieuw aan te melden als de Outlook-koppeling al aan staat. Ontbreekt de knop, dan is de link nog niet ingesteld."
		]
	},
	{
		id: "start",
		group: "Elke dag",
		title: "Startpagina",
		where: "Start",
		href: "/",
		text: [
			"Je ziet mededelingen, je week en snelkoppelingen. Volgende week schuift de agenda één week op.",
			"Een mededeling lees je op de start. Het belletje toont dezelfde soort meldingen, geen aparte post.",
			"Beheerders zetten de kaarten en links van de startpagina onder Administratie, Startpagina en Links."
		]
	},
	{
		id: "berichten",
		group: "Elke dag",
		title: "Berichten",
		where: "Berichten",
		href: "/berichten",
		text: [
			"Je schrijft naar een klas, een vak, een mailgroep of personen. De groep moet bestaan. Mailgroepen maakt een beheerder onder Administratie.",
			"Een bijlage blijft bij het bericht. Verwijder je een leerkracht later, dan verdwijnen zijn berichten en bijlagen mee. Rapporten en roosters niet.",
			"Leerlingen en ouders zien alleen berichten die voor hen zijn. Jij ziet je eigen postvak, ook als je de site als iemand anders bekijkt."
		]
	},
	{
		id: "agenda",
		group: "Elke dag",
		title: "Agenda: lessen, taken en toetsen",
		where: "Agenda",
		href: "/planner",
		text: [
			"Bovenaan filter je op Alles, Lessen of Taken, en je kiest de week.",
			"Een lesuur open je vanuit het rooster. Je vult titel, lesinhoud, doelen en eventueel een lesfiche in. Lesinhoud bewaren zet de gekozen leerplandoelen op ingepland.",
			"Een taak of toets plan je op hetzelfde uur of als apart item. Leerlingen zien die in hun agenda en bij het vak.",
			"Kopieer deze les zet die voorbereiding op andere uren. Je ziet het rooster per dag, de lesuren onder elkaar. Geef je twee vakken aan dezelfde klas, dan kies je welk vak meegaat.",
			"Een persoonlijke notitie kan voor collega’s of voor gekozen leerlingen. Die wijzig of verwijder je later in dezelfde agenda.",
			"Het Untis-rooster komt uit de import. Daaruit komen ook het klasrooster en het lokaalrooster, via de knoppen bovenaan de agenda. Een leeg rooster betekent dat de import nog niet liep, niet dat de klas geen les heeft."
		]
	},
	{
		id: "aanwezig",
		group: "Elke dag",
		title: "Aanwezigheden",
		where: "Afwezigheden, of de knop in de agenda",
		href: "/afwezigheden",
		text: [
			"Je duidt aanwezig, te laat of afwezig aan voor je les. Vanuit de agenda kan dat op het lesuur zelf.",
			"Ouders melden een afwezigheid langs hun scherm. Jij ziet die melding bij de leerling, je keurt ze niet goed of af tenzij het secretariaat dat zo heeft afgesproken.",
			"Een bevroren of afgesloten dag wijzig je niet meer stilzwijgend. Vraag het secretariaat als een punt echt fout staat."
		]
	},
	{
		id: "vak",
		group: "Vak en doelen",
		title: "Bestanden en taken in je vak",
		where: "Vakken, dan het vak",
		href: "/vakken",
		text: [
			"In het vak staan documenten, opdrachten en ingediend werk.",
			"Een bestand zet je zichtbaar of onzichtbaar. Je kan ook een venster zetten: vanaf en tot een datum. Buiten dat venster zien leerlingen het niet.",
			"Een taak indienen doen leerlingen zelf. Jij ziet wie iets heeft ingestuurd.",
			"Klassen en collega’s van het vak staan onder Mijn vakken. Je maakt daar geen nieuw schoolvak aan. Een vak ontstaat uit het rooster of de administratie."
		]
	},
	{
		id: "doelen",
		group: "Vak en doelen",
		title: "Leerplandoelen en lesfiches",
		where: "Leerplandoelen",
		href: "/leerplandoelen",
		text: [
			"Je ziet de doelen van je vak, per leerplan dat de school bevestigd heeft. Meerdere leerplannen? Kies er één. Klopt kiest niet zelf.",
			"Nog open toont wat je nog moet inplannen. Afgevinkt toont de rest. Een vinkje komt van een les of toets in de agenda met dat doel, of van een gekoppelde lesfiche. Het is geen officiële sync met LLinkid.",
			"Een lesfiche is titel, verloop en doelen. Bewaar ze, en koppel ze in de agenda via Lesfiche. De doelen van de fiche komen dan ook afgevinkt.",
			"Ontbreekt een klas, dan is er nog geen bevestigde koppeling voor die graad of richting. Een ander leerplan wordt niet stilletjes gebruikt."
		]
	},
	{
		id: "punten",
		group: "Punten en rapport",
		title: "Punten ingeven",
		where: "Punten",
		href: "/punten",
		text: [
			"Kies de periode, daarna de klas en het vak. Het bolletje toont hoeveel cijfers al ingevuld zijn.",
			"Standaard zie je één toets. De rijen bovenaan zijn dagelijks werk en examen, of één rij permanente evaluatie. Heel het rooster toont alle toetsen naast elkaar.",
			"Nieuwe evaluatie: titel, soort, maximum, gewicht, datum en zichtbaar vanaf. Toets, synthese, taak en praktijk zijn dagelijks werk. Examen staat apart. Bij permanente evaluatie kan je geen examen maken. Gewicht 2 telt dubbel binnen die groep, niet als 2% van het rapport.",
			"Een periode is een tussentijds rapport, een trimesterrapport of een jaarrapport. Tussentijds en trimester gebruiken alleen hun eigen punten.",
			"Een jaarrapport neemt de aangevinkte periodes over, volgens hun gewicht, en telt de examens van het jaarrapport erbij. Permanente evaluatie krijgt geen examen: dan is het jaarrapport het gewogen gemiddelde. Een periode zonder punten telt niet als nul.",
			"Typ een cijfer, of V, G of ONV (80, 60 en 40 procent), of WA, OA, VRIJ of NA. Die laatste vier tellen niet als nul. Enter of pijltje omlaag gaat naar de volgende leerling. Plakken uit Excel mag.",
			"Het praatballonnetje is de opmerking voor de ouder. Het getal naast de naam is het lopende totaal. Groen is minstens de helft. Zonder examen is dat totaal voorlopig.",
			"Gedrag op het rapport vul je onderaan, per leerling. Lege cellen vullen kopieert alleen lege vakken van de ene toets naar de andere.",
			"Is het puntenboek bevroren, dan wijzig je niets tot de directie het opent. Tijdens examens kan een beheerder alle punten verbergen voor leerlingen en ouders. Jij ziet ze nog."
		]
	},
	{
		id: "rapport",
		group: "Punten en rapport",
		title: "Rapportcommentaar",
		where: "Rapporten",
		href: "/rapporten",
		text: [
			"Kies periode en klas. Bij je eigen vak schrijf je de feedback. Een cijfer onder de norm is rood.",
			"Het officiële rapport verschijnt pas als de school het publiceert. Tot dan zien ouders dat de punten nog worden ingevuld.",
			"De opmaak, vakvolgorde en handtekeningen zet een beheerder onder Administratie, Rapportopmaak."
		]
	},
	{
		id: "zorg",
		group: "Leerling",
		title: "Zorgfiche",
		where: "Zorg",
		href: "/zorg",
		text: [
			"Open de klas en daarna de leerling. Bovenaan staan foto, klas en titularis.",
			"Gezondheid is voor medische notities. Ondersteuning is voor afspraken, zoals extra tijd.",
			"Bij een nieuwe notitie kies je wie ze mag lezen: leerling en ouders, enkel leerkrachten, of intern voor zorgteam en directie. Intern zien andere leerkrachten niet."
		]
	},
	{
		id: "contact",
		group: "Leerling",
		title: "Oudercontact",
		where: "Oudercontact",
		href: "/oudercontact",
		text: [
			"Jij ziet alleen je eigen afspraken: uur, ouder en leerling. Leerlingen zien dit scherm niet.",
			"Een pauze vraag je aan de administratie. Je zet niet zelf een half uur dicht. Bestaande afspraken blijven staan als de administratie een pauze inplant.",
			"Ongeveer een dag op voorhand staat de afspraak in het belletje."
		]
	},
	{
		id: "reservaties",
		group: "School",
		title: "Lokalen, karren en meldingen",
		where: "Reservaties",
		href: "/reservaties",
		text: [
			"Kies eerst voor wie het is: ICT, de werkman of het secretariaat.",
			"Daarna reserveer je iets, of je meldt een defect. Een lokaal dat op dat uur al bezet is, kan je niet nog eens nemen.",
			"De lokalen zelf beheert de administratie onder Lokalen."
		]
	},
	{
		id: "rekenen",
		group: "School",
		title: "Rekentoestel",
		where: "Meer, dan Rekentoestel",
		href: "/rekentoestel",
		text: [
			"Het toestel is voor leerlingen en leerkrachten. Ouders gebruiken het niet. Staat de knop er niet, dan heeft een beheerder het rekentoestel uitgezet.",
			"Je rekent wetenschappelijk, tekent grafieken, bekijkt een tabel, trace, statistiek, regressie, afgeleiden en integralen. Matrices en kans komen in dezelfde werkruimte.",
			"Je werk wordt op jouw account bewaard. Een andere gebruiker ziet het niet. Opnieuw laden houdt je laatste werk, zolang de verbinding het laat opslaan."
		]
	},
	{
		id: "toets",
		group: "School",
		title: "Toetsmodus op het rekentoestel",
		where: "Rekentoestel, dan Toets starten",
		href: "/rekentoestel",
		text: [
			"Je kiest titel, klas en duur, en een preset: wetenschappelijk of grafisch. Deelnemers kan je nakijken voor je start.",
			"Na de start zie je een toetslink, een deelnamecode en de status: nog niet aangesloten, aangesloten, verbinding onzeker, afgerond. De code vindt alleen de sessie. Ze vervangt geen aanmelding en geen klascontrole.",
			"Tijdens de toets ziet de leerling in Klopt alleen het rekentoestel. Mails, punten en de rest zijn dicht, ook na herladen of opnieuw aanmelden. De leerling stopt de toets niet zelf. De geplande eindtijd heft de blokkade niet op. Alleen Beëindigen doet dat.",
			"Klopt vergrendelt de iPad niet. Andere apps en websites zet je apart dicht met Jamf Teacher. Een leerling van een andere klas komt niet binnen met alleen de code."
		]
	},
	{
		id: "archief",
		group: "School",
		title: "Vorig schooljaar",
		where: "Vorig schooljaar",
		href: "/vorig-jaar",
		text: ["Een afgesloten jaar blijft leesbaar: klas, rapport, punten, afwezigheden en agenda van toen. Je wijzigt daar geen punten of lessen van het lopende jaar.", "De originele documenten blijven bij de oude klas. In het nieuwe jaar werkt de leerkracht met een kopie. Het nieuwe jaar start alleen als een beheerder dat doet onder Schooljaar."]
	},
	{
		id: "meekijken",
		group: "Alleen beheer",
		title: "De site bekijken als iemand anders",
		where: "Profiel, blok Bekijk de site als",
		href: "/profiel",
		admin: true,
		text: [
			"Kies een leerling, leerkracht of ouder. Een oranje balk blijft staan. Agenda, punten, rapport en de handleiding volgen die persoon.",
			"Het postvak blijft van jou. Je maakt zo geen afspraak en je wijzigt geen wachtwoord van die persoon.",
			"Stoppen doe je met de knop in de oranje balk."
		]
	},
	{
		id: "schooljaar",
		group: "Alleen beheer",
		title: "Schooljaar",
		where: "Administratie, Schooljaar",
		href: "/admin/schooljaar",
		admin: true,
		text: [
			"Je zet het volgende jaar klaar zonder het lopende jaar te sluiten. De zes stappen staan op het scherm: datums, klassen, leerlingen, leerkrachten, oud-leerlingen, starten.",
			"Klassen en leerlingen hoef je niet opnieuw te typen. Overnemen zet iedereen in dezelfde klas. Een klaslijst (CSV met voornaam, achternaam, klas en liefst leerlingnummer) zet ze daarna automatisch in de klas uit het bestand. Vink je aan dat het de volledige lijst is, dan krijgt wie er niet op staat geen volgende klas. Die keuze kan je ook per leerling met de hand zetten. Wie geen klas heeft, blijft na de start nog 3 weken en hoort daarna niet meer bij de actieve school. Zet je die in die weken toch in een klas, dan blijft die.",
			"Leerkrachten maak je niet opnieuw. Bij de start gaan vak, titularis en de documenten en links van het vak mee naar de nieuwe klas. Taken, toetsen en punten van het oude jaar blijven in het archief.",
			"Wie je uit de nieuwe lijst wist, gaat naar Vorig schooljaar. Die leerling verdwijnt uit de actieve klassen en wordt niet gewist. Punten, rapport, afwezigheden en de originele documenten blijven.",
			"Mailgroepen van klas, jaar en graad worden bij de start opnieuw gezet. Eigen groepen blijven. Daarna laad je Untis en kijk je de rapportperiodes na."
		]
	},
	{
		id: "mensen",
		group: "Alleen beheer",
		title: "Leerlingen, leerkrachten, ouders en titularissen",
		where: "Administratie, School en mensen",
		href: "/admin/leerlingen",
		admin: true,
		text: [
			"Leerlingen: voornaam, achternaam, klas en leerlingnummer. Een klas verwijderen vraagt eerst een bevestiging.",
			"Leerkrachten: voornaam, achternaam, mail, untiscode, vak en klas. Je kan één leerkracht verwijderen, of meerdere aanvinken, of Alles in deze lijst. Het account, de berichten, de bijlagen en de persoonlijke to do’s verdwijnen. Hangt iemand nog aan een rooster, een klas of een oudercontact, dan stopt het wissen en blijft iedereen staan.",
			"Ouders koppel je aan een leerling. Zonder die koppeling ziet een ouder geen kind.",
			"Klassen en titularissen zet je apart. Een titularis ziet daardoor de klas in zorg en op het rapport.",
			"Bestand inlezen verwacht CSV. Excel sla je eerst op als CSV. Een voorbeeld toont fouten voor er iets wordt weggeschreven."
		]
	},
	{
		id: "aanvragen",
		group: "Alleen beheer",
		title: "Aanmeldingen die nog niet gekend zijn",
		where: "Administratie, Aanmeldingen",
		href: "/admin/aanvragen",
		admin: true,
		text: [
			"Wie via Outlook of Smartschool aanmeldt en nog niet in Klopt staat, vult een aanvraag in en komt niet binnen.",
			"Jij zet die persoon als leerkracht of als leerling in de juiste klas. Daarna gaat er een welkomstmail uit.",
			"Weiger of laat je de aanvraag liggen, dan blijft de persoon buiten. Er wordt geen account stilzwijgend gemaakt."
		]
	},
	{
		id: "rechten",
		group: "Alleen beheer",
		title: "Rechten",
		where: "Administratie, Rechten",
		href: "/admin/rechten",
		admin: true,
		text: [
			"Je geeft beheerder, secretariaat of directie. Dat kan pas nadat die persoon één keer is aangemeld.",
			"Een beheerder wordt niet vanzelf beheerder door een functietitel. Iemand met rechten houdt ze, tot je ze zelf afneemt.",
			"Leerkrachten en secretariaat moeten hun mail en tweestapsverificatie eerst afmaken voor de beschermde schermen openen."
		]
	},
	{
		id: "beveiliging",
		group: "Alleen beheer",
		title: "Beveiliging en 2FA",
		where: "Administratie, Beveiliging en 2FA",
		href: "/admin/beveiliging",
		admin: true,
		text: [
			"Hier reset je een wachtwoord of zet je tweestapsverificatie uit voor één persoon die zijn toestel kwijt is. Die stelt 2FA daarna zelf opnieuw in.",
			"De code of de resetlink geef je alleen aan die persoon. Ze staan niet in een gewoon logboek voor iedereen.",
			"Je zet MFA, de mailserver of de aanmeldknoppen hier niet uit om een fout te omzeilen."
		]
	},
	{
		id: "puntenboeken",
		group: "Alleen beheer",
		title: "Puntenboeken en rekenregels",
		where: "Administratie, Puntenboeken",
		href: "/admin/puntenboeken",
		admin: true,
		text: [
			"Per vak stel je de standaard in: procent dagelijks werk, de rest is examen, rapport op 20 of 100, en hoe er afgerond wordt.",
			"Geen examen, enkel permanente evaluatie zet het hele vak op gewogen dagelijks werk. Een examen aanmaken kan dan niet.",
			"Een klas mag afwijken. Alleen die klas verandert. De andere klassen van het vak blijven op de vakregel. De leerkracht ziet die klasregel, maar wijzigt ze niet zelf.",
			"Het gewicht van een periode (bijvoorbeeld 30, 30 en 40) telt mee in het jaartotaal. Dat staat bij de periode in Punten.",
			"Een puntenboek bevriezen na de deliberatie sluit wijzigen voor leerkrachten. Een beheerder kan nog. Tijdens examens kan je alle punten verbergen voor leerlingen en ouders."
		]
	},
	{
		id: "rapportopmaak",
		group: "Alleen beheer",
		title: "Rapportopmaak",
		where: "Administratie, Rapportopmaak",
		href: "/admin/rapporten",
		admin: true,
		text: [
			"Hier zet je de volgorde van de vakken, de teksten en wat er op het blad staat.",
			"Publiceren maakt het rapport officieel voor ouders en leerlingen. Tot dan is het commentaar intern.",
			"Punten die onder een andere klas zijn ingegeven, blijven bij die klas staan tot je ze in het puntenboek verplaatst."
		]
	},
	{
		id: "oudercontact-admin",
		group: "Alleen beheer",
		title: "Oudercontact klaarzetten",
		where: "Oudercontact, als beheerder",
		href: "/oudercontact",
		admin: true,
		text: [
			"Zet de avond klaar: naam, datum, van, tot en 10 of 15 minuten. Leerkrachten komen uit het rooster. Zonder rooster staat iedereen klaar. Ouders zien de avond nog niet.",
			"Plan pauzes, of keur een pauzevraag van een leerkracht goed. Bestaande afspraken blijven staan.",
			"Openzetten voor ouders stuurt een mail naar ouders van de klassen die echt bij die leerkrachten horen, en alleen als er een mailadres is. Mail naar ouders stuurt opnieuw naar wie de mail nog niet kreeg.",
			"Herinner wie nog niet boekte mailt alleen die ouders. Het vakje Automatisch herinneren doet dat één keer, de dag voordien. Zonder mailserver vertrekt er niets. Je ziet dan hoeveel mails zijn blijven staan.",
			"Een voorbije avond wis je met bevestiging. De afspraken van die avond verdwijnen mee. Een avond die nog moet komen, wis je niet.",
			"Per avond zie je wie komt, per leerkracht en per klas, en hoeveel leerlingen per klas nog geen afspraak hebben."
		]
	},
	{
		id: "leerplan-admin",
		group: "Alleen beheer",
		title: "Leerplankoppelingen",
		where: "Administratie, Leerplankoppelingen",
		href: "/admin/doelen",
		admin: true,
		text: [
			"Eén keer per vak, graad en richting koppel je het officiële leerplan. Een vaknaam alleen volstaat niet. Dezelfde vaknaam mag per graad een ander leerplan hebben.",
			"Plak de officiële bronlink. Titel, code, versie en geldigheid blijven leeg als je ze niet kent. Verzin ze niet. Bevestigen onthoudt wie het deed en wanneer.",
			"Doelen importeer je daarna uit een bestand, na het voorbeeld. Annuleren wijzigt niets. Dubbele codes worden geweigerd. Een nieuwe versie houdt bestaande leskoppelingen.",
			"Een opgeslagen link is geen automatische synchronisatie. Klopt haalt de doelen niet zelf van LLinkid. Bestaande doelen worden niet vanzelf ‘geverifieerd’."
		]
	},
	{
		id: "inhoud",
		group: "Alleen beheer",
		title: "Startpagina, links, lokalen en mailgroepen",
		where: "Administratie, Inhoud",
		href: "/admin/start",
		admin: true,
		text: [
			"Startpagina: de kaarten en mededelingen die iedereen op Start ziet. Zet er geen privénotities op.",
			"Links: snelkoppelingen, ook SharePoint en Teams als die adressen kloppen. SharePoint eindigt op sharepoint.com. Teams is een teams.microsoft.com-link.",
			"Lokalen: de namen die je in reservaties kan kiezen.",
			"Mailgroepen: groepen waar leerkrachten een bericht naartoe sturen. Klas-, vak- en jaargroepen ontstaan ook uit de import."
		]
	},
	{
		id: "meldingen",
		group: "Alleen beheer",
		title: "Meldingen van de school",
		where: "Administratie, Meldingen",
		href: "/admin/meldingen",
		admin: true,
		text: [
			"Je kiest voor welke gebeurtenissen Klopt überhaupt een mail mag sturen.",
			"Standaard niet-storen-uren gelden voor wie geen eigen uren heeft gezet. Een mail in die uren vertrekt pas daarna.",
			"Een leerkracht kan in het eigen meldingscentrum nog zaken uitzetten. Dat maakt de schoolregels niet ongedaan voor anderen."
		]
	},
	{
		id: "koppelingen",
		group: "Alleen beheer",
		title: "Outlook, Smartschool, Toolbox en rekentoestel",
		where: "Administratie, Toolbox-koppeling",
		href: "/admin/toolbox",
		admin: true,
		text: [
			"Outlook: de knop Aanmelden met Outlook verschijnt als de schoolkoppeling aan staat. Geheimen horen in de koppeling, niet in een gewoon tekstveld dat iedereen leest.",
			"Smartschool: client-id en geheim, met de scopes userinfo en fulluserinfo. De knop verschijnt pas als dit aan staat. Wie al in Klopt staat, komt meteen binnen. Wie niet gekend is, vult een aanvraag in.",
			"Toolbox: de koppeling die op dit scherm staat. Zonder sleutels is er geen sync.",
			"Het rekentoestel zet je aan of uit voor de hele school. Uit betekent dat leerlingen en leerkrachten het niet meer zien. De rest van Klopt blijft."
		]
	},
	{
		id: "audit",
		group: "Alleen beheer",
		title: "Auditlog",
		where: "Administratie, Auditlog",
		href: "/admin/audit",
		admin: true,
		text: ["Hier zie je wie wat wijzigde: mensen, punten, rechten. Het is om na te kijken, niet om een wachtwoord terug te halen.", "Geheimen, wachtwoorden en 2FA-codes worden niet gelogd."]
	}
];
function articlesFor(admin) {
	return fullArticles.filter((article) => admin || !article.admin);
}
function FullGuide({ admin }) {
	const [query, setQuery] = (0, import_react.useState)("");
	const needle = query.trim().toLowerCase();
	const articles = (0, import_react.useMemo)(() => {
		return articlesFor(admin).filter((article) => {
			if (!needle) return true;
			return `${article.title} ${article.group} ${article.where} ${article.text.join(" ")}`.toLowerCase().includes(needle);
		});
	}, [admin, needle]);
	let previous = "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid w-full max-w-5xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[17rem_1fr] lg:items-start print:block print:max-w-none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "flex flex-col gap-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto print:hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-ihh-blue",
						children: "Uitgebreide handleiding"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
						icon: CircleHelp,
						children: admin ? "Leerkracht en beheer" : "Voor leerkrachten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Zoek een woord. Elke tekst zegt waar de knop zit en wat ze doet."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Zoek een functie",
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "gewicht, 2FA, oudercontact"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "hidden flex-col gap-1 lg:flex",
					"aria-label": "Onderwerpen",
					children: articles.map((article) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#volledig-${article.id}`,
						className: "rounded-xl px-3 py-2 text-sm hover:bg-ihh-blue-soft",
						children: article.title
					}, article.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/handleiding",
					className: "inline-flex h-11 items-center justify-center rounded-xl border border-line text-sm font-semibold",
					children: "Korte handleiding"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold",
					onClick: () => window.print(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {
						className: "size-4",
						"aria-hidden": true
					}), "Afdrukken of bewaren als PDF"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl bg-ihh-blue p-5 text-on-primary print:bg-white print:text-ink",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-on-primary/80 print:text-ihh-blue",
							children: admin ? "Inclusief beheer" : "Zonder beheer"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 text-2xl font-semibold tracking-tight",
							children: "Alles opzoeken"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 max-w-xl text-sm leading-relaxed text-on-primary/90 print:text-muted",
							children: "De korte handleiding blijft voor de dagelijkse vraag. Hier staat per scherm waar het zit, wat het doet, en waar je moet opletten."
						})
					]
				}),
				articles.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-2xl border border-line bg-surface p-4 text-sm",
					children: "Niets gevonden. Probeer een ander woord, bijvoorbeeld punten, agenda of rechten."
				}) : null,
				articles.map((article) => {
					const showGroup = article.group !== previous;
					previous = article.group;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [showGroup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "px-1 pt-2 text-sm font-semibold tracking-wide text-ihh-blue uppercase",
							children: article.group
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: `volledig-${article.id}`,
							className: "scroll-mt-24 rounded-2xl border border-line bg-surface p-4 print:break-inside-avoid",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium text-ihh-blue",
									children: article.where
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-1 text-lg font-semibold",
									children: article.title
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: article.href,
									className: "inline-flex h-10 shrink-0 items-center rounded-xl border border-line px-3 text-sm font-semibold text-ihh-blue print:hidden",
									children: "Open dit scherm"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex flex-col gap-2",
								children: article.text.map((paragraph) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm leading-relaxed",
									children: paragraph
								}, paragraph))
							})]
						})]
					}, article.id);
				})
			]
		})]
	});
}
function GuidePage() {
	const { user, isPending } = useCurrentUserState();
	const [audience, setAudience] = (0, import_react.useState)("leerling");
	const [admin, setAdmin] = (0, import_react.useState)(false);
	const [query, setQuery] = (0, import_react.useState)("");
	const [ready, setReady] = (0, import_react.useState)(false);
	const [calcOn, setCalcOn] = (0, import_react.useState)(false);
	const [full, setFull] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (isPending) return;
		getSchoolSwitches().then((next) => setCalcOn(next.calculator)).catch(() => setCalcOn(false));
		if (!user) {
			setReady(true);
			return;
		}
		getNavBar().then((bar) => {
			setAudience(guideAudience(bar));
			setAdmin(bar.desk);
		}).catch(() => {
			setAudience("leerling");
			setAdmin(false);
		}).finally(() => setReady(true));
	}, [user?.id, isPending]);
	(0, import_react.useEffect)(() => {
		const sync = () => setFull(window.location.hash === "#uitgebreid");
		sync();
		window.addEventListener("hashchange", sync);
		return () => window.removeEventListener("hashchange", sync);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!ready || audience === "leerkracht" || window.location.hash !== "#uitgebreid") return;
		window.history.replaceState(null, "", window.location.pathname);
		setFull(false);
	}, [ready, audience]);
	const needle = query.trim().toLowerCase();
	const chapters = (0, import_react.useMemo)(() => {
		return visibleChapters(audience, admin).filter((chapter) => {
			if (!calcOn && chapter.href.startsWith("/rekentoestel")) return false;
			if (!needle) return true;
			return `${chapter.title} ${chapter.lead} ${chapter.where} ${chapter.watch ?? ""} ${chapter.steps.join(" ")}`.toLowerCase().includes(needle);
		});
	}, [
		audience,
		admin,
		needle,
		calcOn
	]);
	const shownShortcuts = wants[audience].filter((item) => chapters.some((chapter) => chapter.id === item.chapter) && (!needle || item.label.toLowerCase().includes(needle)));
	let previousGroup = "";
	const who = audience === "leerkracht" ? "leerkrachten" : audience === "ouder" ? "ouders" : "leerlingen";
	const intro = audience === "leerkracht" && !admin ? {
		title: audienceIntro.leerkracht.title,
		text: "Dit is de uitleg voor leerkrachten. Beheer zie je hier niet."
	} : audienceIntro[audience];
	if (ready && full && audience === "leerkracht") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FullGuide, { admin }) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid w-full max-w-5xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[17rem_1fr] lg:items-start print:block print:max-w-none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "flex flex-col gap-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto print:hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-ihh-blue",
						children: "Handleiding"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
						icon: CircleHelp,
						children: "Zo werkt Klopt"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: user ? `Deze uitleg is voor ${who}.` : "Meld je aan. Je ziet dan alleen de uitleg die bij jou hoort."
					})
				] }),
				audience === "leerkracht" && ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "#uitgebreid",
					className: "inline-flex h-11 items-center justify-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary",
					children: "Uitgebreide handleiding"
				}) : null,
				user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Zoek een woord",
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "wachtwoord, punten, toets"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "hidden flex-col gap-1 lg:flex",
					"aria-label": "Onderwerpen",
					children: chapters.map((chapter) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#${chapterAnchor(audience, chapter.id)}`,
						className: "rounded-xl px-3 py-2 text-sm hover:bg-ihh-blue-soft",
						children: chapter.title
					}, chapter.id))
				}),
				user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold",
					onClick: () => window.print(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {
						className: "size-4",
						"aria-hidden": true
					}), "Afdrukken of bewaren als PDF"]
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-3",
			children: [
				!user && !isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-line bg-surface p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "Meld je aan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: "Leerlingen, ouders en leerkrachten krijgen elk hun eigen handleiding."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/handleiding" })
						})
					]
				}) : null,
				user && ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl bg-ihh-blue p-5 text-on-primary print:bg-white print:text-ink",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium text-on-primary/80 print:text-ihh-blue",
							children: ["Voor ", who]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 text-2xl font-semibold tracking-tight",
							children: intro.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 max-w-xl text-sm leading-relaxed text-on-primary/90 print:text-muted",
							children: intro.text
						})
					]
				}) : null,
				user && needle && chapters.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-2xl border border-line bg-surface p-4 text-sm",
					children: "Niets gevonden. Probeer een ander woord, bijvoorbeeld wachtwoord, agenda of toets."
				}) : null,
				user && !needle && shownShortcuts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-2 sm:grid-cols-2",
					children: shownShortcuts.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#${chapterAnchor(audience, item.chapter)}`,
						className: "flex min-h-14 items-center rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold leading-snug hover:border-ihh-blue hover:bg-ihh-blue-soft",
						children: item.label
					}, item.chapter))
				}) : null,
				user ? chapters.map((chapter) => {
					const showGroup = chapter.group !== previousGroup;
					previousGroup = chapter.group;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [showGroup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "px-1 pt-2 text-sm font-semibold tracking-wide text-ihh-blue uppercase",
							children: chapter.group
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: chapterAnchor(audience, chapter.id),
							className: "scroll-mt-24 rounded-2xl border border-line bg-surface p-4 print:break-inside-avoid",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-medium text-ihh-blue",
												children: chapter.where
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "mt-1 text-lg font-semibold",
												children: chapter.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm leading-relaxed text-muted",
												children: chapter.lead
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: chapter.href,
										className: "inline-flex h-10 shrink-0 items-center rounded-xl border border-line px-3 text-sm font-semibold text-ihh-blue print:hidden",
										children: "Open dit scherm"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
									className: "mt-4 flex flex-col gap-2",
									children: chapter.steps.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex gap-3 text-sm leading-relaxed",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex size-7 shrink-0 items-center justify-center rounded-full bg-ihh-blue-soft text-xs font-semibold text-ihh-blue",
											children: index + 1
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pt-0.5",
											children: step
										})]
									}, step))
								}),
								chapter.watch ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-4 rounded-xl bg-ihh-orange-soft px-3 py-3 text-sm leading-relaxed text-ihh-orange-ink",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: "Let op. "
									}), chapter.watch]
								}) : null
							]
						})]
					}, chapter.id);
				}) : null
			]
		})]
	}) });
}
var SplitComponent = GuidePage;
//#endregion
export { SplitComponent as component };
