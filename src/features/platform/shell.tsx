import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Link, useRouterState } from "@tanstack/react-router";
import { Archive, Bell, BookOpen, Calculator, CalendarDays, ChevronDown, CircleHelp, ClipboardCheck, FileText, FolderOpen, GraduationCap, HeartHandshake, House, Link2, LogOut, Mail, Megaphone, Menu, MessagesSquare, Monitor, MoreHorizontal, Search, Settings, Target, UserPlus, UserRound, Users } from "lucide-react";
import { useEffect, useMemo, useState, useContext, createContext, type ReactNode } from "react";
import { jumpTargets, pinChoices, primaryModules } from "@/features/platform/modules";
import { getNavBar, saveNavPins } from "@/features/platform/nav-api";
import { getSchoolSwitches } from "@/features/school/switches";
import type { StartDashboard } from "@/features/start/types";
import { getMyCourses } from "@/features/courses/api";
import type { CourseCard } from "@/features/courses/types";
import { getUnreadCount } from "@/features/messages/api";
import { guideAudience, visibleChapters, chapterAnchor, audienceLabel, type GuideAudience } from "@/features/guide/chapters";
import { getNotices, type NoticeItem } from "@/features/platform/notices";
import { clearView, getViewState, setView } from "@/features/preview/api";
import { getFamilySwitch } from "@/features/profile/api";
import { rememberChild, rememberedChild } from "@/features/profile/child";
import { UserButton } from "@/lib/auth/gates";
import { MfaGate } from "@/features/mfa/gate";
import { useMicrosoftPlaces } from "@/features/microsoft/places";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

const navIcon: Record<string, typeof House> = {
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
  admin: Settings,
};

function NavGlyph({ id, className = "size-4" }: { id: string; className?: string }) {
  const Icon = navIcon[id];
  if (!Icon) return null;
  return <Icon className={`${className} shrink-0`} aria-hidden />;
}

const navButton =
  "inline-flex h-10 shrink-0 items-center gap-1 rounded-xl px-2.5 text-sm font-medium text-ink hover:bg-chip focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihh-blue";

const menuContent =
  "z-50 min-w-56 rounded-2xl border border-line bg-surface p-1 text-ink shadow-card";

const menuItem =
  "flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm outline-none data-[highlighted]:bg-ihh-blue-soft";

type Hit = { id: string; title: string; detail: string; href: string };

const ShellContext = createContext(false);
let sharedBoard: StartDashboard | undefined;
const boardListeners = new Set<() => void>();

function rememberBoard(data?: StartDashboard) {
  if (!data || data === sharedBoard) return;
  sharedBoard = data;
  boardListeners.forEach((listen) => listen());
}

