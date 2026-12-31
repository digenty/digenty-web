// Sample of what AI reads from one teacher's file for a whole term, shown until file reading is connected.
import { WEEKLY_CLASS_FORMAT } from "../Format/formatData";
import { moveToFormat, openQuestion } from "../noteContent";
import { SCHEMES } from "../Scheme/schemeData";
import { NoteContent, NoteFormat, PartRole } from "../types";

/** Where a part came from: the teacher's file, the file with gaps filled in, AI alone, or nowhere yet. */
export type PlanSource = "FILE" | "MIXED" | "AI" | "NONE";

type PartOrigin = { source: PlanSource; from: string; doubts: string[] };

export const PLAN_CLASS = { className: "JSS 1", subject: "Business Studies" };

export const PLAN_FILE = "JSS1 Business Studies first term.doc";

/** Quick requests for AI, by what the part is for. */
export const PLAN_ASKS: Record<PartRole, string[]> = {
  OBJECTIVES: ["Fewer objectives", "Easier to measure"],
  PREPARATION: ["Use things we have in class"],
  STEPS: ["More practice time", "Add a group activity"],
  STUDENT_NOTE: ["Simpler words", "Add another example", "Make it shorter"],
  QUICK_CHECK: ["Make them easier", "Make them harder"],
  HOMEWORK: ["Fewer questions", "More questions"],
  NONE: ["Simpler words", "Make it shorter"],
};

type PlannedWeek = {
  week: number;
  topic: string;
  pages: string;
  /** In the shape of the file, which is moved into the school's own format. */
  content: NoteContent;
  /** Parts that did not come straight from the file. */
  added?: Record<string, { source: PlanSource; from: string }>;
  /** Things in the file that don't agree with each other. Only the teacher can say which is right. */
  doubts?: { part: string; text: string }[];
};

type WeekText = { intro?: string; objectives: string[]; note: string; experiment?: string; questions: [string, string?][]; assignment: string };

const weekContent = ({ intro = "", objectives, note, experiment = "", questions, assignment }: WeekText): NoteContent => ({
  introduction: { text: intro },
  objectives: { list: objectives },
  classNote: { text: note },
  experiment: { text: experiment },
  evaluation: { openQuestions: questions.map(([question, guide = ""]) => ({ ...openQuestion(question), guide })) },
  assignment: { text: assignment },
});

