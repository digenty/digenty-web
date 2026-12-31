import { FormatPart, NoteFormat, NotePer, PartRole, PartType } from "../types";

export const PART_TYPES: Record<PartType, { title: string; description: string }> = {
  WRITE: { title: "Writing box", description: "Text, headings, tables and pictures" },
  LIST: { title: "Short list", description: "One point on each line" },
  STEPS: { title: "Steps with minutes", description: "Each step has its own time" },
  TABLE: { title: "Table", description: "Rows and columns" },
  QUIZ: { title: "Questions with answers", description: "Students answer, the app marks it" },
  OPEN_QUESTIONS: { title: "Open questions", description: "Students explain, a teacher marks it" },
  FILE: { title: "File or photo", description: "Slides, charts or pictures" },
  PREPARATION: { title: "Two boxes", description: "What students know, and materials" },
  STUDENT_NOTE: { title: "Full student note", description: "Main idea, key words, example, files" },
};

export const PART_ROLES: Record<PartRole, string> = {
  OBJECTIVES: "Objectives",
  PREPARATION: "Preparation",
  STEPS: "Teaching steps",
  STUDENT_NOTE: "Student note",
  QUICK_CHECK: "Quick check",
  HOMEWORK: "Homework",
  NONE: "Nothing special",
};

export const NOTE_PER: Record<NotePer, string> = { LESSON: "Lesson", WEEK: "Week", TOPIC: "Topic" };

export const LESSON_LENGTHS = ["30", "35", "40", "45", "60", "80"];

const STUDENTS = { forStudents: true };
const OPTIONAL = { required: false };

const part = (id: string, name: string, type: PartType, role: PartRole, help = "", extra: Partial<FormatPart> = {}): FormatPart => ({
  id,
  name,
  type,
  role,
  help,
  forStudents: false,
  required: true,
  aiHelp: true,
  ...extra,
});

const format = (id: string, name: string, description: string, per: NotePer, parts: FormatPart[]): NoteFormat => ({
  id,
  name,
  description,
  per,
  lessonMinutes: 40,
  parts,
});

const objectives = part("objectives", "Objectives", "LIST", "OBJECTIVES", "By the end of the lesson, students can…", STUDENTS);
const steps = part("steps", "Lesson steps", "STEPS", "STEPS", "What you do and what students do, minute by minute.");
const studentNote = part(
  "studentNote",
  "Student note",
  "STUDENT_NOTE",
  "STUDENT_NOTE",
  "Write to the student. Short sentences work best on a phone.",
  STUDENTS,
);
const quickCheck = part("quickCheck", "Quick check", "QUIZ", "QUICK_CHECK", "Short questions show you who understood.", {
  ...STUDENTS,
  minQuestions: 3,
});
const homework = part("homework", "Homework", "WRITE", "HOMEWORK", "e.g. Exercise 5b, questions 1 to 5", { ...STUDENTS, ...OPTIONAL });

export const STANDARD_FORMAT = format("standard", "Standard lesson note", "Covers the lesson, a student note and a quick check", "LESSON", [
  objectives,
  part("preparation", "Before the lesson", "PREPARATION", "PREPARATION", "Get yourself ready."),
  steps,
  studentNote,
  quickCheck,
  homework,
]);

export const DETAILED_FORMAT = format("detailed", "Detailed lesson plan", "For schools that prepare for inspection", "LESSON", [
  { ...objectives, help: "What students should be able to do by the end" },
  part("known", "What students already know", "LIST", "PREPARATION"),
  part("materials", "Teaching materials", "LIST", "PREPARATION", "Charts, books and things you will bring"),
  { ...steps, id: "presentation", name: "Presentation", help: "Introduction, main steps and class activity" },
  part("board", "Board summary", "WRITE", "STUDENT_NOTE", "Exactly what students copy from the board", STUDENTS),
  { ...quickCheck, id: "evaluation", name: "Evaluation" },
  { ...homework, id: "assignment", name: "Assignment" },
  part("references", "Reference books", "LIST", "NONE", "Title and page", OPTIONAL),
]);

export const PRACTICAL_FORMAT = format("practical", "Practical lesson", "For science, technology and home economics", "LESSON", [
  objectives,
  part("apparatus", "Apparatus", "LIST", "PREPARATION", "Everything each group needs"),
  part("safety", "Safety rules", "LIST", "NONE", "What students must do to stay safe", STUDENTS),
  { ...steps, name: "Steps" },
  part("results", "Results table", "TABLE", "NONE", "What students will record", {
    ...STUDENTS,
    ...OPTIONAL,
    columns: ["What we tested", "What we saw"],
  }),
  part("findings", "What we found", "WRITE", "STUDENT_NOTE", "The conclusion students copy", STUDENTS),
  quickCheck,
]);

