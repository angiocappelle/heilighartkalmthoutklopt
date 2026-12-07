import * as Dialog from "@radix-ui/react-dialog";
import { Bell, BookOpen, CalendarRange, FileText, FolderPlus, GraduationCap, House, KeyRound, Link2, Mail, Monitor, Pencil, ScrollText, Settings, Shield, Target, Trash2, Upload, UserPlus, UserRound, Users, Wrench } from "lucide-react";
import { HeadingMark } from "@/components/ui/heading";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { PlatformShell } from "@/features/platform/shell";
import {
  assignStudent,
  createClass,
  deleteClass,
  deleteStudent,
  getRoster,
  importStudents,
  saveStudent,
} from "@/features/students/api";
import { parseRosterFile, rosterDuplicateWarnings, rosterTemplate, type ParsedRoster } from "@/features/students/parse-roster";
import type { Roster, Student } from "@/features/students/types";
import { SchoolFiles } from "@/features/intake/panel";
import { NoticeSchoolPanel } from "@/features/profile/notice-center";
import { LeerkrachtenAdmin } from "@/features/teachers/admin-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { MfaReminder } from "@/features/mfa/gate";
import { MyProfile } from "@/features/profile/page";
import { DemoPanel } from "@/features/demo/panel";
import { getViewState } from "@/features/preview/api";
import { RapportAdmin, TitularissenAdmin } from "@/features/reports/admin";
import { SecurityPanel, ToolboxPanel } from "@/features/toolbox/panel";
import { StaffAccessPanel } from "@/features/admin/staff-panel";
import { MailGroupsAdmin } from "@/features/messages/groups";
import { YearPanel } from "@/features/years/panel";
import { LinksEditor } from "@/features/start/editor";
import { getStartDashboard } from "@/features/start/api";
import type { ExternalLink } from "@/features/start/types";
import { GuardianPicker } from "@/features/profile/guardians";
import { GoalsDesk } from "@/features/lessons/panel";
import { GradeBooksDesk } from "@/features/scores/books-desk";
import { JoinDesk } from "@/features/join/desk";
import { getAuditLog, type AuditLine } from "@/features/audit/api";
import { HelpNote } from "@/components/ui/help-note";
import { RoomsAdmin } from "@/features/reservations/page";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function ProfielPage() {
  const { isPending } = useCurrentUserState();

  return (
    <PlatformShell>
      {isPending ? (
        <ProfielSkeleton />
      ) : (
        <SignInGate fallback={<SignedOut />}>
          <MyProfile />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function SignedOut() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <HeadingMark icon={UserRound}>Profiel</HeadingMark>
      <p className="text-sm text-muted">Meld je aan. De administratie is alleen voor beheerders.</p>
      <div className="flex flex-col gap-2">
        <OutlookSignIn callbackURL="/profiel" />
      </div>
    </section>
  );
}

function ProfielSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="h-8 w-48 animate-pulse rounded-xl bg-chip" />
      <div className="mt-6 h-64 animate-pulse rounded-2xl bg-chip" />
    </div>
  );
}

const adminIcon = {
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
  audit: ScrollText,
} as const;

export const adminTabs = [
  { id: "schooljaar", label: "Schooljaar", group: "School en mensen" },
  { id: "titularissen", label: "Klassen en titularissen", group: "School en mensen" },
  { id: "aanvragen", label: "Aanmeldingen", group: "School en mensen" },
  { id: "leerlingen", label: "Leerlingen", group: "School en mensen" },
  { id: "leerkrachten", label: "Leerkrachten", group: "School en mensen" },
  { id: "ouders", label: "Ouders", group: "School en mensen" },
  { id: "start", label: "Startpagina", group: "Inhoud" },
  { id: "links", label: "Links", group: "Inhoud" },
  { id: "rapporten", label: "Rapportopmaak", group: "Inhoud" },
  { id: "puntenboeken", label: "Puntenboeken", group: "Inhoud" },
  { id: "groepen", label: "Mailgroepen", group: "Inhoud" },
  { id: "lokalen", label: "Lokalen", group: "Inhoud" },
  { id: "doelen", label: "Leerplankoppelingen", group: "Inhoud" },
  { id: "rechten", label: "Rechten", group: "Techniek en veiligheid" },
  { id: "beveiliging", label: "Beveiliging en 2FA", group: "Techniek en veiligheid" },
  { id: "meldingen", label: "Meldingen", group: "Techniek en veiligheid" },
  { id: "toolbox", label: "Toolbox-koppeling", group: "Techniek en veiligheid" },
  { id: "audit", label: "Auditlog", group: "Techniek en veiligheid" },
] as const;

