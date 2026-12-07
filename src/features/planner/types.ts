export type PlanKind = "lesson" | "task" | "test";
export type PlanFilter = "all" | "lessons" | "tasks" | "tests";

export type PlanScale = "" | "small" | "large" | "exam" | "material";

export type PlanMark = {
  id: string;
  kind: "task" | "test";
  scale: PlanScale;
  title: string;
  body: string;
  linkUrl: string;
  fileName: string | null;
};

export type PlanCell = {
  slotId: string;
  classId: string;
  className: string;
  subjectId: string;
  subject: string;
  teacher: string;
  room: string;
  day: number;
  period: number;
  canEdit: boolean;
  topic: string;
  homework: string;
  linkUrl: string;
  lessonId: string | null;
  fileName: string | null;
  marks: PlanMark[];
};

export type PlanHour = { className: string; subject: string; hours: number };

export type TimetableLesson = {
  day: number;
  period: number;
  subject: string;
  teacher: string;
  teacherName: string;
  room: string;
  className: string;
};

export type TimetableBoard = {
  mode: "klas" | "lokaal";
  title: string;
  classId: string;
  room: string;
  classes: { id: string; name: string }[];
  rooms: string[];
  lessons: TimetableLesson[];
};


export type ImportReport = {
  imported: number;
  kept: number;
  classes: number;
  conflicts: string[];
  unmatchedClasses: string[];
  unmatchedTeachers: string[];
  hours: PlanHour[];
};

export type PlanTodo = {
  id: string;
  date: string;
  title: string;
  detail: string;
  tone: "test" | "task" | "remind" | "personal" | "meeting";
  mine: boolean;
};

export type PlanDayItem = {
  id: string;
  date: string;
  period: number;
  title: string;
  detail: string;
  tone: "personal" | "remind" | "meeting" | "extra" | "pupil";
  mine: boolean;
  subject: string;
};

export type OwnPlan = {
  id: string;
  kind: "personal" | "meeting" | "pupils" | "extra";
  title: string;
  note: string;
  date: string;
  time: string;
  period: number;
  remind: boolean;
  classId: string;
  students: { id: string; name: string }[];
  teachers: { id: string; name: string }[];
};

export type SubjectColor = { subject: string; color: string };

export const subjectPalette = ["#327E9E", "#FF7F50", "#2F6B4F", "#7A4E9A", "#C44848", "#B86E00", "#1F6F8B", "#5C6B7A"] as const;

export function subjectKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 80);
}

export type PlannerWeek = {
  role: "admin" | "teacher" | "student" | "parent" | "member";
  weekStart: string;
  days: { day: number; date: string; label: string }[];
  periods: number[];
  cells: PlanCell[];
  dayItems: PlanDayItem[];
  colors: SubjectColor[];
  canPlan: boolean;
  hours: PlanHour[];
  classes: { id: string; name: string }[];
  teachers: { id: string; name: string }[];
  children: { id: string; name: string; className: string | null }[];
  activeClassId: string;
  activeTeacherId: string;
  viewName: string;
  activeChildId: string;
  ownsLessons: boolean;
  feedPath: string;
};
