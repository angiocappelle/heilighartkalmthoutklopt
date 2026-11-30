import { Link } from "@tanstack/react-router";
import { BookOpen, Calculator, ClipboardList, Dumbbell, Folder, Globe, Heart, Languages, Leaf, Link2, Megaphone, Monitor, NotebookPen, Palette, PenLine, Target, Upload, Users, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
import { PlatformShell } from "@/features/platform/shell";
import {
  downloadCourseBlob,
  getCourseRoom,
  getMyCourses,
  getQuiz,
  handInTask,
  reviewTask,
  saveCourseFile,
  saveCourseFolder,
  saveCourseLink,
  saveCoursePost,
  saveCourseTask,
  saveQuiz,
  setCourseFileVisible,
  setCourseFileWindow,
  removeCourseFile,
  submitQuiz,
} from "@/features/courses/api";
import type { CourseCard, CourseRoom, QuizPaper, QuizQuestion } from "@/features/courses/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { CoverageBoard, GoalsDesk, SheetDesk } from "@/features/lessons/panel";

type Tab = "nieuws" | "documenten" | "links" | "uploadzone" | "oefeningen" | "lesfiches" | "doelen" | "deelnemers";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

async function readFile(file: File): Promise<{ fileName: string; fileMime: string; fileBase64: string }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return { fileName: file.name, fileMime: file.type || "application/octet-stream", fileBase64: btoa(binary) };
}

