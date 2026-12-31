// Sample data for the lesson notes screens. There is no lesson notes API yet: replace these with query hooks when there is.
import { LessonNoteDraft, LessonNoteStatus, NoteContent, NoteListItem } from "./types";

export const CURRENT_WEEK = { number: 7, dates: "26–30 October", due: "Friday 23 October, 4:00 pm", term: "First term, 2026/2027" };

const note = (id: string, status: LessonNoteStatus, topic: string, className: string, teacherName: string, when: string): NoteListItem => ({
  id,
  status,
  topic,
  className,
  teacherName,
  when,
});

export const WEEK_NOTES: NoteListItem[] = [
  note("1", "TO_REVIEW", "Parts of speech: adverbs", "JSS 1 English Language", "Gloria Adeyemi", "Sent yesterday, 2:32 pm"),
  note("2", "TO_REVIEW", "Rights and duties of citizens", "JSS 1 Civic Education", "Gloria Adeyemi", "Sent yesterday, 2:40 pm"),
  note("3", "TO_REVIEW", "Adding and subtracting fractions", "JSS 1 Mathematics", "Samuel Obi", "Sent yesterday, 5:10 pm"),
  note("4", "TO_REVIEW", "Living and non-living things", "JSS 1 Basic Science", "Sara Taiwo", "Sent today, 8:05 am"),
  note("5", "NOT_SENT", "Simple equations with brackets", "JSS 3 Mathematics", "Samuel Obi", "Not started"),
  note("6", "NOT_SENT", "Electrical energy", "JSS 3 Basic Science", "Sara Taiwo", "Draft started Tuesday"),
  note("7", "NOT_SENT", "Woodwork hand tools", "JSS 2 Basic Technology", "Sara Taiwo", "Not started"),
  note("8", "CHANGES_ASKED", "Source documents: invoices and receipts", "JSS 1 Business Studies", "Samuel Obi", "Sent back yesterday"),
  note("9", "CHANGES_ASKED", "The human skeleton", "JSS 2 Basic Science", "Sara Taiwo", "Sent back today"),
  note("10", "APPROVED", "Expanding algebraic expressions", "JSS 2 Mathematics", "Samuel Obi", "Approved Tuesday"),
  note("11", "APPROVED", "Writing a formal letter", "JSS 2 English Language", "Gloria Adeyemi", "Approved Monday"),
  note("12", "APPROVED", "Summary writing", "JSS 3 English Language", "Gloria Adeyemi", "Approved Monday"),
  note("13", "APPROVED", "Safety in the workshop", "JSS 1 Basic Technology", "Sara Taiwo", "Approved Tuesday"),
  note("14", "EDIT_REQUESTED", "Office equipment", "JSS 2 Business Studies", "Samuel Obi", "Asked today"),
  note("15", "APPROVED", "Voting and elections", "JSS 2 Civic Education", "Gloria Adeyemi", "Approved Tuesday"),
];

export const TEACHER_PROGRESS = [
  { name: "Gloria Adeyemi", sent: 5, expected: 5 },
  { name: "Samuel Obi", sent: 4, expected: 5 },
  { name: "Sara Taiwo", sent: 3, expected: 5 },
];

export const COVERAGE_CLASSES = ["JSS 1", "JSS 2", "JSS 3"];

/** One row per subject, one cell per class in COVERAGE_CLASSES. `null` means the subject isn't taught there. */
export const COVERAGE: { subject: string; teacher: string; cells: (LessonNoteStatus | null)[] }[] = [
  { subject: "Mathematics", teacher: "Samuel Obi", cells: ["TO_REVIEW", "APPROVED", "NOT_SENT"] },
  { subject: "English Language", teacher: "Gloria Adeyemi", cells: ["TO_REVIEW", "APPROVED", "APPROVED"] },
  { subject: "Basic Science", teacher: "Sara Taiwo", cells: ["TO_REVIEW", "CHANGES_ASKED", "NOT_SENT"] },
  { subject: "Basic Technology", teacher: "Sara Taiwo", cells: ["APPROVED", "NOT_SENT", null] },
  { subject: "Business Studies", teacher: "Samuel Obi", cells: ["CHANGES_ASKED", "EDIT_REQUESTED", null] },
  { subject: "Civic Education", teacher: "Gloria Adeyemi", cells: ["TO_REVIEW", "APPROVED", null] },
];

