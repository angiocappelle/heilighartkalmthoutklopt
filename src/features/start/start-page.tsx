import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { ImagePlus, Link2, Megaphone } from "lucide-react";
import { PlatformShell } from "@/features/platform/shell";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { NoticeBlock } from "@/features/start/blocks";
import { canEditHome } from "@/features/start/edit-api";
import { CalendarEditor, CardEditor, CellEditor, DutyEditor, EditButton, FrameEditor, LinksEditor } from "@/features/start/editor";
import { MonthCalendar } from "@/features/start/month-calendar";
import { TodayBoard } from "@/features/start/today-board";
import type { DutyColumn, Notice, StartDashboard, WeekCell } from "@/features/start/types";
import { WeekBoard } from "@/features/start/week-board";

function emptyForVisitor(notice: Notice): boolean {
  const body = notice.body.trim();
  const image = notice.image.trim();
  const buttons = notice.actions.filter((action) => action.label.trim());
  if (notice.layout === "card" && !body && !image && buttons.length === 0) return true;
  return /info of knop/i.test(notice.title) && !body && !image && buttons.length === 0;
}

type Draft = { kind: "frame"; notice: Notice } | { kind: "duty"; duty: DutyColumn } | { kind: "cell"; cell: WeekCell } | { kind: "links" } | { kind: "calendar" } | { kind: "card"; notice: Notice | null; region: "left" | "right" };