const table = (headings: string[], ...rows: string[][]) =>
  `<table><tbody><tr>${headings.map(cell => `<th>${cell}</th>`).join("")}</tr>${rows
    .map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;

const PLANNED_WEEKS: PlannedWeek[] = [
  {
    week: 1,
    topic: "What business studies is",
    pages: "pages 1 to 3",
    content: weekContent({
      objectives: ["Say what business studies means", "Name the subjects inside it", "Give three reasons for learning it"],
      note: `<h3>What is business studies?</h3><p>Business studies teaches how people make, buy and sell things, and how an office works.</p><h3>Parts of business studies</h3>${table(
        ["Part", "What you learn"],
        ["Office practice", "How work is done in an office"],
        ["Commerce", "How goods get from the maker to the buyer"],
        ["Bookkeeping", "How to write down money that comes in and goes out"],
        ["Keyboarding", "How to type well"],
      )}<h3>Why we learn it</h3><ul><li>It helps you spend and save wisely.</li><li>It prepares you for work.</li><li>It shows you how to start a small business.</li></ul>`,
      questions: [
        ["In your own words, what is business studies?", "It is about making, buying and selling, and office work."],
        ["Name the four parts of business studies.", "Office practice, commerce, bookkeeping and keyboarding."],
        ["Explain two ways it can help you at home.", "Any two sensible reasons, such as saving or keeping records."],
      ],
      assignment: "<p>Ask an adult what records they keep for money. Write three of them down.</p>",
    }),
    added: { evaluation: { source: "MIXED", from: "Your questions from page 3. We added the answer guides." } },
  },
  {
    week: 2,
    topic: "The office",
    pages: "pages 4 to 6",
    content: weekContent({
      objectives: ["Say what an office is", "Tell a small office from a large one", "List what an office does"],
      note: `<h3>What is an office?</h3><p>An office is a place where the paperwork of a business is done.</p><h3>Small and large offices</h3>${table(
        ["", "Small office", "Large office"],
        ["Workers", "A few people share the work", "Many people, in departments"],
        ["Machines", "One or two", "Many, for different jobs"],
      )}<h3>What an office does</h3><ol><li>Receives information.</li><li>Keeps records.</li><li>Sends information out.</li></ol>`,
      questions: [["What is an office?"], ["Give two differences between a small and a large office."], ["Explain why an office keeps records."]],
      assignment: "<p>Visit the school office. List five things you see and say what each one is for.</p>",
    }),
  },
  {
    week: 3,
    topic: "Office documents",
    pages: "pages 7 to 9",
    content: weekContent({
      objectives: ["Name common office documents", "Say what each one is used for"],
      note: `<h3>Common office documents</h3>${table(
        ["Document", "Used for"],
        ["Letter", "Writing to people outside the business"],
        ["Memo", "Writing to people inside the business"],
        ["Receipt", "Showing that money was paid"],
      )}<h3>Parts of a letter</h3><p>[Create a picture of a letter with each part labelled:]</p><p>A business letter has an address, a date, a greeting, the message and a signature.</p>`,
      questions: [
        ["What is the difference between a letter and a memo?"],
        ["Why should you keep a receipt?"],
        ["List the parts of a business letter."],
      ],
      assignment: "<p>Write a short letter asking a shop for its price list.</p>",
    }),
  },
  {
    week: 4,
    topic: "Office records",
    pages: "pages 10 to 12",
    content: weekContent({
      objectives: ["Say what a record is", "Explain why records are kept safe"],
      note: "<h3>What is a record?</h3><p>A record is information that is written down and kept, so it can be used again.</p><h3>Keeping records safe</h3><ul><li>Lock the cabinet.</li><li>Keep a second copy.</li><li>Let only the right people see them.</li></ul>",
      questions: [["What is a record?"], ["Name three records a school keeps."], ["Explain what could go wrong if records are lost."]],
      assignment: "<p>Make a record of everything your family buys in one day.</p>",
    }),
  },
  {
    week: 6,
    topic: "Buying and selling",
    pages: "pages 13 to 15",
    content: weekContent({
      objectives: ["Describe how goods are bought", "Tell a wholesaler from a retailer"],
      note: "<h3>The steps in buying</h3><ol><li>Ask for the price.</li><li>Order the goods.</li><li>Receive and check them.</li><li>Pay and collect a receipt.</li></ol><h3>Who sells?</h3><p>A wholesaler sells in large amounts to shops. A retailer sells in small amounts to you.</p>",
      experiment:
        "<h4>Aim</h4><p>To act out buying and selling in class.</p><h4>Materials</h4><p>Empty packets, paper money and blank receipts.</p><h4>Steps</h4><ol><li>One group sells and one group buys.</li><li>Buyers ask, order, check and pay.</li><li>Sellers write a receipt.</li></ol><h4>What we found</h4><p>A receipt helps both sides remember what was agreed.</p>",
      questions: [["What does a retailer do?"], ["Why should a buyer check the goods?"], ["List the five steps in buying, in order."]],
      assignment: "<p>Name two wholesalers and two retailers near your home.</p>",
    }),
    doubts: [{ part: "evaluation", text: "Question 3 asks for five steps, but the class note lists four." }],
  },
  {
    week: 8,
    topic: "The cash book",
    pages: "pages 16 and 17",
    content: weekContent({
      objectives: ["Say what a cash book is", "Write money in and money out", "Find the balance"],
      note: `<h3>What is a cash book?</h3><p>A cash book shows the money a business receives and the money it pays.</p>${table(
        ["Date", "Details", "Money in", "Money out"],
        ["2 Nov", "Sales", "₦5,000", ""],
        ["3 Nov", "Transport", "", "₦1,200"],
        ["4 Nov", "Sales", "₦3,000", ""],
      )}<h4>The balance</h4><p>Money in is ₦8,000. Money out is ₦1,200. The balance is ₦6,800.</p>`,
      questions: [
        ["What is a cash book for?"],
        ["Which side does money from sales go on?"],
        ["A shop gets ₦4,000 and pays ₦1,500. What is the balance?"],
      ],
      assignment: "<p>Keep a cash book of your pocket money for one week.</p>",
    }),
    added: { assignment: { source: "AI", from: "Your file did not have an assignment for this week" } },
  },
  {
    week: 9,
    topic: "Bookkeeping basics",
    pages: "pages 18 to 20",
    content: weekContent({
      objectives: ["Say what bookkeeping is", "Explain debit and credit"],
      note: "<h3>What is bookkeeping?</h3><p>Bookkeeping is writing down every money activity of a business, every day.</p><h3>Debit and credit</h3><p>Each activity is written twice: once as a debit and once as a credit.</p>",
      questions: [["What is bookkeeping?"], ["Why is each activity written twice?"], ["Give two things that happen when a business keeps no books."]],
      assignment: "<p>Ask a shop owner how they keep their books. Write what they say.</p>",
    }),
  },
  {
    week: 10,
    topic: "Consumer rights",
    pages: "pages 21 and 22",
    content: weekContent({
      objectives: ["Say who a consumer is", "List the rights of a consumer"],
      note: "<h3>Who is a consumer?</h3><p>A consumer is anyone who buys and uses goods or services.</p><h3>Your rights</h3><ul><li>To be safe.</li><li>To be told the truth.</li><li>To choose.</li><li>To complain and be heard.</li></ul>",
      questions: [["Who is a consumer?"], ["List three rights of a consumer."], ["What would you do if a shop sold you expired food?"]],
      assignment: "<p>Find a packet at home. Copy the dates and the list of contents.</p>",
    }),
  },
  {
    week: 11,
    topic: "Revision",
    pages: "pages 23 and 24",
    content: weekContent({
      intro: "<p>This week we go over the whole term and get ready for the examination.</p>",
      objectives: ["Remember the main ideas of the term", "Answer questions from every topic"],
      note: "<h3>What to revise</h3><ul><li>The office and its documents.</li><li>Buying and selling.</li><li>The cash book and bookkeeping.</li><li>Consumer rights.</li></ul><p>[Create a study timetable for students:]</p><p>[Add practice questions here]</p>",
      questions: [
        ["What are the main jobs of an office?"],
        ["Explain how to find the balance in a cash book."],
        ["List three rights of a consumer."],
      ],
      assignment: "<p>Write one question from each topic for a friend to answer.</p>",
    }),
    added: { objectives: { source: "AI", from: "Your file had no objectives for this week" } },
  },
];

const FILE_WEEKS = PLANNED_WEEKS.map(item => item.week);

/** Weeks the file skips, between the first and the last one it has. */
export const MISSING_WEEKS = Array.from({ length: Math.max(...FILE_WEEKS) }, (_, index) => index + 1).filter(week => !FILE_WEEKS.includes(week));

/** Every week from the first to the last in the file, including the ones it skips. */
export const TERM_WEEKS = [...FILE_WEEKS, ...MISSING_WEEKS].sort((a, b) => a - b);

export const topicOf = (week: number) =>
  PLANNED_WEEKS.find(item => item.week === week)?.topic ?? SCHEMES[PLAN_CLASS.className]?.[PLAN_CLASS.subject]?.[week - 1] ?? "No topic yet";

/** The weeks in the file, moved into the format the school uses. */
export const plannedContent = (format: NoteFormat): Record<number, NoteContent> =>
  Object.fromEntries(PLANNED_WEEKS.map(item => [item.week, moveToFormat(item.content, WEEKLY_CLASS_FORMAT, format)]));

export const NOT_IN_FILE: PartOrigin = { source: "NONE", from: "Not in your file", doubts: [] };

/** Where one part of the school's format came from, matched to the file by what the part is for. */
export const originOf = (week: number, format: NoteFormat, partId: string): PartOrigin => {
  const planned = PLANNED_WEEKS.find(item => item.week === week);
  const target = format.parts.find(part => part.id === partId);
  const inFile = WEEKLY_CLASS_FORMAT.parts.find(
    part => part.id === partId || (target?.role === "NONE" ? part.name === target.name : part.role === target?.role),
  );
  if (!planned || !inFile) return NOT_IN_FILE;
  return {
    ...(planned.added?.[inFile.id] ?? { source: "FILE" as const, from: `${PLAN_FILE}, ${planned.pages}` }),
    doubts: (planned.doubts ?? []).filter(doubt => doubt.part === inFile.id).map(doubt => doubt.text),
  };
};