export type AdminTab = (typeof adminTabs)[number]["id"];

function isAdminTab(value: string): value is AdminTab {
  return adminTabs.some((item) => item.id === value);
}

export function AdminRoutePage({ tab }: { tab: string }) {
  const { isPending } = useCurrentUserState();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    getViewState().then((state) => setAllowed(state.admin)).catch(() => setAllowed(false));
  }, []);
  return (
    <PlatformShell>
      {isPending || allowed === null ? (
        <ProfielSkeleton />
      ) : (
        <SignInGate fallback={<SignedOut />}>
          {allowed ? <AdminDesk tab={isAdminTab(tab) ? tab : null} /> : (
            <section className="mx-auto max-w-lg px-4 py-16">
              <HeadingMark icon={Settings}>Administratie</HeadingMark>
              <p className="mt-2 text-sm text-muted">Enkel voor beheerders.</p>
            </section>
          )}
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function AdminDesk({ tab }: { tab: AdminTab | null }) {
  const [tick, setTick] = useState(0);
  const navigate = useNavigate();
  const groups = ["School en mensen", "Inhoud", "Techniek en veiligheid"] as const;
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-5">
      <label className="flex flex-col gap-1 text-sm font-medium lg:hidden">
        Onderdeel
        <select
          value={tab ?? "leerlingen"}
          onChange={(event) => { void navigate({ to: "/admin/$tab", params: { tab: event.target.value } }); }}
          className="h-12 rounded-xl border border-line bg-surface px-3 font-normal"
        >
          {groups.map((group) => (
            <optgroup key={group} label={group}>
              {adminTabs.filter((item) => item.group === group).map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <aside className="hidden max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-y-contain rounded-2xl border border-line bg-surface p-2 shadow-soft lg:sticky lg:top-20 lg:block">
        <p className="px-2 pt-1 text-xs font-semibold tracking-wide text-muted uppercase">Administratie</p>
        {groups.map((group) => (
          <div key={group} className="mt-2">
            <p className="px-2 py-1 text-xs font-semibold text-ihh-blue">{group}</p>
            <nav className="flex flex-col" aria-label={group}>
              {adminTabs.filter((item) => item.group === group).map((item) => {
                const Icon = adminIcon[item.id];
                return (
                <Link key={item.id} to="/admin/$tab" params={{ tab: item.id }} aria-current={tab === item.id ? "page" : undefined} className={`flex items-center gap-2 rounded-xl px-2 py-2 text-sm ${tab === item.id ? "bg-ihh-blue font-semibold text-on-primary" : "hover:bg-ihh-blue-soft"}`}>
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {item.label}
                </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </aside>
      <div className="flex min-w-0 flex-col gap-4">
        <header>
          <HeadingMark icon={adminIcon[(tab ?? "leerlingen") as keyof typeof adminIcon] ?? Settings}>{adminTabs.find((item) => item.id === tab)?.label ?? "Administratie"}</HeadingMark>
          <Badge variant="blue">Beheerder</Badge>
        </header>
        <MfaReminder />
        {tab === null ? <p className="text-sm text-muted">Die bladzijde bestaat niet. Kies iets in het menu.</p> : null}
        {tab === "leerlingen" ? <DemoPanel onChanged={() => setTick((value) => value + 1)} /> : null}
        {tab === "leerlingen" ? <LeerlingenAdmin key={tick} /> : null}
        {tab === "aanvragen" ? <JoinDesk /> : null}
        {tab === "leerkrachten" ? <LeerkrachtenAdmin key={tick} /> : null}
        {tab === "titularissen" ? <TitularissenAdmin key={tick} /> : null}
        {tab === "rapporten" ? <RapportAdmin key={tick} /> : null}
        {tab === "puntenboeken" ? <GradeBooksDesk key={tick} /> : null}
        {tab === "schooljaar" ? <YearPanel /> : null}
        {tab === "links" ? <LinksAdmin key={tick} /> : null}
        {tab === "groepen" ? <MailGroupsAdmin key={tick} /> : null}
        {tab === "rechten" ? <StaffAccessPanel key={tick} /> : null}
        {tab === "toolbox" ? <ToolboxPanel /> : null}
        {tab === "beveiliging" ? <SecurityPanel /> : null}
        {tab === "meldingen" ? <NoticeSchoolPanel /> : null}
        {tab === "ouders" ? <OudersAdmin /> : null}
        {tab === "start" ? <StartAdmin /> : null}
        {tab === "lokalen" ? <RoomsAdmin /> : null}
        {tab === "doelen" ? <GoalsDesk /> : null}
        {tab === "audit" ? <AuditAdmin /> : null}
      </div>
    </div>
  );
}

function StartAdmin() {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="text-lg font-semibold">Startpagina</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">Mededelingen, de weekkalender en de kaarten pas je aan op de startpagina zelf, met het pennetje. Links beheer je hiernaast.</p>
      <Link to="/" className="mt-3 inline-flex h-10 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary">Naar de startpagina</Link>
    </section>
  );
}

function OudersAdmin() {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="text-lg font-semibold">Ouders</h2>
      <p className="mt-1 text-sm text-muted">Koppel tot drie ouders aan een leerling. Hetzelfde e-mailadres hoort bij alle broers en zussen, met één login. Een nieuwe ouder krijgt meteen een tijdelijk wachtwoord.</p>
      <GuardianPicker />
    </section>
  );
}

function AuditAdmin() {
  const [lines, setLines] = useState<AuditLine[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    getAuditLog().then(setLines).catch((caught) => setError(errorText(caught)));
  }, []);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="text-lg font-semibold">Auditlog</h2>
      <p className="mt-1 text-sm text-muted">Wie een punt, een afwezigheid, een zorgfiche, een wachtwoord of een meekijk-sessie wijzigde.</p>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {!lines ? <div className="mt-3 h-24 animate-pulse rounded-xl bg-chip" /> : lines.length === 0 ? <p className="mt-2 text-sm text-muted">Nog niets genoteerd.</p> : (
        <ul className="mt-3 flex flex-col gap-2">
          {lines.map((line) => (
            <li key={line.id} className="text-sm">
              <span className="font-medium">{line.actor}</span>
              <span className="text-muted"> · {line.area} · {new Date(line.at).toLocaleString("nl-BE")}</span>
              <span className="block text-muted">{line.action}{line.target ? ` · ${line.target}` : ""}{line.detail ? ` · ${line.detail}` : ""}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function LinksAdmin() {
  const [links, setLinks] = useState<ExternalLink[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  function load() {
    getStartDashboard().then((data) => setLinks(data.links)).catch((caught) => setError(errorText(caught)));
  }
  useEffect(() => { load(); }, []);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="text-lg font-semibold">Links</h2>
      <p className="mt-1 mb-4 max-w-2xl text-sm text-muted">Voeg een naam en een adres toe, of schrap een link. Aangevinkt staat die in het menu en op de startpagina. Een link die bij een kader hoort, schrap je niet hier: maak het adres leeg via het pennetje van dat kader.</p>
      {error ? <p className="mb-3 text-sm text-danger" role="alert">{error}</p> : null}
      {links ? <LinksEditor links={links} onSaved={load} /> : error ? null : <div className="h-40 animate-pulse rounded-2xl bg-chip" />}
    </section>
  );
}

function LeerlingenAdmin() {
  const [roster, setRoster] = useState<Roster | null>(null);
  const [selected, setSelected] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [classOpen, setClassOpen] = useState(false);
  const [className, setClassName] = useState("");
  const [studentOpen, setStudentOpen] = useState<Student | "new" | null>(null);
  const [importOpen, setImportOpen] = useState<ParsedRoster | null>(null);
  const [removeClass, setRemoveClass] = useState<string | null>(null);
  const [removeStudent, setRemoveStudent] = useState<Student | null>(null);
  const [poolQuery, setPoolQuery] = useState("");
  const [listQuery, setListQuery] = useState("");

  async function reload() {
    const next = await getRoster();
    setRoster(next);
    setSelected((current) => (current !== "all" && !next.classes.some((item) => item.id === current) ? "all" : current));
  }

  useEffect(() => {
    let active = true;
    getRoster()
      .then((next) => {
        if (active) setRoster(next);
      })
      .catch((caught) => {
        if (active) setError(errorText(caught));
      });
    return () => {
      active = false;
    };
  }, []);

  async function run(action: () => Promise<unknown>) {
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

  const listed = useMemo(() => {
    if (!roster) return [];
    const needle = listQuery.trim().toLowerCase();
    if (!needle) return roster.students;
    return roster.students.filter((student) =>
      `${student.firstName} ${student.lastName} ${student.className ?? ""} ${student.studentNumber} ${student.parents.map((parent) => `${parent.name} ${parent.email}`).join(" ")}`.toLowerCase().includes(needle),
    );
  }, [roster, listQuery]);
  const selectedClass = roster?.classes.find((item) => item.id === selected) ?? null;
  const inClass = roster?.students.filter((student) => student.classId === selected) ?? [];
  const pool = useMemo(() => {
    if (!roster || selected === "all") return [];
    const needle = poolQuery.trim().toLowerCase();
    return roster.students.filter((student) => {
      if (student.classId === selected) return false;
      const blob = `${student.firstName} ${student.lastName} ${student.className ?? ""}`.toLowerCase();
      return !needle || blob.includes(needle);
    });
  }, [roster, selected, poolQuery]);
  const importWarnings = importOpen ? rosterDuplicateWarnings(importOpen.rows) : [];

  return (
    <div className="flex flex-col gap-4">
      <SchoolFiles onDone={() => void reload()} />
      <HelpNote>
        <p>Maak eerst de klasmappen. Daarna zet je leerlingen erin, met de hand of via een bestand. Bij een leerling zie je ook de ouderprofielen.</p>
      </HelpNote>

      {error ? (
        <p className="rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      {!roster ? <ProfielSkeleton /> : null}

      {roster ? (
        <div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-soft lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)]">
            <button
              type="button"
              onClick={() => setSelected("all")}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold ${
                selected === "all" ? "bg-ihh-blue text-on-primary" : "hover:bg-ihh-blue-soft"
              }`}
            >
              Alle leerlingen
              <span className={selected === "all" ? "text-on-primary" : "text-muted"}>{roster.students.length}</span>
            </button>
            <div className="mt-3 flex items-center justify-between gap-2 px-1">
              <h2 className="text-sm font-semibold text-muted">Klassen</h2>
              <Button size="sm" variant="outline" leftIcon={<FolderPlus className="size-4" aria-hidden />} onClick={() => setClassOpen(true)}>
                Nieuwe klas
              </Button>
            </div>
            {roster.classes.length === 0 ? (
              <p className="mt-3 px-1 text-sm text-muted">Nog geen klasmappen.</p>
            ) : (
              <ul className="mt-3 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-y-contain">
                {roster.classes.map((schoolClass) => {
                  const active = selected === schoolClass.id;
                  return (
                    <li key={schoolClass.id}>
                      <button type="button" onClick={() => setSelected(schoolClass.id)} className="w-full text-left">
                        <span
                          className={`inline-block rounded-t-lg border border-b-0 px-2.5 py-0.5 text-xs font-semibold ${
                            active ? "border-ihh-blue bg-ihh-blue text-on-primary" : "border-line bg-ihh-blue-soft text-ihh-blue"
                          }`}
                        >
                          Klas
                        </span>
                        <span
                          className={`flex items-center justify-between rounded-2xl rounded-tl-none border px-3 py-2 ${
                            active ? "border-ihh-blue bg-ihh-blue-soft" : "border-line bg-page"
                          }`}
                        >
                          <span className="text-base font-semibold">{schoolClass.name}</span>
                          <span className="text-sm text-muted">{schoolClass.studentCount}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          <section className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-soft">
            {selected === "all" ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold">Alle leerlingen</h2>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" leftIcon={<Upload className="size-4" aria-hidden />} onClick={() => document.getElementById("roster-file")?.click()}>
                      Importeer
                    </Button>
                    <Button size="sm" leftIcon={<UserPlus className="size-4" aria-hidden />} onClick={() => setStudentOpen("new")}>
                      Leerling
                    </Button>
                  </div>
                </div>
                <div className="mt-4">
                  <Input label="Zoek" value={listQuery} onChange={(event) => setListQuery(event.target.value)} placeholder="Naam, klas of nummer" />
                  {listQuery.trim() ? <p className="mt-1 text-xs text-muted">{listed.length} resultaten</p> : null}
                </div>
                <StudentList
                  students={listed}
                  empty={listQuery.trim() ? "Geen leerlingen met die zoekterm." : "Nog geen leerlingen. Voeg er een toe of importeer een CSV-bestand."}
                  onEdit={setStudentOpen}
                  onRemove={setRemoveStudent}
                />
              </>
            ) : selectedClass ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{selectedClass.name}</h2>
                    <p className="text-sm text-muted">{inClass.length} in deze klas</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" leftIcon={<UserPlus className="size-4" aria-hidden />} onClick={() => setStudentOpen("new")}>
                      Nieuwe leerling
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setRemoveClass(selectedClass.id)}>
                      Klas verwijderen
                    </Button>
                  </div>
                </div>
                <h3 className="mt-5 text-sm font-semibold">In deze klas</h3>
                <StudentList
                  students={inClass}
                  empty="Deze klas is nog leeg. Ken hieronder leerlingen toe."
                  onEdit={setStudentOpen}
                  onRemove={setRemoveStudent}
                  onUnassign={(student) => void run(() => assignStudent({ data: { studentId: student.id, classId: null } }))}
                />
                <h3 className="mt-6 text-sm font-semibold">Toekennen</h3>
                <Input
                  className="mt-2"
                  label="Zoek een leerling"
                  value={poolQuery}
                  onChange={(event) => setPoolQuery(event.target.value)}
                  placeholder="Naam of klas"
                />
                {poolQuery.trim() ? <p className="mt-1 text-xs text-muted">{pool.length} resultaten</p> : null}
                <ul className="mt-3 flex max-h-80 flex-col gap-2 overflow-auto">
                  {pool.length === 0 ? <li className="text-sm text-muted">Geen leerlingen buiten deze klas.</li> : null}
                  {pool.map((student) => (
                    <li key={student.id} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2">
                      <span>
                        <span className="block text-sm font-semibold">
                          {student.lastName} {student.firstName}
                        </span>
                        <span className="text-xs text-muted">{student.className ? `Zit in ${student.className}` : "Nog geen klas"}</span>
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        loading={busy}
                        onClick={() => void run(() => assignStudent({ data: { studentId: student.id, classId: selectedClass.id } }))}
                      >
                        {student.className ? "Verplaats" : "Zet in klas"}
                      </Button>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>
        </div>
      ) : null}

      <input
        id="roster-file"
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          void parseRosterFile(file)
            .then((parsed) => setImportOpen(parsed))
            .catch(() => setError("Het bestand kon niet gelezen worden."));
        }}
      />

      <Dialog.Root open={classOpen} onOpenChange={setClassOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30" />
          <Dialog.Content className="fixed top-24 left-1/2 z-50 w-[min(24rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-5 shadow-card">
            <Dialog.Title className="text-base font-semibold">Nieuwe klasmap</Dialog.Title>
            <form
              className="mt-4 flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                void run(async () => {
                  const created = await createClass({ data: className });
                  setClassName("");
                  setClassOpen(false);
                  setSelected(created.id);
                });
              }}
            >
              <Input label="Klas" value={className} onChange={(event) => setClassName(event.target.value)} placeholder="4HWA" required />
              <Button type="submit" loading={busy}>
                Map maken
              </Button>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <StudentDialog
        open={studentOpen}
        classes={roster?.classes ?? []}
        presetClassId={selected === "all" ? null : selected}
        busy={busy}
        onClose={() => setStudentOpen(null)}
        onSave={(input) =>
          void run(async () => {
            await saveStudent({ data: input });
            setStudentOpen(null);
          })
        }
      />

      <Dialog.Root open={importOpen !== null} onOpenChange={(open) => !open && setImportOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30" />
          <Dialog.Content className="fixed top-16 left-1/2 z-50 max-h-[80vh] w-[min(40rem,calc(100%-1.5rem))] -translate-x-1/2 overflow-auto rounded-3xl border border-line bg-surface p-5 shadow-card">
            <Dialog.Title className="text-base font-semibold">Importeren</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-muted">
              Kolommen: voornaam, achternaam, klas, leerlingnummer. Nog niets is overgenomen. Kijk eerst het voorbeeld, de fouten en de dubbels na.
            </Dialog.Description>
            <button
              type="button"
              className="mt-2 text-sm font-medium text-ihh-blue underline decoration-ihh-blue/30 underline-offset-2"
              onClick={() => {
                const blob = new Blob([rosterTemplate()], { type: "text/csv;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "leerlingen.csv";
                link.click();
                URL.revokeObjectURL(url);
              }}
            >
              Download een voorbeeldbestand
            </button>
            {importOpen && importOpen.errors.length > 0 ? (
              <ul className="mt-3 list-disc pl-5 text-sm text-danger">
                {importOpen.errors.slice(0, 8).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {importOpen && importOpen.rows.length > 0 ? (
              <>
                <p className="mt-3 text-sm">{importOpen.rows.length} leerlingen klaar.</p>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full min-w-[28rem] text-left text-sm">
                    <thead>
                      <tr className="text-muted">
                        <th className="py-1 pr-3 font-medium">Naam</th>
                        <th className="py-1 pr-3 font-medium">Klas</th>
                        <th className="py-1 font-medium">Nummer</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importOpen.rows.slice(0, 8).map((row) => (
                        <tr key={`${row.lastName}-${row.firstName}-${row.studentNumber}`} className="border-t border-line">
                          <td className="py-1 pr-3">
                            {row.lastName} {row.firstName}
                          </td>
                          <td className="py-1 pr-3">{row.className || "—"}</td>
                          <td className="py-1">{row.studentNumber || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {importWarnings.length > 0 ? (
                  <ul className="mt-2 list-disc pl-5 text-sm text-ihh-orange-ink">
                    {importWarnings.slice(0, 8).map((item) => <li key={item}>{item}</li>)}
                  </ul>
                ) : null}
                <Button
                  className="mt-4"
                  loading={busy}
                  onClick={() =>
                    void run(async () => {
                      await importStudents({ data: importOpen.rows });
                      setImportOpen(null);
                    })
                  }
                >
                  Importeer
                </Button>
              </>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Confirm
        open={removeClass !== null}
        title="Klas verwijderen?"
        body="De map verdwijnt. Leerlingen blijven bestaan, maar zitten daarna in geen klas."
        busy={busy}
        onCancel={() => setRemoveClass(null)}
        onConfirm={() =>
          void run(async () => {
            if (removeClass) await deleteClass({ data: removeClass });
            setRemoveClass(null);
            setSelected("all");
          })
        }
      />
      <Confirm
        open={removeStudent !== null}
        title="Leerling verwijderen?"
        body={removeStudent ? `${removeStudent.firstName} ${removeStudent.lastName} verdwijnt uit de administratie.` : ""}
        busy={busy}
        onCancel={() => setRemoveStudent(null)}
        onConfirm={() =>
          void run(async () => {
            if (removeStudent) await deleteStudent({ data: removeStudent.id });
            setRemoveStudent(null);
          })
        }
      />
    </div>
  );
}

function StudentList({
  students,
  empty,
  onEdit,
  onRemove,
  onUnassign,
}: {
  students: Student[];
  empty: string;
  onEdit: (student: Student) => void;
  onRemove: (student: Student) => void;
  onUnassign?: (student: Student) => void;
}) {
  if (students.length === 0) {
    return (
      <p className="mt-4 flex items-center gap-2 text-sm text-muted">
        <Users className="size-4" aria-hidden />
        {empty}
      </p>
    );
  }
  return (
    <ul className="mt-3 flex flex-col gap-2">
      {students.map((student) => (
        <li key={student.id} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2">
          <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onEdit(student)}>
            <span className="block truncate text-sm font-semibold">
              {student.lastName} {student.firstName}
            </span>
            <span className="block truncate text-xs text-muted">
              {student.className ?? "Geen klas"}
              {student.leavesOn ? ` · vertrekt ${student.leavesOn.split("-").reverse().join("-")}` : ""}
              {student.studentNumber ? ` · ${student.studentNumber}` : ""}
              {` · ${student.absentDays} ${student.absentDays === 1 ? "dag" : "dagen"} afwezig dit schooljaar`}
            </span>
            {student.parents.length === 0 ? (
              <span className="block truncate text-xs text-muted">Nog geen ouderprofiel</span>
            ) : student.parents.map((parent) => (
              <span key={parent.slot} className="block truncate text-xs text-muted">Ouder: {parent.name} · {parent.email}</span>
            ))}
          </button>
          <span className="flex shrink-0 gap-1">
            {onUnassign ? (
              <Button size="sm" variant="ghost" onClick={() => onUnassign(student)}>
                Uit klas
              </Button>
            ) : null}
            <button type="button" className="flex size-10 items-center justify-center rounded-xl hover:bg-ihh-blue-soft" aria-label="Wijzigen" onClick={() => onEdit(student)}>
              <Pencil className="size-4" aria-hidden />
            </button>
            <button type="button" className="flex size-10 items-center justify-center rounded-xl text-danger hover:bg-danger-soft" aria-label="Verwijderen" onClick={() => onRemove(student)}>
              <Trash2 className="size-4" aria-hidden />
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
}

function StudentDialog({
  open,
  classes,
  presetClassId,
  busy,
  onClose,
  onSave,
}: {
  open: Student | "new" | null;
  classes: Roster["classes"];
  presetClassId: string | null;
  busy: boolean;
  onClose: () => void;
  onSave: (input: { id?: string; firstName: string; lastName: string; studentNumber: string; classId: string | null; email: string }) => void;
}) {
  const editing = open && open !== "new" ? open : null;
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [classId, setClassId] = useState<string>("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!open) return;
    setFirstName(editing?.firstName ?? "");
    setLastName(editing?.lastName ?? "");
    setStudentNumber(editing?.studentNumber ?? "");
    setClassId(editing?.classId ?? presetClassId ?? "");
    setEmail(editing?.email ?? "");
  }, [open, editing, presetClassId]);

  return (
    <Dialog.Root open={open !== null} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30" />
        <Dialog.Content className="fixed top-20 left-1/2 z-50 w-[min(26rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-5 shadow-card">
          <Dialog.Title className="text-base font-semibold">{editing ? "Leerling wijzigen" : "Leerling toevoegen"}</Dialog.Title>
          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              onSave({
                id: editing?.id,
                firstName,
                lastName,
                studentNumber,
                classId: classId || null,
                email,
              });
            }}
          >
            <Input label="Voornaam" value={firstName} onChange={(event) => setFirstName(event.target.value)} required />
            <Input label="Achternaam" value={lastName} onChange={(event) => setLastName(event.target.value)} required />
            <Input label="Leerlingnummer" value={studentNumber} onChange={(event) => setStudentNumber(event.target.value)} />
            <Input label="E-mail van de leerling" type="email" value={email} onChange={(event) => setEmail(event.target.value)} hint="Hiermee meldt de leerling zich aan en vult zelf de ouderaccounts in." />
            {editing ? (
              <div className="rounded-xl bg-page px-3 py-2">
                <p className="text-sm font-semibold">Ouderprofielen</p>
                {editing.parents.length === 0 ? (
                  <p className="mt-1 text-sm text-muted">Nog geen ouder. De leerling vult die in via het eigen profiel.</p>
                ) : (
                  <ul className="mt-1 flex flex-col gap-1">
                    {editing.parents.map((parent) => (
                      <li key={parent.slot} className="text-sm">{parent.name}<span className="text-muted"> · {parent.email}</span></li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Klas
              <select
                value={classId}
                onChange={(event) => setClassId(event.target.value)}
                className="h-11 rounded-xl border border-line bg-surface px-3 text-sm font-normal focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
              >
                <option value="">Nog geen klas</option>
                {classes.map((schoolClass) => (
                  <option key={schoolClass.id} value={schoolClass.id}>
                    {schoolClass.name}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" loading={busy}>
              Bewaren
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Confirm({
  open,
  title,
  body,
  busy,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onCancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30" />
        <Dialog.Content className="fixed top-28 left-1/2 z-50 w-[min(24rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-5 shadow-card">
          <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
          <p className="mt-2 text-sm text-muted">{body}</p>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={onCancel}>
              Annuleren
            </Button>
            <Button variant="secondary" loading={busy} onClick={onConfirm}>
              Verwijderen
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
