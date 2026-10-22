export type PersonKind = "student" | "teacher" | "parent";
export type RecipientField = "to" | "cc" | "bcc";
export type MailFolder = "inbox" | "drafts" | "sent" | "trash";
export type MailFlag = "" | "green" | "yellow" | "red" | "blue";

export type DirectoryPerson = {
  kind: PersonKind;
  id: string;
  name: string;
  detail: string;
};

export type MailRecipient = {
  field: RecipientField;
  kind: PersonKind;
  personId: string;
  name: string;
};

export type MailListItem = {
  id: string;
  folder: MailFolder;
  senderName: string;
  subject: string;
  preview: string;
  at: string;
  unread: boolean;
  flag: MailFlag;
  toLine: string;
};

export type MailFile = {
  id: string;
  name: string;
  mime: string;
};

export type MailGroupMember = {
  kind: PersonKind;
  personId: string;
  name: string;
};

export type MailGroup = {
  id: string;
  name: string;
  members: MailGroupMember[];
};

export type MailMessage = MailListItem & {
  body: string;
  folder: MailFolder;
  recipients: MailRecipient[];
  files: MailFile[];
  answer: MailRecipient | null;
  ack: boolean;
  acked: boolean;
  ackDone: number;
  ackTotal: number;
};

export type MailDraft = {
  to: MailRecipient[];
  cc: MailRecipient[];
  bcc: MailRecipient[];
  subject: string;
  body: string;
  replyTo?: string;
};
