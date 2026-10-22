export type CareCategory = "care" | "discipline" | "medical" | "parents" | "council" | "clb";
export type CareAudience = "family" | "teachers" | "internal";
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
  audience: CareAudience;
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
  photo: string;
  number: string;
  tutors: string[];
  contacts: { name: string; email: string }[];
  notes: CareNote[];
  measures: CareMeasure[];
  incidents: CareIncident[];
  leftOn: string;
  canWrite: boolean;
  canShare: boolean;
  canModerate: boolean;
};

export type CareIncident = {
  id: string;
  notedOn: string;
  kind: string;
  fact: string;
  sanction: string;
  detentionOn: string;
};

export type CareSignal = { id: string; name: string; detail: string };

export type CareDesk = {
  role: CareRole;
  students: CareStudent[];
  file: CareFile | null;
  team: { userId: string; name: string; email: string }[];
  alerts: CareSignal[];
  detentions: CareSignal[];
};