/** For schools whose note is what students read, not a plan for the teacher. */
export const WEEKLY_CLASS_FORMAT = format("weeklyClass", "Weekly class note", "For schools that give students the full note", "WEEK", [
  part("introduction", "Introduction", "WRITE", "NONE", "A few lines to open the topic", { ...STUDENTS, ...OPTIONAL }),
  { ...objectives, name: "Learning objectives", help: "By the end of this week, students can…" },
  part("classNote", "Class note", "WRITE", "STUDENT_NOTE", "The full note. Use headings, tables and pictures.", STUDENTS),
  part("experiment", "Experiment", "WRITE", "NONE", "Aim, materials, steps and what students should find", { ...STUDENTS, ...OPTIONAL }),
  part("evaluation", "Evaluation", "OPEN_QUESTIONS", "QUICK_CHECK", "Questions students answer in their own words", { ...STUDENTS, minQuestions: 3 }),
  { ...homework, id: "assignment", name: "Assignment", help: "What students do at home" },
]);

/** The ready formats a school can start from. */
export const FORMAT_TEMPLATES: NoteFormat[] = [
  format("simple", "Simple note", "For small schools, or teachers new to the app", "LESSON", [objectives, steps, studentNote]),
  STANDARD_FORMAT,
  DETAILED_FORMAT,
  format("weekly", "Weekly plan", "One page covers the whole week", "WEEK", [
    part("weekTopic", "Topic for the week", "WRITE", "NONE", "What the week is about", STUDENTS),
    objectives,
    part("days", "Plan for each day", "TABLE", "STEPS", "One row for each day", { columns: ["Day", "What you teach", "What students do"] }),
    studentNote,
    { ...quickCheck, name: "End of week test" },
    homework,
  ]),
  WEEKLY_CLASS_FORMAT,
  format("nursery", "Nursery and early years", "Built around a theme and activities", "WEEK", [
    part("theme", "Theme", "WRITE", "NONE", "e.g. My family", STUDENTS),
    { ...objectives, name: "What children will learn" },
    part("activities", "Activities", "TABLE", "STEPS", "One row for each day", { columns: ["Day", "Activity"] }),
    part("songs", "Songs and stories", "LIST", "NONE", "", OPTIONAL),
    part("bring", "Things to bring", "LIST", "PREPARATION", "", OPTIONAL),
    part("noticed", "What we noticed", "WRITE", "NONE", "Fill this in after the week", OPTIONAL),
  ]),
  PRACTICAL_FORMAT,
];

/** Extra parts schools often add. */
export const READY_PARTS: FormatPart[] = [
  part("classActivity", "Class activity", "WRITE", "NONE", "Something students do together", { ...STUDENTS, ...OPTIONAL }),
  part("lessonSummary", "Lesson summary", "WRITE", "NONE", "The main points in a few lines", { ...STUDENTS, ...OPTIONAL }),
  part("slowerLearners", "Help for slower learners", "WRITE", "NONE", "What to do for students who need more time", OPTIONAL),
  part("keyWords", "Key words", "LIST", "NONE", "New words and what they mean", { ...STUDENTS, ...OPTIONAL }),
  part("openQuestions", "Open questions", "OPEN_QUESTIONS", "QUICK_CHECK", "Questions students answer in their own words", {
    ...STUDENTS,
    ...OPTIONAL,
    minQuestions: 3,
  }),
  part("slides", "Slides and charts", "FILE", "NONE", "Files or photos students can open", { ...STUDENTS, ...OPTIONAL }),
  part("howItWent", "How the lesson went", "WRITE", "NONE", "The teacher fills this in after the lesson", OPTIONAL),
];

export const newPart = (): FormatPart => part(crypto.randomUUID(), "", "WRITE", "NONE", "", OPTIONAL);

/** Sample of what AI reads from a school's own form. */
export const READ_PARTS: FormatPart[] = [
  { ...objectives, name: "Behavioural Objectives" },
  part("entry", "Entry Behaviour", "LIST", "PREPARATION"),
  part("instructional", "Instructional Materials", "LIST", "PREPARATION"),
  { ...steps, id: "presentation", name: "Presentation" },
  part("board", "Board Summary", "WRITE", "STUDENT_NOTE", "", STUDENTS),
  { ...quickCheck, id: "evaluation", name: "Evaluation" },
  { ...homework, id: "assignment", name: "Assignment" },
];

export const REMARKS_PART = part("remarks", "Remarks", "WRITE", "NONE", "Fill this in after the lesson", OPTIONAL);

export const visibleParts = (noteFormat: NoteFormat) => noteFormat.parts.filter(item => !item.hidden);

/** Students need something to learn from, so a format always keeps teaching steps or a student note. */
export const canTeachFrom = (parts: FormatPart[]) => parts.some(item => !item.hidden && (item.role === "STEPS" || item.role === "STUDENT_NOTE"));
