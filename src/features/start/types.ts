export type Course = {
  id: string;
  name: string;
  groupLabel: string;
  sortOrder: number;
};

export type ExternalLink = {
  id: string;
  label: string;
  url: string | null;
  placement: string;
  showInMenu: boolean;
  sortOrder: number;
};

export type NoticeAction = {
  id: string;
  noticeId: string;
  label: string;
  kind: "link" | "icon";
  linkPlacement: string | null;
  sortOrder: number;
};

export type Notice = {
  id: string;
  region: "left" | "center" | "right";
  layout: "myro" | "links" | "incident" | "title" | "banner" | "zip-links" | "file" | "solo-link" | "card";
  title: string;
  body: string;
  image: string;
  sortOrder: number;
  actions: NoticeAction[];
};

export type DutyColumn = {
  position: number;
  heading: string;
  detail: string;
};

export type WeekCell = {
  weekIndex: number;
  dayIndex: number;
  dayLabel: string;
  body: string;
};

export type StartDashboard = {
  today: string;
  courses: Course[];
  links: ExternalLink[];
  notices: Notice[];
  duties: DutyColumn[];
  weeks: WeekCell[];
};