/** The sample notes below were written in the standard format, so their content is keyed by its parts. */
export const FRACTIONS_NOTE: LessonNoteDraft = {
  topic: "Adding and subtracting fractions",
  arms: ["JSS 1A", "JSS 1B"],
  content: {
    objectives: {
      list: [
        "Find a common denominator for two fractions",
        "Add two fractions with different denominators",
        "Subtract two fractions and simplify the answer",
      ],
    },
    preparation: {
      priorKnowledge: "How to find equivalent fractions and the lowest common multiple.",
      materials: "Paper strips, two oranges, fraction chart, New General Mathematics Book 1.",
    },
    steps: {
      steps: [
        {
          id: "s1",
          name: "Introduction",
          minutes: 5,
          teacherDoes: "Share one orange between two students, then between three. Ask who got more.",
          studentsDo: "Say which share is bigger and why.",
        },
        {
          id: "s2",
          name: "Common denominators",
          minutes: 10,
          teacherDoes: "Show 1/2 and 1/3 as strips. Cut both into sixths.",
          studentsDo: "Fold paper strips and count the sixths.",
        },
        {
          id: "s3",
          name: "Worked examples",
          minutes: 12,
          teacherDoes: "Solve one addition and one subtraction on the board.",
          studentsDo: "Copy the steps and explain each one aloud.",
        },
        {
          id: "s4",
          name: "Practice in pairs",
          minutes: 8,
          teacherDoes: "Move round the class and help pairs that are stuck.",
          studentsDo: "Solve three questions with a partner.",
        },
        {
          id: "s5",
          name: "Wrap up",
          minutes: 5,
          teacherDoes: "Ask for the three steps from memory.",
          studentsDo: "Answer the quick check on the board.",
        },
      ],
    },
    studentNote: {
      mainIdea:
        "Fractions can only be added or subtracted when they are cut into the same size pieces. The number of pieces is the denominator. If the denominators are different, change both fractions first, then add or subtract the top numbers.",
      keyWords: [
        { id: "w1", word: "Denominator", meaning: "The bottom number. How many equal pieces make one whole." },
        { id: "w2", word: "Common denominator", meaning: "A bottom number that both fractions can share." },
      ],
      workedExample: "",
      files: ["Fraction strips.jpg"],
    },
    quickCheck: {
      questions: [
        { id: "q1", question: "What is 1/4 + 1/2?", options: ["2/6", "3/4", "1/6"], answer: 1 },
        { id: "q2", question: "", options: ["", "", ""], answer: -1 },
        { id: "q3", question: "", options: ["", "", ""], answer: -1 },
      ],
    },
    homework: { text: "" },
  },
  feedback: {},
};

export const RECEIPTS_NOTE: LessonNoteDraft = {
  topic: "Source documents: invoices and receipts",
  arms: ["JSS 1A", "JSS 1B"],
  content: {
    objectives: { list: ["Say what a source document is", "Tell an invoice from a receipt", "Fill in a simple receipt"] },
    preparation: {
      priorKnowledge: "Buying and selling, and why businesses keep records.",
      materials: "Real shop receipts, a blank invoice, Business Studies for JSS Book 1.",
    },
    steps: {
      steps: [
        {
          id: "s1",
          name: "Introduction",
          minutes: 5,
          teacherDoes: "Pass round real receipts from a shop.",
          studentsDo: "Say where each one came from.",
        },
        {
          id: "s2",
          name: "Invoice or receipt?",
          minutes: 20,
          teacherDoes: "Explain both documents on the board.",
          studentsDo: "Listen and copy the note.",
        },
        {
          id: "s3",
          name: "Fill in a receipt",
          minutes: 10,
          teacherDoes: "Call out a sale and guide the class.",
          studentsDo: "Fill in a blank receipt.",
        },
        { id: "s4", name: "Wrap up", minutes: 5, teacherDoes: "Ask three quick questions.", studentsDo: "Answer in their books." },
      ],
    },
    studentNote: {
      mainIdea:
        "A source document is the first paper that proves a sale happened. An invoice asks the buyer to pay. A receipt shows the buyer has paid.",
      keyWords: [
        { id: "w1", word: "Invoice", meaning: "A request for payment." },
        { id: "w2", word: "Receipt", meaning: "Proof that payment was made." },
      ],
      workedExample:
        "Mama Ngozi sells 3 books at ₦500 each.\nTotal: 3 × ₦500 = ₦1,500.\nShe gives an invoice for ₦1,500.\nThe buyer pays, so she gives a receipt for ₦1,500.",
      files: ["Blank receipt.pdf"],
    },
    quickCheck: {
      questions: [
        { id: "q1", question: "Which one asks for payment?", options: ["Invoice", "Receipt", "Diary"], answer: 0 },
        { id: "q2", question: "When do you give a receipt?", options: ["Before payment", "After payment", "Never"], answer: 1 },
        { id: "q3", question: "What is 3 × ₦500?", options: ["₦800", "₦1,500", "₦3,500"], answer: 1 },
      ],
    },
    homework: { text: "Bring one receipt from home." },
  },
  feedback: {
    steps: "20 minutes of explaining is long for JSS 1. Give students something to do in this step.",
    studentNote: "Please add a picture of an invoice so they can see one.",
  },
};

/** The classes and subjects the signed-in teacher takes. */
export const TEACHER_CLASSES = ["JSS 3 Mathematics", "JSS 2 Mathematics", "JSS 1 Mathematics", "JSS 2 Business Studies", "JSS 1 Business Studies"];