async function download(kind: "file" | "task" | "handin" | "return", id: string) {
  const file = await downloadCourseBlob({ data: { kind, id } });
  const bytes = Uint8Array.from(atob(file.content), (char) => char.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: file.mime || "application/octet-stream" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file.name;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function CourseListPage() {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="h-64 animate-pulse bg-chip" /> : (
        <SignInGate fallback={<SignedOut />}>
          <CourseList />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

export function CourseRoomPage({ courseId }: { courseId: string }) {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="h-64 animate-pulse bg-chip" /> : (
        <SignInGate fallback={<SignedOut />}>
          <Room courseId={courseId} />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function SignedOut() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <HeadingMark icon={BookOpen}>Vakken</HeadingMark>
      <p className="text-sm text-muted">Meld je aan om je vakken te openen.</p>
      <OutlookSignIn callbackURL="/vakken" />
    </section>
  );
}

function yearOf(course: CourseCard): string {
  const named = course.groupLabel.match(/^(\d+(?:ste|de) jaar|Zonder jaar)/);
  if (named) return named[1];
  const first = course.groupLabel.split("·")[0]?.trim() ?? "";
  const digit = first.match(/^(\d)/);
  if (!digit) return "Andere";
  return digit[1] === "1" ? "1ste jaar" : `${digit[1]}de jaar`;
}

function yearRank(label: string): number {
  const number = Number(label.match(/\d+/)?.[0]);
  return Number.isFinite(number) ? number : 99;
}

function courseIcon(name: string) {
  const text = name.toLowerCase();
  if (/wiskunde|statistiek|reken/.test(text)) return Calculator;
  if (/nederlands|frans|engels|duits|spaans|taal|latijn/.test(text)) return Languages;
  if (/biologie|natuur|wetenschap|chemie|fysica/.test(text)) return Leaf;
  if (/lichamel|sport|l\.o/.test(text)) return Dumbbell;
  if (/techniek|techno|hout|elektr/.test(text)) return Wrench;
  if (/geschiedenis|aardrijk|maatschappij/.test(text)) return Globe;
  if (/godsdienst|levensbeschouw/.test(text)) return Heart;
  if (/muziek|kunst|plastisch|esthet/.test(text)) return Palette;
  if (/informatica|ict|computer/.test(text)) return Monitor;
  if (/nederlands|schrijven/.test(text)) return PenLine;
  return BookOpen;
}

function CourseList() {
  const [courses, setCourses] = useState<CourseCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  useEffect(() => { getMyCourses().then(setCourses).catch((caught) => setError(errorText(caught))); }, []);
  const needle = query.trim().toLowerCase();
  const shown = (courses ?? []).filter((course) => !needle || `${course.name} ${course.groupLabel}`.toLowerCase().includes(needle));
  const groups = [...shown.reduce((map, course) => {
    const year = yearOf(course);
    map.set(year, [...(map.get(year) ?? []), course]);
    return map;
  }, new Map<string, CourseCard[]>())].sort((a, b) => yearRank(a[0]) - yearRank(b[0]) || a[0].localeCompare(b[0], "nl"));
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-5 sm:px-4">
      <header>
        <HeadingMark icon={BookOpen}>Vakken</HeadingMark>
        <p className="mt-1 text-sm text-muted">Een vak is niet per klas. Geef je techniek aan heel het eerste jaar, dan staat alles één keer klaar voor al die klassen.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/mijn-vakken" className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold hover:bg-ihh-blue-soft"><Users className="size-4 text-ihh-blue" aria-hidden />Klassen en collega's</Link>
        </div>
      </header>
      <GoalsDesk />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {!courses ? <div className="h-40 animate-pulse rounded-2xl bg-chip" /> : courses.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">Nog geen vakken. Een leerkracht hangt klassen aan een vak via Klassen en collega's.</p>
      ) : (
        <>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Zoek op vak, klas of leerkracht" className="h-11 rounded-xl border border-line bg-surface px-3 text-sm" aria-label="Zoek op vak, klas of leerkracht" />
          {shown.length === 0 ? <p className="text-sm text-muted">Geen vak met die zoekterm.</p> : groups.map(([year, list]) => (
            <section key={year} className="flex flex-col gap-2">
              <h2 className="px-1 text-sm font-semibold text-muted">{year}</h2>
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((course) => {
                  const Icon = courseIcon(course.name);
                  const detail = course.groupLabel.replace(/^(\d+(?:ste|de) jaar|Zonder jaar)\s*·\s*/, "");
                  return (
                    <li key={course.id}>
                      <Link to="/vak/$courseId" params={{ courseId: course.id }} className="flex h-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-soft hover:bg-ihh-blue-soft">
                        <span className="min-w-0">
                          <span className="block text-xl font-semibold">{course.name}</span>
                          <span className="mt-1 block text-sm text-muted">{detail}</span>
                          {course.shared && course.groupLabel.includes("·") ? <span className="mt-2 block text-xs font-medium text-ihh-blue">Gedeeld over deze klassen</span> : null}
                        </span>
                        <Icon className="size-8 shrink-0 text-ihh-blue" strokeWidth={1.75} aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function Room({ courseId }: { courseId: string }) {
  const [room, setRoom] = useState<CourseRoom | null>(null);
  const [tab, setTab] = useState<Tab>("nieuws");
  const [error, setError] = useState<string | null>(null);
  function load() {
    return getCourseRoom({ data: courseId }).then(setRoom).catch((caught) => setError(errorText(caught)));
  }
  useEffect(() => { void load(); }, [courseId]);
  if (!room) return <div className="mx-auto max-w-3xl px-4 py-6">{error ? <p className="text-sm text-danger">{error}</p> : <div className="h-64 animate-pulse rounded-2xl bg-chip" />}</div>;
  const tabs: { id: Tab; label: string; icon: typeof BookOpen }[] = [
    { id: "nieuws", label: "Nieuws", icon: Megaphone },
    { id: "documenten", label: "Documenten", icon: Folder },
    { id: "links", label: "Links", icon: Link2 },
    { id: "uploadzone", label: "Uploadzone", icon: Upload },
    { id: "oefeningen", label: "Oefeningen", icon: ClipboardList },
    ...(room.canEdit ? [{ id: "lesfiches" as const, label: "Lesfiches", icon: NotebookPen }, { id: "doelen" as const, label: "Doelendekking", icon: Target }] : []),
    { id: "deelnemers", label: "Deelnemers", icon: Users },
  ];
  const pupils = room.people.filter((person) => person.kind === "student").length;
  const tiles: { id: Tab; label: string; value: string; hint: string; icon: typeof BookOpen }[] = [
    { id: "nieuws", label: "Nieuws", value: String(room.posts.length), hint: "berichten in dit vak", icon: Megaphone },
    { id: "documenten", label: "Documenten", value: String(room.files.length), hint: "bestanden", icon: Folder },
    { id: "oefeningen", label: "Oefeningen", value: String(room.quizzes.length), hint: "toetsen en oefeningen", icon: ClipboardList },
    { id: "deelnemers", label: "Deelnemers", value: String(pupils || room.people.length), hint: "in dit vak", icon: Users },
  ];
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4">
      <div>
        <Link to="/vakken" className="text-sm font-medium text-ihh-blue">Alle vakken</Link>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{room.title}</h1>
        <p className="text-sm text-muted">{room.shared ? `Dit jaar: ${room.coverage}` : room.coverage}</p>
        {room.canEdit ? <Link to="/leerplandoelen" className="mt-2 inline-flex h-10 items-center gap-2 text-sm font-semibold text-ihh-blue"><Target className="size-4" aria-hidden />Leerplandoelen van dit vak</Link> : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((item) => {
          const Icon = item.icon;
          const on = tab === item.id;
          return (
            <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`flex min-h-24 items-center justify-between gap-3 rounded-2xl border bg-surface px-4 py-3 text-left shadow-soft ${on ? "border-ihh-blue" : "border-line"}`}>
              <span className="min-w-0">
                <span className="block text-sm text-muted">{item.label}</span>
                <span className="mt-1 block text-2xl font-semibold leading-tight">{item.value}</span>
                <span className="block truncate text-sm text-muted">{item.hint}</span>
              </span>
              <Icon className="size-8 shrink-0 text-ihh-blue" strokeWidth={1.75} aria-hidden />
            </button>
          );
        })}
      </div>
      <div className="flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label="Onderdelen van dit vak">
        {tabs.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)} className={`inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-semibold ${tab === item.id ? "border-ihh-blue text-ihh-blue" : "border-transparent text-ink"}`}>
            <item.icon className="size-4 shrink-0" aria-hidden />
            {item.label}
          </button>
        ))}
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {tab === "nieuws" ? <News room={room} onChanged={load} /> : null}
        {tab === "documenten" ? <Documents room={room} onChanged={load} /> : null}
        {tab === "links" ? <Links room={room} onChanged={load} /> : null}
        {tab === "uploadzone" ? <Tasks room={room} onChanged={load} /> : null}
        {tab === "oefeningen" ? <Quizzes room={room} onChanged={load} /> : null}
        {tab === "lesfiches" ? <SheetDesk subject={room.title.split("·")[0]?.trim() || room.title} /> : null}
        {tab === "doelen" ? (
          <CoverageBoard
            subject={room.title.split("·")[0]?.trim() || room.title}
            classes={room.shared ? room.coverage.split("·").map((part) => part.trim()).filter(Boolean) : [room.title.split("·").slice(1).join("·").trim()].filter(Boolean)}
          />
        ) : null}
        {tab === "deelnemers" ? <People room={room} /> : null}
      </div>
    </div>
  );
}

function ShareNote({ room, share, onShare }: { room: CourseRoom; share: boolean; onShare: (value: boolean) => void }) {
  if (!room.canEdit) return null;
  if (room.shared || room.multi) {
    return (
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" checked={share} onChange={(event) => onShare(event.target.checked)} />
        <span>Voor al mijn klassen in dit jaar{room.coverage ? ` (${room.coverage})` : ""}. Een ander jaar is een apart vak.</span>
      </label>
    );
  }
  return null;
}

function News({ room, onChanged }: { room: CourseRoom; onChanged: () => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [share, setShare] = useState(room.shared || room.multi);
  const [error, setError] = useState<string | null>(null);
  return (
    <section className="flex flex-col gap-3">
      {room.canEdit ? (
        <form className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
          event.preventDefault();
          saveCoursePost({ data: { courseId: room.id, title, body, share: room.shared || share } }).then(() => { setTitle(""); setBody(""); return onChanged(); }).catch((caught) => setError(errorText(caught)));
        }}>
          <Input label="Nieuw bericht" value={title} onChange={(event) => setTitle(event.target.value)} required />
          <textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Korte aankondiging voor de leerlingen" className="min-h-20 rounded-xl border border-line px-3 py-2 text-sm" />
          <ShareNote room={room} share={share} onShare={setShare} />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <Button type="submit">Plaatsen</Button>
        </form>
      ) : null}
      {room.posts.length === 0 ? <p className="text-sm text-muted">Nog geen vaknieuws.</p> : room.posts.map((post) => (
        <article key={post.id} className="rounded-2xl border border-line bg-surface p-4">
          <h2 className="font-semibold">{post.title}</h2>
          <p className="mt-1 whitespace-pre-wrap text-sm">{post.body}</p>
          <p className="mt-2 text-xs text-muted">{post.at}</p>
        </article>
      ))}
    </section>
  );
}

function Documents({ room, onChanged }: { room: CourseRoom; onChanged: () => Promise<void> }) {
  const [open, setOpen] = useState<string | null>(room.folders[0]?.id ?? null);
  const [name, setName] = useState("");
  const [visibleFrom, setVisibleFrom] = useState("");
  const [share, setShare] = useState(room.shared || room.multi);
  const [error, setError] = useState<string | null>(null);
  const [sure, setSure] = useState<string | null>(null);
  useEffect(() => {
    if (!open && room.folders[0]) setOpen(room.folders[0].id);
  }, [open, room.folders]);
  const folder = room.folders.find((item) => item.id === open) ?? null;
  const files = folder ? room.files.filter((file) => file.folderId === folder.id) : room.files;
  function fail(caught: unknown) {
    setError(errorText(caught));
  }
  return (
    <section className="flex flex-col gap-3">
      {room.canEdit ? (
        <form className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const picked = (form.elements.namedItem("file") as HTMLInputElement).files?.[0];
          if (!picked) return;
          readFile(picked)
            .then((file) => saveCourseFile({ data: { courseId: room.id, folderId: folder?.id, share: room.shared || share, name: file.fileName, mime: file.fileMime, content: file.fileBase64 } }))
            .then(() => { form.reset(); return onChanged(); })
            .catch(fail);
        }}>
          <h2 className="font-semibold">Document uploaden</h2>
          <p className="text-sm text-muted">Een nieuw bestand is meteen zichtbaar. Zet het vinkje uit, of kies een periode. Buiten die periode zien leerlingen het niet.</p>
          <input name="file" type="file" className="text-sm" required />
          <ShareNote room={room} share={share} onShare={setShare} />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <Button type="submit">Uploaden</Button>
        </form>
      ) : null}
      {room.canEdit ? (
        <form className="flex flex-wrap items-end gap-2 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
          event.preventDefault();
          saveCourseFolder({ data: { courseId: room.id, parentId: open ?? "", name, visibleFrom, share: room.shared || share } }).then(() => { setName(""); return onChanged(); }).catch(fail);
        }}>
          <Input label={open ? "Nieuwe submap" : "Nieuwe map"} value={name} onChange={(event) => setName(event.target.value)} required />
          <Input label="Map zichtbaar vanaf" type="date" value={visibleFrom} onChange={(event) => setVisibleFrom(event.target.value)} hint="Leeg = meteen. Dit geldt voor de hele map." />
          <Button type="submit" variant="outline">Map maken</Button>
        </form>
      ) : null}
      <div className="flex gap-1 overflow-x-auto">
        {room.folders.map((item) => (
          <button key={item.id} type="button" onClick={() => setOpen(item.id)} className={`h-10 shrink-0 rounded-xl border px-3 text-sm ${open === item.id ? "border-ihh-blue bg-ihh-blue-soft font-semibold" : "border-line bg-surface"}`}>
            {item.name}
            {item.hidden ? <span className="ml-2 text-xs text-ihh-orange-ink">tot {item.visibleFrom}</span> : null}
          </button>
        ))}
      </div>
      <div className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">{folder ? folder.name : "Documenten"}</h2>
        {files.length === 0 ? <p className="mt-3 text-sm text-muted">Nog geen documenten in deze map.</p> : (
          <ul className="mt-2">
            {files.map((file) => (
              <li key={file.id} className={`border-t border-line py-3 ${file.shown ? "" : "text-muted"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button type="button" className="text-left font-medium text-ihh-blue" onClick={() => download("file", file.id).catch(fail)}>{file.name}</button>
                  {room.canEdit ? (
                    <label className="flex items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        className="size-4 accent-ihh-blue"
                        checked={file.visible}
                        aria-label={file.visible ? `${file.name} verbergen` : `${file.name} zichtbaar maken`}
                        onChange={() => {
                          setCourseFileVisible({ data: { id: file.id, visible: !file.visible } }).then(() => onChanged()).catch(fail);
                        }}
                      />
                      Zichtbaar
                    </label>
                  ) : null}
                </div>
                {room.canEdit ? (
                  <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                    <Input label="Van" type="date" value={file.visibleFrom} onChange={(event) => {
                      setCourseFileWindow({ data: { id: file.id, visibleFrom: event.target.value, visibleUntil: file.visibleUntil } }).then(() => onChanged()).catch(fail);
                    }} />
                    <Input label="Tot" type="date" value={file.visibleUntil} onChange={(event) => {
                      setCourseFileWindow({ data: { id: file.id, visibleFrom: file.visibleFrom, visibleUntil: event.target.value } }).then(() => onChanged()).catch(fail);
                    }} />
                    {sure === file.id ? (
                      <Button type="button" variant="outline" onClick={() => removeCourseFile({ data: file.id }).then(() => onChanged()).catch(fail)}>Zeker, weg</Button>
                    ) : (
                      <button type="button" className="h-11 text-left text-sm font-medium text-danger" onClick={() => setSure(file.id)}>Verwijderen</button>
                    )}
                  </div>
                ) : null}
                {room.canEdit && !file.shown ? <p className="mt-1 text-xs">Leerlingen zien dit nu niet.</p> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Links({ room, onChanged }: { room: CourseRoom; onChanged: () => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const [share, setShare] = useState(room.shared || room.multi);
  const [error, setError] = useState<string | null>(null);
  return (
    <section className="flex flex-col gap-3">
      {room.canEdit ? (
        <form className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
          event.preventDefault();
          saveCourseLink({ data: { courseId: room.id, title, url, note, share: room.shared || share } }).then(() => { setTitle(""); setUrl(""); setNote(""); return onChanged(); }).catch((caught) => setError(errorText(caught)));
        }}>
          <h2 className="font-semibold">Link voor de les</h2>
          <Input label="Naam" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Bijvoorbeeld: oefensite elektriciteit" required />
          <Input label="Adres" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" required />
          <Input label="Korte uitleg" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Wanneer gebruiken de leerlingen deze link?" />
          <ShareNote room={room} share={share} onShare={setShare} />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <Button type="submit">Link toevoegen</Button>
        </form>
      ) : null}
      {room.links.length === 0 ? <p className="text-sm text-muted">Nog geen links.</p> : room.links.map((link) => (
        <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="rounded-2xl border border-line bg-surface p-4 hover:bg-ihh-blue-soft">
          <p className="font-semibold text-ihh-blue">{link.title}</p>
          {link.note ? <p className="mt-1 text-sm">{link.note}</p> : null}
          <p className="mt-1 truncate text-xs text-muted">{link.url}</p>
        </a>
      ))}
    </section>
  );
}

function Tasks({ room, onChanged }: { room: CourseRoom; onChanged: () => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [groupWork, setGroupWork] = useState(false);
  const [maxScore, setMaxScore] = useState("20");
  const [share, setShare] = useState(room.shared || room.multi);
  const [error, setError] = useState<string | null>(null);
  return (
    <section className="flex flex-col gap-3">
      <header>
        <h2 className="font-semibold">Uploadzone</h2>
        <p className="text-sm text-muted">Leerlingen leveren hier hun taak in. Jij geeft daarna feedback, een cijfer of een verbeterd bestand terug.</p>
      </header>
      {room.canEdit ? (
        <form className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const picked = (form.elements.namedItem("file") as HTMLInputElement).files?.[0];
          const pack = picked ? readFile(picked) : Promise.resolve(null);
          pack.then((file) => saveCourseTask({ data: { courseId: room.id, title, instructions, dueAt, groupWork, maxScore: Number(maxScore), share: room.shared || share, ...file } }))
            .then(() => { setTitle(""); setInstructions(""); form.reset(); return onChanged(); })
            .catch((caught) => setError(errorText(caught)));
        }}>
          <h3 className="font-semibold">Nieuwe taak</h3>
          <Input label="Titel" value={title} onChange={(event) => setTitle(event.target.value)} required />
          <textarea value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Wat moeten de leerlingen indienen?" className="min-h-16 rounded-xl border border-line px-3 py-2 text-sm" />
          <Input label="Deadline" type="datetime-local" value={dueAt} onChange={(event) => setDueAt(event.target.value)} required />
          <Input label="Maximum" type="number" value={maxScore} onChange={(event) => setMaxScore(event.target.value)} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={groupWork} onChange={(event) => setGroupWork(event.target.checked)} /> Groepsopdracht, één inzending per klas</label>
          <ShareNote room={room} share={share} onShare={setShare} />
          <input name="file" type="file" className="text-sm" />
          <Button type="submit">Taak klaarzetten</Button>
        </form>
      ) : null}
      {room.tasks.map((task) => <TaskCard key={task.id} task={task} canHandIn={room.canHandIn} canEdit={room.canEdit} onChanged={onChanged} />)}
      {room.tasks.length === 0 ? <p className="text-sm text-muted">Nog geen taken in de uploadzone.</p> : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </section>
  );
}

function TaskCard({ task, canHandIn, canEdit, onChanged }: { task: CourseRoom["tasks"][number]; canHandIn: boolean; canEdit: boolean; onChanged: () => Promise<void> }) {
  const [error, setError] = useState<string | null>(null);
  const closed = task.mine && task.groupWork && !canEdit;
  return (
    <article className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">{task.title}</h2>
        <p className="text-xs text-muted">tot {task.dueAt.replace("T", " ")} · /{task.maxScore}{task.groupWork ? " · groep" : ""}</p>
      </div>
      {task.instructions ? <p className="mt-1 whitespace-pre-wrap text-sm">{task.instructions}</p> : null}
      {task.hasFile ? <button type="button" className="mt-2 text-sm font-medium text-ihh-blue" onClick={() => download("task", task.id)}>Bijlage</button> : null}
      {task.mine ? (
        <p className={`mt-2 text-sm ${task.mine.late ? "text-danger" : "text-ok"}`}>
          {task.mine.late ? "Te laat ingediend" : "Op tijd ingediend"} · {task.mine.at.replace("T", " ")} · {task.mine.fileName}
          {task.mine.score !== null ? ` · ${task.mine.score}/${task.maxScore}` : ""}
        </p>
      ) : null}
      {task.mine?.feedback ? <p className="mt-1 text-sm">Feedback: {task.mine.feedback}</p> : null}
      {task.mine?.hasReturn ? <button type="button" className="text-sm font-medium text-ihh-blue" onClick={() => download("return", task.mine?.id ?? "")}>Verbeterd bestand</button> : null}
      {canHandIn && !closed ? (
        <form className="mt-3 rounded-2xl border border-dashed border-ihh-blue bg-ihh-blue-soft p-4" onSubmit={(event) => {
          event.preventDefault();
          const picked = (event.currentTarget.elements.namedItem("file") as HTMLInputElement).files?.[0];
          if (!picked) return;
          readFile(picked).then((file) => handInTask({ data: { taskId: task.id, ...file } })).then(onChanged).catch((caught) => setError(errorText(caught)));
        }}>
          <p className="text-sm font-medium">Jouw bestand indienen</p>
          <p className="mt-1 text-xs text-muted">Na de deadline komt er automatisch te laat op te staan.</p>
          <input name="file" type="file" className="mt-2 text-sm" required />
          <Button type="submit" variant="outline" className="mt-2">Indienen</Button>
        </form>
      ) : null}
      {canEdit && task.inbox.length > 0 ? (
        <div className="mt-3 flex flex-col gap-2">
          {[...new Set(task.inbox.map((item) => item.className))].map((className) => (
            <div key={className}>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">{className}</p>
              {task.inbox.filter((item) => item.className === className).map((item) => (
                <Review key={item.id} item={item} maxScore={task.maxScore} onChanged={onChanged} />
              ))}
            </div>
          ))}
        </div>
      ) : null}
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
    </article>
  );
}

function Review({ item, maxScore, onChanged }: { item: CourseRoom["tasks"][number]["inbox"][number]; maxScore: number; onChanged: () => Promise<void> }) {
  const [feedback, setFeedback] = useState(item.feedback);
  const [score, setScore] = useState(item.score === null ? "" : String(item.score));
  const [error, setError] = useState<string | null>(null);
  return (
    <form className="mt-2 rounded-xl bg-page p-3" onSubmit={(event) => {
      event.preventDefault();
      const picked = (event.currentTarget.elements.namedItem("file") as HTMLInputElement).files?.[0];
      const pack = picked ? readFile(picked) : Promise.resolve(null);
      pack.then((file) => reviewTask({ data: { submissionId: item.id, feedback, score: score === "" ? null : Number(score), ...file } })).then(onChanged).catch((caught) => setError(errorText(caught)));
    }}>
      <p className="text-sm font-medium">{item.name} · {item.late ? "te laat" : "op tijd"} · {item.at.replace("T", " ")}</p>
      <button type="button" className="text-sm text-ihh-blue" onClick={() => download("handin", item.id)}>{item.fileName}</button>
      {item.feedback ? <p className="mt-1 text-sm text-muted">Huidige feedback: {item.feedback}{item.score !== null ? ` · ${item.score}/${maxScore}` : ""}</p> : null}
      <Input label="Feedback" value={feedback} onChange={(event) => setFeedback(event.target.value)} />
      <Input label="Cijfer" type="number" value={score} onChange={(event) => setScore(event.target.value)} hint="Komt in het puntenboek" />
      <input name="file" type="file" className="mt-2 text-sm" />
      {error ? <p className="mt-1 text-sm text-danger">{error}</p> : null}
      <Button type="submit" variant="secondary" className="mt-2">Teruggeven</Button>
    </form>
  );
}

function Quizzes({ room, onChanged }: { room: CourseRoom; onChanged: () => Promise<void> }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="flex flex-col gap-3">
      {room.canEdit ? <QuizForm courseId={room.id} onChanged={onChanged} /> : null}
      {room.quizzes.map((quiz) => (
        <article key={quiz.id} className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold">{quiz.title}</h2>
            <p className="text-xs text-muted">{quiz.mode === "exam" ? "Toets, één keer" : "Oefenen, zo vaak je wil"}{quiz.minutes ? ` · ${quiz.minutes} min` : ""} · {quiz.questions} vragen</p>
          </div>
          {quiz.attempt ? <p className="mt-1 text-sm text-ihh-blue">Laatste score {quiz.attempt.score}/{quiz.attempt.max}</p> : null}
          <button type="button" className="mt-2 text-sm font-semibold text-ihh-blue" onClick={() => setOpen(open === quiz.id ? null : quiz.id)}>{open === quiz.id ? "Sluiten" : "Openen"}</button>
          {open === quiz.id ? <QuizRun quizId={quiz.id} onDone={onChanged} /> : null}
        </article>
      ))}
      {room.quizzes.length === 0 && !room.canEdit ? <p className="text-sm text-muted">Nog geen oefeningen.</p> : null}
    </section>
  );
}

function QuizForm({ courseId, onChanged }: { courseId: string; onChanged: () => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [mode, setMode] = useState<"practice" | "exam">("practice");
  const [minutes, setMinutes] = useState("");
  const [questions, setQuestions] = useState<QuizQuestion[]>([{ id: "q1", kind: "choice", prompt: "", choices: ["", ""], correct: 0 }]);
  const [error, setError] = useState<string | null>(null);
  function patch(index: number, next: QuizQuestion) {
    setQuestions((current) => current.map((item, itemIndex) => itemIndex === index ? next : item));
  }
  return (
    <form className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
      event.preventDefault();
      saveQuiz({ data: { courseId, title, mode, minutes: minutes ? Number(minutes) : null, questions, share: true } })
        .then(() => { setTitle(""); setQuestions([{ id: "q1", kind: "choice", prompt: "", choices: ["", ""], correct: 0 }]); return onChanged(); })
        .catch((caught) => setError(errorText(caught)));
    }}>
      <h2 className="font-semibold">Nieuwe oefening</h2>
      <Input label="Titel" value={title} onChange={(event) => setTitle(event.target.value)} required />
      <div className="flex gap-2">
        <button type="button" className={`h-9 rounded-full px-3 text-sm ${mode === "practice" ? "bg-ihh-blue text-on-primary" : "border border-line"}`} onClick={() => setMode("practice")}>Oefenen</button>
        <button type="button" className={`h-9 rounded-full px-3 text-sm ${mode === "exam" ? "bg-ihh-orange text-white" : "border border-line"}`} onClick={() => setMode("exam")}>Toets</button>
      </div>
      <Input label="Tijdslimiet in minuten" type="number" value={minutes} onChange={(event) => setMinutes(event.target.value)} hint="Leeg = geen limiet. De timer loopt op het toestel van de leerling." />
      {questions.map((question, index) => (
        <fieldset key={question.id} className="rounded-xl bg-page p-3">
          <select value={question.kind} onChange={(event) => {
            const kind = event.target.value as QuizQuestion["kind"];
            if (kind === "choice") patch(index, { id: question.id, kind, prompt: question.prompt, choices: ["", ""], correct: 0 });
            if (kind === "gap") patch(index, { id: question.id, kind, prompt: question.prompt, answer: "" });
            if (kind === "match") patch(index, { id: question.id, kind, prompt: question.prompt, pairs: [{ left: "", right: "" }, { left: "", right: "" }] });
            if (kind === "open") patch(index, { id: question.id, kind, prompt: question.prompt });
          }} className="mb-2 h-9 rounded-lg border border-line px-2 text-sm">
            <option value="choice">Meerkeuze</option>
            <option value="gap">Invullen</option>
            <option value="match">Koppelen</option>
            <option value="open">Open vraag</option>
          </select>
          <Input label={`Vraag ${index + 1}`} value={question.prompt} onChange={(event) => patch(index, { ...question, prompt: event.target.value })} />
          {question.kind === "choice" ? question.choices.map((choice, choiceIndex) => (
            <label key={choiceIndex} className="mt-1 flex items-center gap-2 text-sm">
              <input type="radio" name={`correct-${question.id}`} checked={question.correct === choiceIndex} onChange={() => patch(index, { ...question, correct: choiceIndex })} />
              <input value={choice} onChange={(event) => patch(index, { ...question, choices: question.choices.map((item, itemIndex) => itemIndex === choiceIndex ? event.target.value : item) })} className="h-9 flex-1 rounded-lg border border-line px-2" placeholder={`Keuze ${choiceIndex + 1}`} />
            </label>
          )) : null}
          {question.kind === "gap" ? <Input label="Juist antwoord" value={question.answer} onChange={(event) => patch(index, { ...question, answer: event.target.value })} /> : null}
          {question.kind === "match" ? question.pairs.map((pair, pairIndex) => (
            <div key={pairIndex} className="mt-1 grid grid-cols-2 gap-2">
              <input value={pair.left} onChange={(event) => patch(index, { ...question, pairs: question.pairs.map((item, itemIndex) => itemIndex === pairIndex ? { ...item, left: event.target.value } : item) })} className="h-9 rounded-lg border border-line px-2 text-sm" placeholder="Links" />
              <input value={pair.right} onChange={(event) => patch(index, { ...question, pairs: question.pairs.map((item, itemIndex) => itemIndex === pairIndex ? { ...item, right: event.target.value } : item) })} className="h-9 rounded-lg border border-line px-2 text-sm" placeholder="Rechts" />
            </div>
          )) : null}
        </fieldset>
      ))}
      <button type="button" className="text-sm font-medium text-ihh-blue" onClick={() => setQuestions((current) => [...current, { id: `q${current.length + 1}`, kind: "open", prompt: "" }])}>Vraag toevoegen</button>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <Button type="submit">Oefening bewaren</Button>
    </form>
  );
}

function QuizRun({ quizId, onDone }: { quizId: string; onDone: () => Promise<void> }) {
  const [paper, setPaper] = useState<QuizPaper | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [left, setLeft] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  useEffect(() => {
    getQuiz({ data: quizId }).then((next) => {
      setPaper(next);
      if (next.minutes) setLeft(next.minutes * 60);
    }).catch((caught) => setError(errorText(caught)));
  }, [quizId]);
  useEffect(() => {
    if (left === null || paper?.locked || paper?.canEdit) return;
    if (left <= 0) return;
    const timer = window.setTimeout(() => setLeft((value) => (value === null ? null : value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [left, paper?.locked, paper?.canEdit]);
  if (!paper) return error ? <p className="mt-2 text-sm text-danger">{error}</p> : <p className="mt-2 text-sm text-muted">Laden…</p>;
  if (paper.canEdit) return <p className="mt-2 text-sm text-muted">{paper.questions.length} vragen. Leerlingen zien de antwoorden pas na het indienen.</p>;
  function send() {
    submitQuiz({ data: { quizId, answers } }).then((scored) => {
      setResult(`${scored.score} op ${scored.max}. Gesloten vragen zijn automatisch nagekeken.`);
      return onDone();
    }).catch((caught) => setError(errorText(caught)));
  }
  return (
    <form className="mt-3 flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); send(); }}>
      {paper.locked ? <p className="text-sm text-ihh-orange-ink">Je hebt deze toets al gemaakt.</p> : null}
      {left !== null && !paper.locked ? <p className="text-sm text-ihh-orange-ink">Nog {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p> : null}
      {paper.questions.map((question, index) => (
        <fieldset key={question.id} className="rounded-xl bg-page p-3">
          <legend className="text-sm font-medium">{index + 1}. {question.prompt}</legend>
          {question.kind === "choice" ? question.choices.map((choice, choiceIndex) => (
            <label key={choice} className="mt-1 flex items-center gap-2 text-sm">
              <input type="radio" name={question.id} disabled={paper.locked} checked={answers[question.id] === String(choiceIndex)} onChange={() => setAnswers((current) => ({ ...current, [question.id]: String(choiceIndex) }))} />
              {choice}
            </label>
          )) : null}
          {question.kind === "gap" ? <input disabled={paper.locked} value={answers[question.id] ?? ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} className="mt-2 h-9 w-full rounded-lg border border-line px-2 text-sm" /> : null}
          {question.kind === "match" ? question.pairs.map((pair, pairIndex) => (
            <label key={pair.left} className="mt-1 grid grid-cols-2 gap-2 text-sm">
              <span>{pair.left}</span>
              <select disabled={paper.locked} value={(answers[question.id] ?? "").split("|")[pairIndex] ?? ""} onChange={(event) => {
                const parts = (answers[question.id] ?? "").split("|");
                parts[pairIndex] = event.target.value;
                setAnswers((current) => ({ ...current, [question.id]: parts.join("|") }));
              }} className="h-9 rounded-lg border border-line px-2">
                <option value="">Kies</option>
                {question.pairs.map((option) => <option key={option.right} value={option.right}>{option.right}</option>)}
              </select>
            </label>
          )) : null}
          {question.kind === "open" ? <textarea disabled={paper.locked} value={answers[question.id] ?? ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} className="mt-2 min-h-16 w-full rounded-lg border border-line px-2 py-1 text-sm" placeholder="Open vraag, niet automatisch nagekeken" /> : null}
        </fieldset>
      ))}
      {result ? <p className="text-sm font-medium text-ihh-blue">{result}</p> : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {paper.locked ? null : <Button type="submit">Indienen</Button>}
      {left === 0 && !paper.locked ? <button type="button" className="text-sm text-ihh-orange" onClick={send}>Tijd om, antwoorden worden verstuurd.</button> : null}
    </form>
  );
}

function People({ room }: { room: CourseRoom }) {
  return (
    <ul className="flex flex-col gap-2">
      {room.people.map((person) => (
        <li key={`${person.kind}-${person.detail}-${person.name}`} className="flex items-center justify-between rounded-xl border border-line bg-surface px-3 py-2 text-sm">
          <span className="font-medium">{person.name}</span>
          <span className="text-muted">{person.kind === "teacher" ? "Leerkracht" : person.detail}</span>
        </li>
      ))}
    </ul>
  );
}
