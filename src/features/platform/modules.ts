export type ModuleStatus = "live" | "planned";

export type PlatformModule = {
  id: string;
  label: string;
  status: ModuleStatus;
  badge?: "messages";
  menu?: "jump" | "courses" | "links";
};

/** Topbar, in de volgorde van het na-inlogscherm. Geplande modules krijgen later een eigen route. */
export const primaryModules: PlatformModule[] = [
  { id: "start", label: "Start", status: "live" },
  { id: "vakken", label: "Vakken", status: "live", menu: "courses" },
  { id: "links", label: "Links", status: "live", menu: "links" },
  { id: "afwezigheden", label: "Afwezigheden", status: "live" },
  { id: "berichten", label: "Berichten", status: "live", badge: "messages" },
  { id: "planner", label: "Agenda", status: "live" },
  { id: "oudercontact", label: "Oudercontact", status: "live" },
  { id: "punten", label: "Punten", status: "live" },
  { id: "rapporten", label: "Rapporten", status: "live" },
  { id: "reservaties", label: "Reservaties", status: "live" },
  { id: "zorg", label: "Zorg", status: "live" },
];

export const jumpTargets = [
  { href: "#mededelingen", label: "Mededelingen" },
  { href: "#weekkalender", label: "Weekkalender" },
  { href: "#activiteiten", label: "Activiteiten en schoolkalender" },
  { href: "#evacuatie", label: "Aandachtspunten evacuatie" },
  { href: "#sharepoint", label: "SharePoint" },
  { href: "#uitstappen", label: "Uitstappen" },
] as const;

/** Onderdelen die een leerkracht in de balk mag vastzetten. Start blijft altijd staan. */
export const pinChoices = ["berichten", "planner", "afwezigheden", "punten", "rapporten", "reservaties", "zorg", "oudercontact", "vakken"] as const;

export const teacherPins = ["berichten", "planner", "afwezigheden"] as const;
export const studentPins = ["berichten", "planner", "punten"] as const;
export const parentPins = ["berichten", "punten", "oudercontact"] as const;
export const staffChrome = {
  name: "Angio Cappelle",
  initials: "AC",
  unreadMessages: 2,
  notifications: 335,
};
