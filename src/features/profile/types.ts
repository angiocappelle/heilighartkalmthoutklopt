export type Language = "nl" | "fr" | "en";
export type AccountRole = "admin" | "teacher" | "student" | "parent" | "member";

export type GuardianSlot = {
  slot: 1 | 2 | 3;
  name: string;
  email: string;
  hasLogin?: boolean;
  also?: string[];
};

export type ParentLogin = {
  name: string;
  email: string;
  password: string;
  fresh: boolean;
  mailed: boolean;
  children: string[];
};

export type KnownParent = {
  email: string;
  name: string;
  hasLogin: boolean;
  welcomed: boolean;
  children: { id: string; name: string; className: string | null }[];
};

export type WelcomeDesk = {
  waiting: number;
  mailReady: boolean;
};

export type WelcomeBatch = {
  sent: number;
  failed: number;
  left: number;
  mailReady: boolean;
  logins: ParentLogin[];
};

export type FamilySwitch = {
  activeId: string;
  children: { id: string; name: string; className: string | null; guardianId: string }[];
};

export type MyAccount = {
  role: AccountRole;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  photo: string;
  className: string | null;
  studentNumber: string;
  code: string;
  assignments: string[];
  personId: string | null;
  personKind: "student" | "teacher" | null;
  language: Language;
  notifyMail: boolean;
  notifyPlanner: boolean;
  notifyGrades: boolean;
  hasPassword: boolean;
  student: { id: string; name: string; className: string | null; photo: string } | null;
  guardians: [GuardianSlot, GuardianSlot, GuardianSlot];
  children: FamilyChild[];
  viewing: { kind: "student" | "teacher" | "parent"; name: string } | null;
  duty: "" | "beheerder" | "secretariaat" | "directie";
};

export type FamilyChild = {
  id: string;
  name: string;
  className: string | null;
  planner: { id: string; title: string; body: string; dueOn: string | null }[];
  grades: { id: string; subject: string; score: number; maxScore: number; note: string; gradedOn: string }[];
};

export type SchoolDesk = {
  classes: { id: string; name: string }[];
  students: { id: string; name: string; className: string | null }[];
  planner: { id: string; className: string; title: string; dueOn: string | null }[];
  grades: { id: string; studentName: string; subject: string; score: number; maxScore: number }[];
};

export type AccessPerson = {
  kind: "student" | "teacher" | "parent";
  id: string;
  name: string;
  email: string;
  detail: string;
};

export type SentMail = {
  to: string;
  subject: string;
  text: string;
  link: string;
  status: "sent" | "queued";
  note: string;
};

export type MailLog = SentMail & {
  id: string;
  createdAt: string;
  fresh: boolean;
};

export type MailLink = {
  host: string;
  port: number;
  username: string;
  from: string;
  hasPassword: boolean;
};
