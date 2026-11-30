export type CourseCard = { id: string; name: string; groupLabel: string; shared: boolean };

export type CoursePost = { id: string; title: string; body: string; at: string };
export type CourseFolder = { id: string; parentId: string | null; name: string; visibleFrom: string; hidden: boolean };
export type CourseFile = { id: string; folderId: string; name: string; link: string; visible: boolean; visibleFrom: string; visibleUntil: string; shown: boolean };
export type CourseLink = { id: string; title: string; url: string; note: string };
export type CourseHandIn = { id: string; at: string; late: boolean; fileName: string; feedback: string; score: number | null; hasReturn: boolean };
export type CourseInbox = { id: string; studentId: string; name: string; className: string; at: string; late: boolean; fileName: string; feedback: string; score: number | null };
export type CourseTask = {
  id: string;
  title: string;
  instructions: string;
  dueAt: string;
  groupWork: boolean;
  maxScore: number;
  hasFile: boolean;
  mine: CourseHandIn | null;
  inbox: CourseInbox[];
};
export type CourseQuiz = { id: string; title: string; mode: "practice" | "exam"; minutes: number | null; questions: number; attempt: { score: number; max: number } | null };
export type CoursePerson = { name: string; kind: "teacher" | "student"; detail: string };

export type CourseRoom = {
  id: string;
  title: string;
  coverage: string;
  shared: boolean;
  multi: boolean;
  canEdit: boolean;
  canHandIn: boolean;
  posts: CoursePost[];
  folders: CourseFolder[];
  files: CourseFile[];
  links: CourseLink[];
  tasks: CourseTask[];
  quizzes: CourseQuiz[];
  people: CoursePerson[];
};

export type QuizQuestion =
  | { id: string; kind: "choice"; prompt: string; choices: string[]; correct: number }
  | { id: string; kind: "gap"; prompt: string; answer: string }
  | { id: string; kind: "match"; prompt: string; pairs: { left: string; right: string }[] }
  | { id: string; kind: "open"; prompt: string };

export type QuizPaper = {
  id: string;
  title: string;
  mode: "practice" | "exam";
  minutes: number | null;
  canEdit: boolean;
  locked: boolean;
  questions: QuizQuestion[];
  attempt: { score: number; max: number; answers: Record<string, string> } | null;
};
