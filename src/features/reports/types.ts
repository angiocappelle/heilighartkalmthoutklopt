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

export type ReportPeriod = { id: string; name: string; published: boolean; year_label?: string };

export type ReportReleasePeriod = {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  published: boolean;
};

export type ReportReleaseYear = {
  label: string;
  phase: "open" | "archive" | "next" | "loose";
  periods: ReportReleasePeriod[];
};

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

export type ReportAbsences = {
  unexcused: number;
  excused: number;
  late: number;
};

export type ReportStudent = {
  id: string;
  name: string;
  classId: string;
  className: string;
  council: string;
  absences: ReportAbsences;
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

export type Attest = "" | "A" | "B" | "C";

export type DeliberationMark = { name: string; value: number | null; fail: boolean };

export type DeliberationRow = {
  studentId: string;
  name: string;
  average: number | null;
  fails: number;
  suggestion: "A" | "B" | "C";
  attest: Attest;
  clause: string;
  warning: string;
  holidayTask: string;
  marks: DeliberationMark[];
};

export type DeliberationSheet = {
  visible: boolean;
  canEdit: boolean;
  periodId: string;
  periodName: string;
  classId: string;
  className: string;
  failBelow: number;
  rows: DeliberationRow[];
};
