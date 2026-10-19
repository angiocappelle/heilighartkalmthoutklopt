export type ReportLayout = {
  schoolYear: string;
  title: string;
  footerLeft: string;
  footerRight: string;
  failBelow: number;
  showHours: boolean;
  asPercent: boolean;
  councilLabel: string;
  tutorLabel: string;
  parentLabel: string;
  preset: "classic" | "compact";
  blocks: string;
  logo: string;
};

export type ReportPeriod = { id: string; name: string; published: boolean };

export type ReportClass = {
  id: string;
  name: string;
  grade: string;
  tutorIds: [string, string];
  tutorNames: string;
};

export type ReportSubject = {
  id: string;
  name: string;
  hours: number;
  canEdit: boolean;
};

export type ReportScore = {
  subjectId: string;
  value: number | null;
  comment: string;
};

export type ReportStudent = {
  id: string;
  name: string;
  classId: string;
  className: string;
  council: string;
  scores: ReportScore[];
};

export type ReportHome = {
  role: "admin" | "teacher" | "student" | "parent" | "member";
  layout: ReportLayout;
  periods: ReportPeriod[];
  periodId: string;
  published: boolean;
  classes: ReportClass[];
  teachers: { id: string; name: string }[];
  classId: string;
  subjects: ReportSubject[];
  students: ReportStudent[];
  canCouncil: boolean;
  locked: boolean;
};
