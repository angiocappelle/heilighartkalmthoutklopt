export type ClassOption = {
  id: string;
  name: string;
};

export type SubjectOption = {
  id: string;
  name: string;
};

export type TeacherSubject = {
  id: string;
  subjectId: string;
  name: string;
  classIds: string[];
};

export type Teacher = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  code: string;
  mfa: boolean;
  subjects: TeacherSubject[];
};

export type StaffBoard = {
  teachers: Teacher[];
  classes: ClassOption[];
  subjects: SubjectOption[];
};
