export type SchoolClass = {
  id: string;
  name: string;
  studentCount: number;
};

export type StudentParent = {
  slot: number;
  name: string;
  email: string;
};

export type Student = {
  id: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
  classId: string | null;
  className: string | null;
  email: string;
  absentDays: number;
  leavesOn: string;
  parents: StudentParent[];
};

export type Roster = {
  classes: SchoolClass[];
  students: Student[];
};

export type ImportRow = {
  firstName: string;
  lastName: string;
  className: string;
  studentNumber: string;
  email?: string;
};

export type ImportResult = {
  created: number;
  updated: number;
  classesCreated: number;
};
