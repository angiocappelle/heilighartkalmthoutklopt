import { createServerFn } from "@tanstack/react-start";
import { ensureSchoolSchema } from "@/features/profile/schema";
import type {
  Course,
  DutyColumn,
  ExternalLink,
  Notice,
  NoticeAction,
  StartDashboard,
  WeekCell,
} from "@/features/start/types";

type NoticeRow = {
  id: string;
  region: Notice["region"];
  layout: Notice["layout"];
  title: string;
  body: string;
  image: string;
  sort_order: number | string;
};

type ActionRow = {
  id: string;
  notice_id: string;
  label: string;
  kind: string;
  link_placement: string | null;
  sort_order: number | string;
};

function num(value: number | string): number {
  return typeof value === "number" ? value : Number(value);
}

function brusselsToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Brussels",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export const getStartDashboard = createServerFn({ method: "GET" }).handler(async (): Promise<StartDashboard> => {
  try {
    const { getSessionUser } = await import("@/lib/auth/verify.server");
    const { findLock } = await import("@/features/exam/guard.server");
    const user = await getSessionUser();
    if (user && (await findLock(user.id))) {
      return { today: brusselsToday(), courses: [], links: [], notices: [], duties: [], weeks: [] };
    }
  } catch {
    // Zonder sessie blijft de gewone startpagina beschikbaar.
  }
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();

  const [courseRows, linkRows, noticeRows, actionRows, dutyRows, weekRows] = await Promise.all([
    sql<{ id: string; name: string; group_label: string }>`
      select s.id,
             s.name,
             coalesce((
               select string_agg(distinct c.name, ', ')
               from teacher_subjects ts
               join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
               join school_classes c on c.id = tsc.class_id
               where ts.subject_id = s.id
             ), '') as group_label
      from subjects s
      where exists (select 1 from teacher_subjects ts where ts.subject_id = s.id)
      order by s.name
    `,
    sql<{
      id: string;
      label: string;
      url: string | null;
      placement: string;
      show_in_menu: boolean;
      sort_order: number | string;
    }>`
      select id, label, url, placement, show_in_menu, sort_order
      from external_links
      order by sort_order, label
    `,
    sql<NoticeRow>`
      select id, region, layout, title, body, image, sort_order from notices order by sort_order, title
    `,
    sql<ActionRow>`
      select id, notice_id, label, kind, link_placement, sort_order from notice_actions order by sort_order, label
    `,
    sql<{ position: number | string; heading: string; detail: string }>`
      select position, heading, detail from duty_columns order by position
    `,
    sql<{ week_index: number | string; day_index: number | string; day_label: string; body: string }>`
      select week_index, day_index, day_label, body from week_cells order by week_index, day_index
    `,
  ]);

  const actions: NoticeAction[] = actionRows.map((row) => ({
    id: row.id,
    noticeId: row.notice_id,
    label: row.label,
    kind: row.kind === "icon" ? "icon" : "link",
    linkPlacement: row.link_placement,
    sortOrder: num(row.sort_order),
  }));

  const notices: Notice[] = noticeRows.map((row) => ({
    id: row.id,
    region: row.region,
    layout: row.layout,
    title: row.title,
    body: row.body,
    image: row.image ?? "",
    sortOrder: num(row.sort_order),
    actions: actions.filter((action) => action.noticeId === row.id),
  }));

  const courses: Course[] = courseRows.map((row, index) => ({
    id: row.id,
    name: row.name,
    groupLabel: row.group_label,
    sortOrder: index,
  }));

  const links: ExternalLink[] = linkRows.map((row) => ({
    id: row.id,
    label: row.label,
    url: row.url,
    placement: row.placement,
    showInMenu: Boolean(row.show_in_menu),
    sortOrder: num(row.sort_order),
  }));

  const duties: DutyColumn[] = dutyRows.map((row) => ({
    position: num(row.position),
    heading: row.heading,
    detail: row.detail,
  }));

  const weeks: WeekCell[] = weekRows.map((row) => ({
    weekIndex: num(row.week_index),
    dayIndex: num(row.day_index),
    dayLabel: row.day_label,
    body: row.body,
  }));

  return { today: brusselsToday(), courses, links, notices, duties, weeks };
});
