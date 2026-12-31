export type LessonNoteStatus = "NOT_SENT" | "DRAFT" | "TO_REVIEW" | "CHANGES_ASKED" | "APPROVED" | "EDIT_REQUESTED";

/** A teacher asking to change a note that is already sent. */
export type EditRequest = {
  reason: string;
  details: string;
  /** Where the note goes back to if the answer is no. */
  previousStatus: LessonNoteStatus;
};

export type NoteListItem = {
  id: string;
  status: LessonNoteStatus;
  topic: string;
  className: string;
  teacherName: string;
  when: string;
};

/** How teachers fill a part in. */
export type PartType = "WRITE" | "LIST" | "STEPS" | "TABLE" | "QUIZ" | "OPEN_QUESTIONS" | "FILE" | "PREPARATION" | "STUDENT_NOTE";

/** What a part is for, whatever the school calls it. Student results and AI rely on this, never on the name. */
export type PartRole = "OBJECTIVES" | "PREPARATION" | "STEPS" | "STUDENT_NOTE" | "QUICK_CHECK" | "HOMEWORK" | "NONE";

export type FormatPart = {
  id: string;
  name: string;
  type: PartType;
  role: PartRole;
  help: string;
  forStudents: boolean;
  required: boolean;
  aiHelp: boolean;
  /** Hidden parts stay in the format, so what teachers wrote in them is kept. */
  hidden?: boolean;
  /** TABLE parts only. */
  columns?: string[];
  /** QUIZ and OPEN_QUESTIONS parts only. */
  minQuestions?: number;
};

export type NotePer = "LESSON" | "WEEK" | "TOPIC";

export type NoteFormat = {
  id: string;
  name: string;
  description: string;
  per: NotePer;
  lessonMinutes: number;
  parts: FormatPart[];
  /** Replaced by a newer version with the same name. Kept for the classes still using it. */
  retired?: boolean;
};

/** Gives some classes, subjects or a branch a format other than the main one. */
export type FormatAssignment = {
  id: string;
  /** Every branch when left out. */
  branchId?: number;
  branchName?: string;
  /** A class such as "JSS 1" or a subject. Every class and subject when left out. */
  target?: string;
  formatId: string;
};

export type LessonStep = { id: string; name: string; minutes: number; teacherDoes: string; studentsDo: string };

export type KeyWord = { id: string; word: string; meaning: string };

export type QuickQuestion = { id: string; question: string; options: string[]; answer: number };

/** A question students answer in their own words. Only staff see the guide. */
export type OpenQuestion = { id: string; question: string; guide: string };

/** What a teacher wrote in one part. Each part type reads only its own fields. */
export type PartContent = {
  /** Simple HTML: headings, lists, tables and pictures. Pass it through `cleanHtml` before showing it. */
  text?: string;
  list?: string[];
  steps?: LessonStep[];
  rows?: string[][];
  questions?: QuickQuestion[];
  openQuestions?: OpenQuestion[];
  files?: string[];
  priorKnowledge?: string;
  materials?: string;
  mainIdea?: string;
  keyWords?: KeyWord[];
  workedExample?: string;
};

export type NoteContent = Record<string, PartContent>;

export type LessonNoteDraft = {
  topic: string;
  arms: string[];
  /** Keyed by the id of the format part. */
  content: NoteContent;
  /** The checker's comments, keyed by the id of the part they are about. */
  feedback: Partial<Record<string, string>>;
};

/** When a note is for. An empty `days` means the whole week. */
export type LessonPeriod = { termId?: number; week: number; days: string[] };

export type StartMethod = "UPLOAD" | "SCHEME" | "COPY" | "BLANK";

export type NewNoteSetup = {
  method: StartMethod;
  className: string;
  period: LessonPeriod;
  topic: string;
  /** The format when the note was started. Later format changes don't touch it. */
  format: NoteFormat;
  /** The last session note to copy, when `method` is COPY. */
  copyId?: string;
};
