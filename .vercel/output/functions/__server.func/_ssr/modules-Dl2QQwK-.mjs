//#region node_modules/.nitro/vite/services/ssr/assets/modules-Dl2QQwK-.js
/** Topbar, in de volgorde van het na-inlogscherm. Geplande modules krijgen later een eigen route. */
var primaryModules = [
	{
		id: "start",
		label: "Start",
		status: "live"
	},
	{
		id: "vakken",
		label: "Vakken",
		status: "live",
		menu: "courses"
	},
	{
		id: "links",
		label: "Links",
		status: "live",
		menu: "links"
	},
	{
		id: "afwezigheden",
		label: "Afwezigheden",
		status: "live"
	},
	{
		id: "berichten",
		label: "Berichten",
		status: "live",
		badge: "messages"
	},
	{
		id: "planner",
		label: "Planner",
		status: "live"
	},
	{
		id: "oudercontact",
		label: "Oudercontact",
		status: "live"
	},
	{
		id: "punten",
		label: "Punten",
		status: "live"
	},
	{
		id: "rapporten",
		label: "Rapporten",
		status: "live"
	},
	{
		id: "zorg",
		label: "Zorg",
		status: "live"
	}
];
var jumpTargets = [
	{
		href: "#mededelingen",
		label: "Mededelingen"
	},
	{
		href: "#weekkalender",
		label: "Weekkalender"
	},
	{
		href: "#activiteiten",
		label: "Activiteiten en schoolkalender"
	},
	{
		href: "#evacuatie",
		label: "Aandachtspunten evacuatie"
	},
	{
		href: "#sharepoint",
		label: "SharePoint"
	},
	{
		href: "#uitstappen",
		label: "Uitstappen"
	}
];
/** Onderdelen die een leerkracht in de balk mag vastzetten. Start blijft altijd staan. */
var pinChoices = [
	"berichten",
	"planner",
	"afwezigheden",
	"punten",
	"rapporten",
	"zorg",
	"oudercontact",
	"vakken"
];
var teacherPins = [
	"berichten",
	"planner",
	"afwezigheden"
];
var studentPins = [
	"berichten",
	"planner",
	"punten"
];
var parentPins = [
	"berichten",
	"punten",
	"oudercontact"
];
var staffChrome = {
	name: "Angio Cappelle",
	initials: "AC",
	unreadMessages: 2,
	notifications: 335
};
//#endregion
export { staffChrome as a, primaryModules as i, parentPins as n, studentPins as o, pinChoices as r, teacherPins as s, jumpTargets as t };