function useSharedBoard(own?: StartDashboard): StartDashboard | undefined {
  const [board, setBoard] = useState(own ?? sharedBoard);
  useEffect(() => {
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

function barePath(path: string): boolean {
  const here = path.replace(/\/$/, "") || "/";
  return here === "/login" || here === "/aanvraag" || here.startsWith("/toets/");
}

function searchHits(data: StartDashboard | undefined, query: string, path: string, staff: boolean, audience: GuideAudience | null, admin: boolean): Hit[] {
  const needle = query.trim().toLowerCase();
  const pages: Hit[] = [
    { id: "start", title: "Start", detail: "Na het aanmelden", href: "/" },
    { id: "berichten", title: "Berichten", detail: "Postvak", href: "/berichten" },
    { id: "planner", title: "Agenda", detail: "Lessen, taken en toetsen", href: "/planner" },
    { id: "oudercontact", title: "Oudercontact", detail: "Zelf een uur kiezen", href: "/oudercontact" },
    { id: "punten", title: "Punten", detail: "Resultaten", href: "/punten" },
    { id: "rapporten", title: "Rapporten", detail: "Commentaar en afdrukken", href: "/rapporten" },
    ...(staff ? [{ id: "reservaties", title: "Reservaties", detail: "Lokalen, karren en ICT", href: "/reservaties" }] : []),
    { id: "afwezigheden", title: "Afwezigheden", detail: "Aanwezig, te laat of afwezig", href: "/afwezigheden" },
    { id: "zorg", title: "Zorg", detail: "Leerlingvolgsysteem", href: "/zorg" },
    { id: "vakken", title: "Vakken", detail: "Lesmateriaal en opdrachten", href: "/vakken" },
    { id: "mijn-vakken", title: "Klassen en collega's", detail: "Klassen en collega's bij je vak", href: "/mijn-vakken" },
    ...(staff ? [{ id: "leerplandoelen", title: "Leerplandoelen", detail: "Doelen per vak en lesfiches", href: "/leerplandoelen" }] : []),
    { id: "handleiding", title: "Handleiding", detail: audience === "ouder" ? "Voor ouders" : audience === "leerkracht" ? "Voor leerkrachten" : audience === "leerling" ? "Voor leerlingen" : "Meld je aan", href: "/handleiding" },
    ...(audience === "leerkracht" ? [{ id: "handleiding-volledig", title: "Uitgebreide handleiding", detail: admin ? "Leerkracht en beheer" : "Alles voor leerkrachten", href: "/handleiding#uitgebreid" }] : []),
    { id: "archief", title: "Vorig schooljaar", detail: "Een afgesloten jaar bekijken", href: "/vorig-jaar" },
    { id: "profiel", title: "Profiel", detail: "Account en beheer", href: "/profiel" },
    { id: "rekentoestel", title: "Rekentoestel", detail: "Rekenen, grafieken en statistiek", href: "/rekentoestel" },
  ];
  const chapters: Hit[] = audience
    ? visibleChapters(audience, admin).map((chapter) => ({
      id: chapterAnchor(audience, chapter.id),
      title: chapter.title,
      detail: `Handleiding ${audienceLabel[audience].toLowerCase()}`,
      href: `/handleiding#${chapterAnchor(audience, chapter.id)}`,
    }))
    : [];
  const jumps: Hit[] = jumpTargets.map((target) => ({
    id: target.href,
    title: target.label,
    detail: "Op de startpagina",
    href: `${path === "/" ? "" : "/"}${target.href}`,
  }));
  const pool = [...pages, ...chapters, ...jumps];
  if (!needle) return pool.slice(0, 8);
  const hits = pool.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(needle));
  if (data) {
    for (const notice of data.notices) {
      const blob = `${notice.title} ${notice.body}`.toLowerCase();
      if (blob.includes(needle)) hits.push({ id: notice.id, title: notice.title, detail: "Mededeling", href: `/#${notice.id}` });
    }
  }
  return hits.slice(0, 12);
}

export function PlatformShell({ data, children }: { data?: StartDashboard; children: ReactNode }) {
  const hosted = useContext(ShellContext);
  const path = useRouterState({ select: (state) => state.location.pathname });
  const board = useSharedBoard(data);
  const [viewing, setViewing] = useState<{ kind: "student" | "teacher" | "parent"; name: string; detail: string } | null>(null);
  const signedIn = useCurrentUserState();
  useEffect(() => {
    if (hosted || !signedIn.user) return;
    getViewState().then((state) => setViewing(state.viewing)).catch(() => setViewing(null));
  }, [hosted, signedIn.user?.id]);
  if (hosted || barePath(path)) return <>{children}</>;
  return (
    <ShellContext.Provider value={true}>
    <div className="min-h-screen max-w-full bg-page pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0">
      <MfaGate
        chrome={
          <>
            {viewing ? (
              <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-2 bg-ihh-orange px-3 py-3 text-sm text-white">
                <p>
                  <span className="font-semibold">Meekijken als {viewing.kind === "student" ? "leerling" : viewing.kind === "parent" ? "ouder" : "leerkracht"}</span>
                  {" · "}
                  {viewing.name}
                  {viewing.detail ? ` · ${viewing.detail}` : ""}. Het postvak blijft van jou.
                </p>
                <button type="button" className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-ihh-orange-ink" onClick={() => { clearView().then(() => window.location.assign("/profiel")); }}>Stoppen en terug naar mijn account</button>
              </div>
            ) : null}
            <header className="sticky top-0 z-30 border-b border-line bg-surface text-ink">
              <div className="flex h-16 items-center gap-1 px-3 sm:px-5">
                <Link to="/" aria-label="Klopt" className="mr-3 shrink-0 text-2xl font-semibold tracking-tight text-ihh-blue">
                  Klopt
                </Link>
                <nav className="hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto lg:flex" aria-label="Hoofdmenu">
                  <Bar data={board} path={path} />
                </nav>
                <div className="ml-auto flex shrink-0 items-center gap-0.5">
                  <ToolButtons data={board} path={path} viewing={viewing} />
                </div>
              </div>
              <FamilySwitch viewingParent={viewing?.kind === "parent"} />
            </header>
            <BottomBar path={path} />
          </>
        }
      >
        <div className="min-w-0 max-w-full">{children}</div>
      </MfaGate>
    </div>
    </ShellContext.Provider>
  );
}

function FamilySwitch({ viewingParent }: { viewingParent: boolean }) {
  const { user } = useCurrentUserState();
  const [children, setChildren] = useState<{ id: string; name: string; className: string | null; guardianId: string }[]>([]);
  const [active, setActive] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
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
  return (
    <div className="flex items-center gap-2 overflow-x-auto border-t border-line px-3 py-2">
      <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-muted">Kind</span>
      {children.map((child) => (
        <button
          key={child.id}
          type="button"
          disabled={busy}
          onClick={() => {
            if (child.id === active) return;
            setBusy(true);
            rememberChild(child.id);
            const next = viewingParent && child.guardianId
              ? setView({ data: { kind: "parent", id: child.guardianId } })
              : Promise.resolve();
            next.then(() => window.location.reload()).catch(() => setBusy(false));
          }}
          className={`h-9 shrink-0 rounded-full px-3 text-sm font-semibold ${child.id === active ? "bg-ihh-blue text-on-primary" : "bg-chip text-ink"}`}
        >
          {child.name}{child.className ? ` · ${child.className}` : ""}
        </button>
      ))}
    </div>
  );
}

function ProfileBubble({ path, viewing }: { path: string; viewing: { name: string } | null }) {
  const { user } = useCurrentUserState();
  if (!user) {
    return (
      <a href="/api/microsoft/start" className="inline-flex h-10 items-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary">Aanmelden met Outlook</a>
    );
  }
  const name = viewing?.name || user?.displayName || user?.primaryEmail || "";
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "·";
  return (
    <Link to="/profiel" aria-label={viewing ? `Je bekijkt ${name}` : "Profiel"} title={name} className={`inline-flex h-10 items-center gap-2 rounded-full pr-2 pl-1 text-sm font-medium text-ink hover:bg-chip ${path.startsWith("/profiel") ? "bg-chip" : ""}`}>
      <span className={`flex size-8 items-center justify-center rounded-full text-xs font-semibold ${viewing ? "bg-ihh-orange text-ink" : "bg-chip text-ihh-blue"}`}>{initials}</span>
      <span className="hidden max-w-[14rem] truncate md:inline">{viewing ? name : "Instituut Heilig Hart"}</span>
      <ChevronDown className="hidden size-4 text-muted md:block" aria-hidden />
    </Link>
  );
}

function BottomBar({ path }: { path: string }) {
  const items = ["start", "planner", "punten", "berichten"] as const;
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    function sync(event: Event) {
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
  return (
    <nav className={`fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ihh-blue text-on-primary lg:hidden ${typing ? "hidden" : ""}`} style={{ paddingBottom: "env(safe-area-inset-bottom)" }} aria-label="Snelmenu">
      <div className="flex h-16 items-stretch">
        {items.map((id) => <ModuleLink key={id} id={id} path={path} bottom />)}
        <MoreSheet path={path} />
      </div>
    </nav>
  );
}

function MoreSheet({ path }: { path: string }) {
  const { user, isPending } = useCurrentUserState();
  const cached = readNavSnap();
  const [contact, setContact] = useState(cached?.contact ?? true);
  const [desk, setDesk] = useState(cached?.desk ?? false);
  const [canPin, setCanPin] = useState(cached?.canPin ?? false);
  const [staff, setStaff] = useState(cached?.staff ?? false);
  const [calcOn, setCalcOn] = useState(false);
  useEffect(() => {
    if (isPending || !user) return;
    getNavBar().then((bar) => {
      setContact(bar.contact);
      setDesk(bar.desk);
      setCanPin(bar.canPin);
      setStaff(bar.staff);
    }).catch(() => undefined);
    getSchoolSwitches().then((next) => setCalcOn(next.calculator)).catch(() => setCalcOn(false));
  }, [user?.id, isPending]);
  const moreActive = ["/vakken", "/vak/", "/afwezigheden", "/rapporten", "/reservaties", "/zorg", "/oudercontact", "/admin", "/profiel", "/handleiding", "/mijn-vakken", "/leerplandoelen", "/rekentoestel"].some((item) => path === item || path.startsWith(item));
  const extra = ["vakken", "afwezigheden", "rapporten", ...(staff ? ["reservaties"] : []), "zorg", ...(contact ? ["oudercontact"] : [])];
  const places = useMicrosoftPlaces();
  return (
    <Dialog.Root>
      <Dialog.Trigger className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[12px] font-semibold ${moreActive ? "text-white" : "text-on-primary/70"}`} aria-label="Meer">
        {moreActive ? <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-ihh-orange" /> : null}
        <MoreHorizontal className="size-5" aria-hidden />
        Meer
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[min(32rem,85dvh)] overflow-y-auto rounded-t-3xl bg-surface px-3 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink shadow-card">
          <Dialog.Title className="px-2 text-base font-semibold">Meer</Dialog.Title>
          <Dialog.Description className="sr-only">De rest van de schoolpagina's.</Dialog.Description>
          <div className="mt-2 flex flex-col">
            {extra.map((id) => (
              <Dialog.Close key={id} asChild>
                <ModuleLink id={id} path={path} sheet />
              </Dialog.Close>
            ))}
            {canPin ? (
              <Dialog.Close asChild>
                <Link to="/mijn-vakken" className={`flex h-12 items-center gap-3 rounded-xl px-3 text-base ${path.startsWith("/mijn-vakken") ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}`}><Users className="size-5 shrink-0 text-ihh-blue" aria-hidden />Klassen en collega's</Link>
              </Dialog.Close>
            ) : null}
            {staff ? (
              <Dialog.Close asChild>
                <Link to="/leerplandoelen" className={`flex h-12 items-center gap-3 rounded-xl px-3 text-base ${path.startsWith("/leerplandoelen") ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}`}><Target className="size-5 shrink-0 text-ihh-blue" aria-hidden />Leerplandoelen</Link>
              </Dialog.Close>
            ) : null}
            {desk ? (
              <Dialog.Close asChild>
                <Link to="/admin/$tab" params={{ tab: "aanvragen" }} className="flex h-12 items-center gap-3 rounded-xl px-3 text-base"><UserPlus className="size-5 shrink-0 text-ihh-blue" aria-hidden />Nieuwe aanmeldingen</Link>
              </Dialog.Close>
            ) : null}
            {desk ? (
              <Dialog.Close asChild>
                <Link to="/admin/$tab" params={{ tab: "leerlingen" }} className={`flex h-12 items-center gap-3 rounded-xl px-3 text-base font-semibold ${path.startsWith("/admin") ? "bg-ihh-blue-soft text-ihh-blue" : "text-ihh-blue"}`}><Settings className="size-5 shrink-0" aria-hidden />Administratie</Link>
              </Dialog.Close>
            ) : null}
            {calcOn && !(contact && !staff) ? (
              <Dialog.Close asChild>
                <Link to="/rekentoestel" className={`flex h-12 items-center gap-3 rounded-xl px-3 text-base ${path.startsWith("/rekentoestel") ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}`}><Calculator className="size-5 shrink-0 text-ihh-blue" aria-hidden />Rekentoestel</Link>
              </Dialog.Close>
            ) : null}
            <Dialog.Close asChild>
              <Link to="/profiel" className="flex h-12 items-center gap-3 rounded-xl px-3 text-base"><UserRound className="size-5 shrink-0 text-ihh-blue" aria-hidden />Profiel</Link>
            </Dialog.Close>
            <Dialog.Close asChild>
              <Link to="/handleiding" className="flex h-12 items-center gap-3 rounded-xl px-3 text-base"><CircleHelp className="size-5 shrink-0 text-ihh-blue" aria-hidden />Handleiding</Link>
            </Dialog.Close>
            {places.sharepoint ? (
              <a href={places.sharepoint} target="_blank" rel="noreferrer" className="flex h-12 items-center gap-3 rounded-xl px-3 text-base font-semibold text-ihh-blue"><FolderOpen className="size-5 shrink-0" aria-hidden />SharePoint</a>
            ) : null}
            {places.teams ? (
              <a href={places.teams} target="_blank" rel="noreferrer" className="flex h-12 items-center gap-3 rounded-xl px-3 text-base font-semibold text-ihh-blue"><MessagesSquare className="size-5 shrink-0" aria-hidden />Teams</a>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function moduleLabel(id: string): string {
  return primaryModules.find((item) => item.id === id)?.label ?? id;
}

type NavSnap = { pins: string[]; canPin: boolean; contact: boolean; desk: boolean; staff: boolean };
let navSnap: NavSnap | null = null;
const navKey = "klopt-nav";

function readNavSnap(): NavSnap | null {
  if (navSnap) return navSnap;
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(navKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as NavSnap;
    if (!parsed || !Array.isArray(parsed.pins)) return null;
    navSnap = { pins: parsed.pins.filter((id) => typeof id === "string"), canPin: Boolean(parsed.canPin), contact: Boolean(parsed.contact), desk: Boolean(parsed.desk), staff: parsed.staff === true };
    return navSnap;
  } catch {
    return null;
  }
}

function writeNavSnap(next: NavSnap) {
  navSnap = next;
  try {
    sessionStorage.setItem(navKey, JSON.stringify(next));
  } catch {
    /* de balk mag ook zonder geheugen blijven staan */
  }
}

function Bar({ data, path }: { data?: StartDashboard; path: string }) {
  const { user, isPending } = useCurrentUserState();
  const cached = readNavSnap();
  const [pins, setPins] = useState<string[]>(cached?.pins ?? []);
  const [canPin, setCanPin] = useState(cached?.canPin ?? false);
  const [contact, setContact] = useState(cached?.contact ?? true);
  const [desk, setDesk] = useState(cached?.desk ?? false);
  const [staff, setStaff] = useState(cached?.staff ?? false);
  useEffect(() => {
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
      const next = { pins: bar.pins, canPin: bar.canPin, contact: bar.contact, desk: bar.desk, staff: bar.staff };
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
  return (
    <>
      <ModuleLink id="start" path={path} />
      <CoursesMenu path={path} canPin={canPin} staff={staff} />
      <ModuleLink id="berichten" path={path} />
      {user && !canPin && pins.includes("punten") ? <ModuleLink id="punten" path={path} /> : null}
      <ModuleLink id="planner" path={path} />
      <MainMenu data={data} path={path} pins={pins} canPin={canPin} contact={contact} desk={desk} staff={staff} onPins={setPins} />
    </>
  );
}

function ModuleLink({ id, path, compact = false, inMenu = false, bottom = false, sheet = false }: { id: string; path: string; compact?: boolean; inMenu?: boolean; bottom?: boolean; sheet?: boolean }) {
  const label = id === "planner" && !inMenu ? "Agenda" : moduleLabel(id);
  const active = id === "start" ? path === "/" : id === "vakken" ? path.startsWith("/vakken") || path.startsWith("/vak/") : path.startsWith(`/${id}`);
  const bare = !bottom && !sheet && !inMenu;
  const className = bottom
    ? `relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[12px] font-semibold ${active ? "text-white" : "text-on-primary/70"}`
    : sheet
      ? `flex h-12 items-center gap-3 rounded-xl px-3 text-base ${active ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : ""}`
      : inMenu ? `${menuItem} ${active ? "bg-ihh-blue-soft" : ""}` : `relative inline-flex h-16 items-center px-3 text-sm font-semibold ${active ? "text-ihh-blue" : "text-ink/75 hover:text-ink"}`;
  const inner = (
    <>
      {bare && active ? <span className="absolute inset-x-2 bottom-0 h-0.5 bg-ihh-blue" /> : null}
      {bottom && active ? <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-ihh-orange" /> : null}
      {bare ? null : (
      <span className="relative">
        <NavGlyph id={id} className={bottom || sheet ? "size-5" : "size-4"} />
        {id === "berichten" && bottom ? <span className="absolute -top-2 -right-3"><MessageCount path={path} /></span> : null}
      </span>
      )}
      <span className={compact && !inMenu && !bottom ? "hidden sm:inline" : "max-w-full truncate"}>{label}</span>
      {id === "berichten" && !inMenu && !bottom ? <MessageCount path={path} /> : null}
    </>
  );
  if (id === "start") return <Link to="/" className={className}>{inner}</Link>;
  if (id === "berichten") return <Link to="/berichten" className={className}>{inner}</Link>;
  if (id === "planner") return <Link to="/planner" className={className}>{inner}</Link>;
  if (id === "oudercontact") return <Link to="/oudercontact" className={className}>{inner}</Link>;
  if (id === "punten") return <Link to="/punten" search={{ klas: "", vak: "" }} className={className}>{inner}</Link>;
  if (id === "rapporten") return <Link to="/rapporten" search={{ period: "", classes: "", afdruk: "" }} className={className}>{inner}</Link>;
  if (id === "reservaties") return <Link to="/reservaties" className={className}>{inner}</Link>;
  if (id === "zorg") return <Link to="/zorg" className={className}>{inner}</Link>;
  if (id === "afwezigheden") return <Link to="/afwezigheden" search={{ slot: "", date: "" }} className={className}>{inner}</Link>;
  if (id === "vakken") return <Link to="/vakken" className={className}>{inner}</Link>;
  return null;
}

function MainMenu({
  data,
  path,
  pins,
  canPin,
  contact,
  desk,
  staff,
  onPins,
}: {
  data?: StartDashboard;
  path: string;
  pins: string[];
  canPin: boolean;
  contact: boolean;
  desk: boolean;
  staff: boolean;
  onPins: (pins: string[]) => void;
}) {
  const [note, setNote] = useState<string | null>(null);
  const links = (data?.links ?? []).filter((link): link is typeof link & { url: string } => Boolean(link.showInMenu && link.url));
  const places = useMicrosoftPlaces();
  const daily = ["berichten", "planner", "afwezigheden", "punten", ...(staff ? ["reservaties"] : [])];

  function toggle(id: string) {
    const next = pins.includes(id) ? pins.filter((item) => item !== id) : [...pins, id];
    setNote(null);
    const previous = pins;
    onPins(next);
    saveNavPins({ data: { pins: next } }).catch(() => {
      onPins(previous);
      setNote("Bewaren lukte niet.");
    });
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={navButton}>
        <Menu className="size-4" aria-hidden />
        Menu
        <ChevronDown className="size-3.5 opacity-80" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className={`${menuContent} max-h-[min(32rem,70vh)] w-80 overflow-y-auto`} sideOffset={8} align="start">
          <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-muted uppercase">Dagelijks</p>
          {desk ? (
            <DropdownMenu.Item asChild>
              <Link to="/admin/$tab" params={{ tab: "leerlingen" }} className={`${menuItem} ${path.startsWith("/admin") ? "bg-ihh-blue-soft" : ""}`}>
                <Settings className="size-4 shrink-0 text-ihh-blue" aria-hidden />
                Administratie
              </Link>
            </DropdownMenu.Item>
          ) : null}
          <div className="grid grid-cols-2 gap-0.5 px-1">
            <DropdownMenu.Item asChild><ModuleLink id="start" path={path} inMenu /></DropdownMenu.Item>
            {daily.map((id) => <DropdownMenu.Item key={id} asChild><ModuleLink id={id} path={path} inMenu /></DropdownMenu.Item>)}
            {["rapporten", "zorg", "oudercontact"].filter((id) => id !== "oudercontact" || contact).map((id) => <DropdownMenu.Item key={id} asChild><ModuleLink id={id} path={path} inMenu /></DropdownMenu.Item>)}
          </div>
          {staff ? (
            <DropdownMenu.Item asChild>
              <Link to="/leerplandoelen" className={`${menuItem} ${path.startsWith("/leerplandoelen") ? "bg-ihh-blue-soft" : ""}`}><Target className="size-4 shrink-0 text-ihh-blue" aria-hidden />Leerplandoelen</Link>
            </DropdownMenu.Item>
          ) : null}
          {places.sharepoint || places.teams ? (
            <>
              <p className="px-3 pt-3 pb-1 text-xs font-semibold tracking-wide text-muted uppercase">Microsoft 365</p>
              {places.sharepoint ? (
                <DropdownMenu.Item asChild>
                  <a className={menuItem} href={places.sharepoint} target="_blank" rel="noreferrer"><FolderOpen className="size-4 shrink-0 text-ihh-blue" aria-hidden />SharePoint</a>
                </DropdownMenu.Item>
              ) : null}
              {places.teams ? (
                <DropdownMenu.Item asChild>
                  <a className={menuItem} href={places.teams} target="_blank" rel="noreferrer"><MessagesSquare className="size-4 shrink-0 text-ihh-blue" aria-hidden />Teams</a>
                </DropdownMenu.Item>
              ) : null}
            </>
          ) : null}
          {links.length > 0 ? (
            <>
              <p className="px-3 pt-3 pb-1 text-xs font-semibold tracking-wide text-muted uppercase">Links</p>
              {links.map((link) => (
                <DropdownMenu.Item key={link.id} asChild>
                  <a className={menuItem} href={link.url} target="_blank" rel="noreferrer">
                    <Link2 className="size-4 shrink-0 text-ihh-blue" aria-hidden />
                    {link.label}
                  </a>
                </DropdownMenu.Item>
              ))}
            </>
          ) : null}
          {canPin ? (
            <div className="mt-2 border-t border-line px-3 py-3">
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">Vast in de balk</p>
              <p className="mt-1 text-xs text-muted">Vink aan wat in de balk blijft. Start blijft altijd staan.</p>
              <ul className="mt-2 flex flex-col gap-1">
                {pinChoices.filter((id) => (id !== "oudercontact" || contact) && (id !== "reservaties" || staff)).map((id) => (
                  <li key={id}>
                    <label
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-sm hover:bg-ihh-blue-soft"
                      onPointerDown={(event) => event.preventDefault()}
                    >
                      <input type="checkbox" checked={pins.includes(id)} onChange={() => toggle(id)} />
                      <NavGlyph id={id} />
                      {moduleLabel(id)}
                    </label>
                  </li>
                ))}
              </ul>
              {note ? <p className="mt-2 text-xs text-ihh-orange">{note}</p> : null}
            </div>
          ) : null}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function CoursesMenu({ path, canPin, staff }: { path: string; canPin: boolean; staff: boolean }) {
  const { user } = useCurrentUserState();
  const [courses, setCourses] = useState<CourseCard[] | null>(null);
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (!user) return;
    getMyCourses().then(setCourses).catch(() => setCourses([]));
  }, [user?.id]);
  const needle = query.trim().toLowerCase();
  const list = (courses ?? []).filter((course) => `${course.name} ${course.groupLabel}`.toLowerCase().includes(needle));
  const active = path.startsWith("/vak");
  return (
    <DropdownMenu.Root onOpenChange={() => setQuery("")}>
      <DropdownMenu.Trigger className={`relative inline-flex h-16 items-center gap-1 px-3 text-sm font-semibold ${active ? "text-ihh-blue" : "text-ink/75 hover:text-ink"}`}>
        {active ? <span className="absolute inset-x-2 bottom-0 h-0.5 bg-ihh-blue" /> : null}
        <span>Vakken</span>
        <ChevronDown className="size-3.5 opacity-70" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className={`${menuContent} w-80`} sideOffset={8} align="start">
          <div className="px-2 pt-2" onPointerDown={(event) => event.stopPropagation()}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.stopPropagation()}
              placeholder="Naam of vak"
              className="h-10 w-full rounded-xl border border-line px-3 text-sm focus:border-ihh-blue focus:outline-none"
            />
            {needle ? <p className="px-1 pt-1 text-xs text-muted">{list.length} resultaten</p> : null}
          </div>
          <div className="mt-1 max-h-80 overflow-y-auto">
            {list.length === 0 ? <p className="px-3 py-3 text-sm text-muted">{courses ? "Geen vak met die naam." : "Vakken laden…"}</p> : list.map((course) => (
              <DropdownMenu.Item key={course.id} asChild>
                <Link to="/vak/$courseId" params={{ courseId: course.id }} className={menuItem}>
                  <BookOpen className="size-4 shrink-0 text-ihh-blue" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{course.name}</span>
                  <span className="shrink-0 text-xs text-muted">{course.groupLabel}</span>
                </Link>
              </DropdownMenu.Item>
            ))}
          </div>
          <div className="mt-1 border-t border-line p-1">
            <DropdownMenu.Item asChild>
              <Link to="/vakken" className={menuItem}><BookOpen className="size-4 shrink-0 text-ihh-blue" aria-hidden />Alle vakken</Link>
            </DropdownMenu.Item>
            {canPin ? (
              <DropdownMenu.Item asChild>
                <Link to="/mijn-vakken" className={menuItem}>Klassen en collega's</Link>
              </DropdownMenu.Item>
            ) : null}
            {staff ? (
              <DropdownMenu.Item asChild>
                <Link to="/leerplandoelen" className={menuItem}>Leerplandoelen</Link>
              </DropdownMenu.Item>
            ) : null}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function ToolButtons({ data, path, viewing }: { data?: StartDashboard; path: string; viewing: { name: string } | null }) {
  return (
    <>
      <CalcLink path={path} />
      <AdminMark />
      <Notices />
      <SearchDialog data={data} path={path} />
      <Link to="/handleiding" className={`${navButton} hidden px-2 sm:inline-flex`} aria-label="Handleiding">
        <CircleHelp className="size-4" aria-hidden />
      </Link>
      <AccountMenu />
      <ProfileBubble path={path} viewing={viewing} />
    </>
  );
}

function CalcLink({ path }: { path: string }) {
  const { user, isPending } = useCurrentUserState();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (isPending || !user) {
      setShow(false);
      return;
    }
    Promise.all([getNavBar(), getSchoolSwitches()])
      .then(([bar, switches]) => setShow(switches.calculator && !(bar.contact && !bar.staff)))
      .catch(() => setShow(false));
  }, [user?.id, isPending]);
  if (!show) return null;
  const active = path.startsWith("/rekentoestel");
  return (
    <Link to="/rekentoestel" className={`${navButton} px-2 ${active ? "bg-ihh-blue-soft text-ihh-blue" : ""}`} aria-label="Rekentoestel" aria-current={active ? "page" : undefined}>
      <Calculator className="size-4" aria-hidden />
      <span className="hidden sm:inline">Rekentoestel</span>
    </Link>
  );
}

function AdminMark() {
  const { user, isPending } = useCurrentUserState();
  const [desk, setDesk] = useState(false);
  useEffect(() => {
    if (isPending || !user) return;
    getNavBar().then((bar) => setDesk(bar.desk)).catch(() => setDesk(false));
  }, [user?.id, isPending]);
  if (!desk) return null;
  return <Link to="/admin/$tab" params={{ tab: "leerlingen" }} className={`${navButton} hidden sm:inline-flex`}><Settings className="size-4" aria-hidden />Admin</Link>;
}

function Notices() {
  const { user } = useCurrentUserState();
  const [items, setItems] = useState<NoticeItem[]>([]);
  useEffect(() => {
    if (!user) return;
    getNotices().then(setItems).catch(() => setItems([]));
  }, [user?.id]);
  return (
    <Dialog.Root>
      <Dialog.Trigger className={`${navButton} relative px-2`} aria-label={`Meldingen, ${items.length} ongelezen`}>
        <Bell className="size-4" aria-hidden />
        {items.length > 0 ? (
          <span className="absolute -top-0.5 right-0">
            <Count value={items.length} />
          </span>
        ) : null}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30" />
        <Dialog.Content className="fixed top-16 right-3 z-50 w-[min(24rem,calc(100%-1.5rem))] rounded-3xl border border-line bg-surface p-4 text-ink shadow-card">
          <Dialog.Title className="text-base font-semibold">Meldingen</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted">Berichten, agenda en punten, zoals je ze in je profiel aanzet.</Dialog.Description>
          <ul className="mt-3 flex flex-col gap-1">
            {items.length === 0 ? <li className="text-sm text-muted">Geen meldingen.</li> : null}
            {items.map((item) => (
              <li key={item.id}>
                <Dialog.Close asChild>
                  <Link to={item.href} className="block rounded-xl px-3 py-2 hover:bg-ihh-blue-soft">
                    <span className="block text-sm font-semibold">{item.title}</span>
                    <span className="block text-sm text-muted">{item.detail}</span>
                  </Link>
                </Dialog.Close>
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function MessageCount({ path }: { path: string }) {
  const { user } = useCurrentUserState();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = () => {
      getUnreadCount()
        .then((value) => {
          if (active) setCount(value);
        })
        .catch(() => {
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
  return <Count value={count} />;
}

function Count({ value }: { value: number }) {
  return (
    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ihh-orange px-1 text-xs font-semibold text-ink">
      {value}
    </span>
  );
}

function SearchDialog({ data, path }: { data?: StartDashboard; path: string }) {
  const [query, setQuery] = useState("");
  const [contact, setContact] = useState(false);
  const [staff, setStaff] = useState(false);
  const [desk, setDesk] = useState(false);
  const [calcOn, setCalcOn] = useState(false);
  const { user, isPending } = useCurrentUserState();
  useEffect(() => {
    if (isPending) return;
    getSchoolSwitches().then((next) => setCalcOn(next.calculator)).catch(() => setCalcOn(false));
    if (!user) {
      setContact(false);
      setStaff(false);
      setDesk(false);
      return;
    }
    getNavBar().then((bar) => { setContact(bar.contact); setStaff(bar.staff); setDesk(bar.desk); }).catch(() => { setContact(false); setStaff(false); setDesk(false); });
  }, [user?.id, isPending]);
  const hits = useMemo(
    () => searchHits(data, query, path, staff, user ? guideAudience({ staff, contact }) : null, desk).filter((hit) => {
      if (!calcOn && (hit.id === "rekentoestel" || hit.href.startsWith("/rekentoestel"))) return false;
      return contact || (hit.id !== "oudercontact" && !hit.id.endsWith("-oudercontact") && hit.href !== "/oudercontact");
    }),
    [data, query, path, contact, staff, desk, calcOn, user?.id],
  );

  return (
    <Dialog.Root onOpenChange={() => setQuery("")}>
      <Dialog.Trigger className={`${navButton} px-2`} aria-label="Zoeken">
        <Search className="size-4" aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30" />
        <Dialog.Content className="fixed top-16 left-1/2 z-50 w-[min(32rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-4 text-ink shadow-card">
          <Dialog.Title className="text-base font-semibold">Zoeken</Dialog.Title>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Pagina, handleiding of mededeling"
            className="mt-3 h-11 w-full rounded-xl border border-line px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
            autoFocus
          />
          {query.trim() ? <p className="mt-2 text-xs text-muted">{hits.length} resultaten</p> : <p className="mt-2 text-xs text-muted">Zoek een pagina, de handleiding of een mededeling.</p>}
          <ul className="mt-3 flex max-h-80 flex-col gap-1 overflow-auto">
            {query.trim() && hits.length === 0 ? <li className="px-2 py-3 text-sm text-muted">Niets gevonden.</li> : null}
            {hits.map((hit) => (
              <li key={hit.id}>
                <Dialog.Close asChild>
                  <a href={hit.href} className="flex items-start gap-2 rounded-xl px-3 py-2 hover:bg-ihh-blue-soft">
                    {hit.detail === "Mededeling" ? <Megaphone className="mt-0.5 size-4 shrink-0 text-ihh-blue" aria-hidden /> : navIcon[hit.id] ? <NavGlyph id={hit.id} className="mt-0.5 size-4 text-ihh-blue" /> : <CircleHelp className="mt-0.5 size-4 shrink-0 text-ihh-blue" aria-hidden />}
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{hit.title}</span>
                      {hit.detail ? <span className="block text-sm text-muted">{hit.detail}</span> : null}
                    </span>
                  </a>
                </Dialog.Close>
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function AccountMenu() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={`${navButton} px-2`} aria-label="Account">
        <LogOut className="size-4" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className={menuContent} sideOffset={8} align="end">
          <DropdownMenu.Item asChild>
            <Link to="/profiel" className={menuItem}>
              Profiel
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link to="/handleiding" className={menuItem}>
              Handleiding
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link to="/vorig-jaar" className={menuItem}>
              Vorig schooljaar
            </Link>
          </DropdownMenu.Item>
          <div className="px-2 py-2">
            <UserButton />
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
