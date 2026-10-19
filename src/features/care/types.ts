export type CareCategory = "care" | "discipline" | "medical" | "parents";
export type MeasureKind = "stimulate" | "compensate" | "remediate" | "dispense";
export type CareRole = "admin" | "care" | "teacher" | "family" | "none";

export type CareStudent = {
  id: string;
  name: string;
  className: string | null;
};

export type CareNote = {
  id: string;
  category: CareCategory;
  title: string;
  body: string;
  confidential: boolean;
  notedOn: string;
  authorName: string;
  mine: boolean;
};

export type CareMeasure = {
  id: string;
  kind: MeasureKind;
  title: string;
  detail: string;
  shared: boolean;
  active: boolean;
};

export type CareFile = {
  student: CareStudent;
  notes: CareNote[];
  measures: CareMeasure[];
  canWrite: boolean;
  canShare: boolean;
  canModerate: boolean;
};

export type CareDesk = {
  role: CareRole;
  students: CareStudent[];
  file: CareFile | null;
  team: { userId: string; name: string; email: string }[];
};