/** Weekly goals from the scheme of work, keyed by topic. They become a new note's starting objectives. */
export const SCHEME_GOALS: Record<string, string[]> = {
  "Simple equations with brackets": [
    "Expand a bracket in an equation",
    "Solve an equation that has brackets",
    "Check the answer by putting it back in",
  ],
  "Adding and subtracting fractions": FRACTIONS_NOTE.content.objectives.list ?? [],
  "Multiplying and dividing fractions": ["Multiply two fractions", "Divide a fraction by a fraction", "Simplify the answer"],
  "Factorising expressions": ["Find the common factor of two terms", "Factorise a simple expression"],
  "Expanding algebraic expressions": ["Multiply a term into a bracket", "Collect like terms"],
  "Source documents: invoices and receipts": RECEIPTS_NOTE.content.objectives.list ?? [],
  "The cash book": ["Say what a cash book is for", "Record money received and money paid"],
};

/** Notes this teacher wrote last session, ready to copy. */
export const PAST_NOTES: { id: string; className: string; week: number; draft: LessonNoteDraft }[] = [
  { id: "p1", className: "JSS 1 Mathematics", week: 7, draft: FRACTIONS_NOTE },
  { id: "p2", className: "JSS 1 Business Studies", week: 7, draft: RECEIPTS_NOTE },
];

/** The fractions note as it was sent for review, finished except for the optional homework. */
export const SENT_FRACTIONS: NoteContent = {
  ...FRACTIONS_NOTE.content,
  studentNote: { ...FRACTIONS_NOTE.content.studentNote, workedExample: "1/2 + 1/3 = 3/6 + 2/6 = 5/6" },
  quickCheck: {
    questions: [
      { id: "q1", question: "What is 1/4 + 1/2?", options: ["2/6", "3/4", "1/6"], answer: 1 },
      { id: "q2", question: "What is the lowest common denominator of 1/4 and 1/6?", options: ["10", "12", "24"], answer: 1 },
      { id: "q3", question: "What is 5/6 − 1/3 in its simplest form?", options: ["1/2", "4/3", "3/6"], answer: 0 },
    ],
  },
};

/** A sent note in the practical format. */
export const SENT_LIVING_THINGS: NoteContent = {
  objectives: { list: ["Tell living things from non-living things", "Give three signs that something is alive"] },
  apparatus: { list: ["A potted plant", "A stone", "Hand lens, one for each group"] },
  safety: { list: ["Wash your hands after touching the plant", "Do not put anything in your mouth"] },
  steps: {
    steps: [
      {
        id: "s1",
        name: "Introduction",
        minutes: 5,
        teacherDoes: "Show the plant and the stone. Ask what is different.",
        studentsDo: "Give their ideas.",
      },
      {
        id: "s2",
        name: "Look closely",
        minutes: 25,
        teacherDoes: "Give each group a hand lens and the items.",
        studentsDo: "Fill in the results table.",
      },
      { id: "s3", name: "Wrap up", minutes: 10, teacherDoes: "Go over the results together.", studentsDo: "Copy the conclusion." },
    ],
  },
  results: {
    rows: [
      ["Plant", "Has new leaves"],
      ["Stone", "No change"],
    ],
  },
  findings: { text: "Living things grow, feed and respond. Non-living things do not." },
  quickCheck: {
    questions: [
      { id: "q1", question: "Which one is living?", options: ["Stone", "Plant", "Chair"], answer: 1 },
      { id: "q2", question: "Which is a sign of life?", options: ["Growing", "Being hard", "Being heavy"], answer: 0 },
      { id: "q3", question: "Is water a living thing?", options: ["Yes", "No", "Only when it moves"], answer: 1 },
    ],
  },
};

/** The note used to try out a format, with the questions left empty on purpose. */
export const TRY_NOTE = {
  className: "JSS 3 Mathematics, Week 7",
  topic: "Simple equations with brackets",
  content: {
    objectives: { list: ["Expand a bracket in an equation", "Solve an equation that has brackets"] },
    preparation: { priorKnowledge: "How to solve simple equations and expand brackets", materials: "Chart of the steps, counters" },
    steps: {
      steps: [
        { id: "s1", name: "Introduction", minutes: 5, teacherDoes: "Solve x + 3 = 7 together.", studentsDo: "Say each step." },
        {
          id: "s2",
          name: "Open the brackets",
          minutes: 25,
          teacherDoes: "Open the brackets, then solve two examples.",
          studentsDo: "Copy the steps.",
        },
        { id: "s3", name: "Practice", minutes: 10, teacherDoes: "Help pairs that are stuck.", studentsDo: "Solve two more in pairs." },
      ],
    },
    studentNote: {
      mainIdea: "To solve an equation with brackets, open the brackets first.",
      keyWords: [],
      workedExample: "2(x + 3) = 14\n2x + 6 = 14\n2x = 8\nx = 4",
      files: [],
    },
    homework: { text: "Solve 2(x + 5) = 20 and 3(x − 4) = 6." },
  } as NoteContent,
  exampleQuestions: [
    { id: "q1", question: "3(x − 1) = 9. What is x?", options: ["4", "3", "9"], answer: 0 },
    { id: "q2", question: "5(x + 2) = 25. What is x?", options: ["5", "3", "7"], answer: 1 },
    { id: "q3", question: "4(x − 2) = 2x + 6. What is x?", options: ["2", "4", "7"], answer: 2 },
  ],
};