export function StartPage({ data }: { data: StartDashboard }) {
  const router = useRouter();
  const { user } = useCurrentUserState();
  const [selectedIso, setSelectedIso] = useState(data.today);
  const [canEdit, setCanEdit] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pane, setPane] = useState<"week" | "nieuws" | "school">("week");
  const left = data.notices.filter((notice) => notice.region === "left" && (canEdit || !emptyForVisitor(notice)));
  const center = data.notices.filter((notice) => notice.region === "center" && (canEdit || !emptyForVisitor(notice)));
  const right = data.notices.filter((notice) => notice.region === "right" && (canEdit || !emptyForVisitor(notice)));
  const menuLinks = data.links.filter((link) => link.showInMenu && link.url);

  useEffect(() => {
    canEditHome().then(setCanEdit).catch(() => setCanEdit(false));
  }, []);

  function saved() {
    setDraft(null);
    void router.invalidate();
  }

  function editNotice(notice: Notice, region: "left" | "right" | "center") {
    if (notice.layout === "card" && region !== "center") setDraft({ kind: "card", notice, region });
    else setDraft({ kind: "frame", notice });
  }

  return (
    <PlatformShell data={data}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4">
        {user ? <TodayBoard /> : null}
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-chip p-1 lg:hidden" role="tablist" aria-label="Startpagina">
          {([["week", "Week"], ["nieuws", "Nieuws"], ["school", "School"]] as const).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={pane === id} onClick={() => setPane(id)} className={`h-11 rounded-xl text-sm font-semibold ${pane === id ? "bg-surface text-ink shadow-soft" : "text-muted"}`}>{label}</button>
          ))}
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(240px,280px)_minmax(0,1fr)_minmax(240px,300px)]">
        <aside id="mededelingen" className={`${pane === "nieuws" ? "flex" : "hidden"} order-2 scroll-mt-20 flex-col gap-3 lg:order-1 lg:flex`}>
          <div className="flex items-center justify-between gap-2 px-1">
            <h1 className="flex items-center gap-2 text-lg font-semibold text-ink">
              <Megaphone className="size-5 text-ihh-blue" aria-hidden />
              Mededelingen
            </h1>
            {canEdit ? (
              <button type="button" onClick={() => setDraft({ kind: "card", notice: null, region: "left" })} className="inline-flex h-9 items-center gap-1 rounded-xl border border-line bg-surface px-2 text-sm font-medium text-ihh-blue hover:bg-ihh-blue-soft">
                <ImagePlus className="size-4" aria-hidden />
                Kaart
              </button>
            ) : null}
          </div>
          {left.map((notice) => (
            <NoticeBlock key={notice.id} notice={notice} links={data.links} onEdit={canEdit ? () => editNotice(notice, "left") : undefined} />
          ))}
        </aside>
        <div className={`${pane === "week" ? "flex" : "hidden"} order-1 min-w-0 flex-col gap-4 lg:order-2 lg:flex`}>
          <WeekBoard
            duties={data.duties}
            weeks={data.weeks}
            selectedIso={selectedIso}
            onEditDuty={canEdit ? (duty) => setDraft({ kind: "duty", duty }) : undefined}
            onEditCell={canEdit ? (cell) => setDraft({ kind: "cell", cell }) : undefined}
            onEditBoard={canEdit ? () => setDraft({ kind: "calendar" }) : undefined}
          />
          {center.map((notice) => (
            <NoticeBlock key={notice.id} notice={notice} links={data.links} onEdit={canEdit ? () => editNotice(notice, "center") : undefined} />
          ))}
        </div>
        <aside className={`${pane === "school" ? "flex" : "hidden"} order-3 flex-col gap-3 lg:flex`}>
          {canEdit ? (
            <div className="flex justify-end px-1">
              <button type="button" onClick={() => setDraft({ kind: "card", notice: null, region: "right" })} className="inline-flex h-9 items-center gap-1 rounded-xl border border-line bg-surface px-2 text-sm font-medium text-ihh-blue hover:bg-ihh-blue-soft">
                <ImagePlus className="size-4" aria-hidden />
                Kaart rechts
              </button>
            </div>
          ) : null}
          <MonthCalendar today={data.today} selectedIso={selectedIso} onSelect={(iso) => { setSelectedIso(iso); setPane("week"); }} />
          {right.map((notice) => (
            <NoticeBlock key={notice.id} notice={notice} links={data.links} onEdit={canEdit ? () => editNotice(notice, "right") : undefined} />
          ))}
          <section className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
                <Link2 className="size-4 text-ihh-blue" aria-hidden />
                Links
              </h2>
              {canEdit ? <EditButton label="Links aanpassen" onClick={() => setDraft({ kind: "links" })} /> : null}
            </div>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {menuLinks.map((link) => (
                <li key={link.id}>
                  <a href={link.url ?? "#"} className="font-medium text-ihh-blue underline decoration-ihh-blue/30 underline-offset-2" target="_blank" rel="noreferrer">{link.label}</a>
                </li>
              ))}
            </ul>
          </section>
        </aside>
        </div>
      </div>
      {draft ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/30 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Aanpassen">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface p-4 shadow-soft">
            <h2 className="mb-3 text-lg font-semibold">
              {draft.kind === "links" ? "Links" : draft.kind === "frame" ? "Kader" : draft.kind === "duty" ? "Kolom" : draft.kind === "calendar" ? "Weekkalender" : draft.kind === "card" ? "Kaart" : "Dag"}
            </h2>
            {draft.kind === "frame" ? <FrameEditor notice={draft.notice} links={data.links} onClose={() => setDraft(null)} onSaved={saved} /> : null}
            {draft.kind === "duty" ? <DutyEditor duty={draft.duty} onClose={() => setDraft(null)} onSaved={saved} /> : null}
            {draft.kind === "cell" ? <CellEditor cell={draft.cell} onClose={() => setDraft(null)} onSaved={saved} /> : null}
            {draft.kind === "links" ? <LinksEditor links={data.links} onClose={() => setDraft(null)} onSaved={saved} /> : null}
            {draft.kind === "calendar" ? <CalendarEditor weeks={data.weeks} onClose={() => setDraft(null)} onSaved={saved} /> : null}
            {draft.kind === "card" ? <CardEditor notice={draft.notice} links={data.links} region={draft.region} onClose={() => setDraft(null)} onSaved={saved} /> : null}
          </div>
        </div>
      ) : null}
    </PlatformShell>
  );
}