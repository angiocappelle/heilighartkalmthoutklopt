import type { ReportKind, ScoreKind, ScoreRule } from "@/features/scores/calc";

export type { ReportKind, ScoreKind, ScoreRule };

export type ScorePeriod = {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  published: boolean;
  frozen: boolean;
  weight: number;
  kind: ReportKind;
};

export type ScoreCourse = {
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  done: number;
  total: number;
};

export type ScoreColumn = {
  id: string;
  title: string;
  kind: ScoreKind;
  maxScore: number;
  weight: number;
  date: string;
  visibleOn: string;
};

export type ScoreCell = {
  assessmentId: string;
  studentId: string;
  score: number | null;
  comment: string;
  status: string;
  letter: string;
};

export type ScoreStudent = {
  id: string;
  name: string;
  conduct: string;
  year: number | null;
  alert: string;
};

export type ScoreSubject = {
  subject: string;
  average: number | null;
  base: number;
  dw: number | null;
  exam: number | null;
  provisional: boolean;
  year: number | null;
  dwShare: number;
  noExam: boolean;
  items: {
    id: string;
    title: string;
    kind: ScoreKind;
    score: number | null;
    maxScore: number;
    weight: number;
    date: string;
    comment: string;
    hidden: boolean;
    status: string;
    letter: string;
  }[];
};

export type ScoreBook = {
  role: "admin" | "teacher" | "student" | "parent" | "member";
  periods: ScorePeriod[];
  periodId: string;
  periodStarts: string;
  periodEnds: string;
  courses: ScoreCourse[];
  classId: string;
  subjectId: string;
  children: { id: string; name: string; className: string | null }[];
  childId: string;
  students: ScoreStudent[];
  columns: ScoreColumn[];
  cells: ScoreCell[];
  subjects: ScoreSubject[];
  conduct: string;
  published: boolean;
  frozen: boolean;
  periodWeight: number;
  periodKind: ReportKind;
  carry: { id: string; name: string; weight: number }[];
  carried: { studentId: string; total: number | null }[];
  hideScores: boolean;
  canEdit: boolean;
  rule: ScoreRule;
  subjectRule: ScoreRule;
  ruleScope: "klas" | "vak";
};
