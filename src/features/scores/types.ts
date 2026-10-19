export type ScoreKind = "permanent" | "task" | "test" | "exam";

export type ScorePeriod = {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  published: boolean;
};

export type ScoreCourse = {
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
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
};

export type ScoreStudent = {
  id: string;
  name: string;
  conduct: string;
};

export type ScoreSubject = {
  subject: string;
  average: number | null;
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
  }[];
};

export type ScoreBook = {
  role: "admin" | "teacher" | "student" | "parent" | "member";
  periods: ScorePeriod[];
  periodId: string;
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
  hideScores: boolean;
  canEdit: boolean;
};
