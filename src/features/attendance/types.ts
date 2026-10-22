export type AttendanceStatus = "present" | "late" | "absent" | "excused";

export type RollStudent = {
  id: string;
  name: string;
  photo: string;
  status: AttendanceStatus;
  code: string;
  minutesLate: number | null;
  note: string;
  notice: string;
  alert: string;
};

export type AttendanceRoll = {
  id: string;
  className: string;
  subject: string;
  period: number;
  date: string;
  confirmed: boolean;
  students: RollStudent[];
};

export type LessonChip = {
  slotId: string;
  classId: string;
  className: string;
  subject: string;
  period: number;
  confirmed: boolean;
};

export type OfficeRow = {
  rollId: string;
  studentId: string;
  name: string;
  className: string;
  period: number;
  subject: string;
  status: AttendanceStatus;
  minutesLate: number | null;
  note: string;
  parents: string;
};

export type AttendanceHome = {
  role: "admin" | "teacher" | "student" | "parent" | "member";
  date: string;
  lessons: LessonChip[];
  roll: AttendanceRoll | null;
  office: OfficeRow[];
  openFirstHour: { className: string; subject: string }[];
  summary: { present: number; late: number; absent: number; excused: number } | null;
  history: { date: string; period: number; subject: string; status: AttendanceStatus; minutesLate: number | null; note: string }[];
  notices: { id: string; studentName: string; startsOn: string; endsOn: string; reason: string; fileName: string }[];
  children: { id: string; name: string }[];
  childId: string;
  periods: { id: string; name: string; startsOn: string; endsOn: string }[];
  classes: { id: string; name: string }[];
};
