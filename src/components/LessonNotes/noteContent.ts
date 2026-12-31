import { visibleParts } from "./Format/formatData";
import { DAYS } from "./period";
import { isBlankHtml, linesToHtml, plainLines } from "./richText";
import { FormatPart, LessonStep, NoteContent, NoteFormat, OpenQuestion, PartContent, QuickQuestion } from "./types";

const DEFAULT_QUESTIONS = 3;

const step = (name: string, minutes: number, teacherDoes = ""): LessonStep => ({
  id: crypto.randomUUID(),
  name,
  minutes,
  teacherDoes,
  studentsDo: "",
});

export const blankQuestion = (): QuickQuestion => ({ id: crypto.randomUUID(), question: "", options: ["", "", ""], answer: -1 });

export const openQuestion = (question = ""): OpenQuestion => ({ id: crypto.randomUUID(), question, guide: "" });

export const blankContent = (part: FormatPart, lessonMinutes: number): PartContent => {
  switch (part.type) {
    case "WRITE":
      return { text: "" };
    case "LIST":
      return { list: [""] };
    case "STEPS":
      return { steps: [step("Introduction", 5), step("Main activity", lessonMinutes - 10), step("Wrap up", 5)] };
    case "TABLE": {
      const columns = part.columns ?? [];
      // A "Day" column starts with the school week filled in.
      const firstCells = columns[0] === "Day" ? DAYS : ["", "", ""];
      return { rows: firstCells.map(first => columns.map((_, index) => (index === 0 ? first : ""))) };
    }
    case "QUIZ":
      return { questions: Array.from({ length: part.minQuestions ?? DEFAULT_QUESTIONS }, blankQuestion) };
    case "OPEN_QUESTIONS":
      return { openQuestions: Array.from({ length: part.minQuestions ?? DEFAULT_QUESTIONS }, () => openQuestion()) };
    case "FILE":
      return { files: [] };
    case "PREPARATION":
      return { priorKnowledge: "", materials: "" };
    case "STUDENT_NOTE":
      return { mainIdea: "", keyWords: [{ id: crypto.randomUUID(), word: "", meaning: "" }], workedExample: "", files: [] };
  }
};

export const blankNote = (format: NoteFormat): NoteContent =>
  Object.fromEntries(visibleParts(format).map(part => [part.id, blankContent(part, format.lessonMinutes)]));

export const totalMinutes = (content: PartContent = {}) => (content.steps ?? []).reduce((sum, item) => sum + item.minutes, 0);

export const completeQuestions = (content: PartContent = {}) =>
  (content.questions ?? []).filter(q => q.question.trim() && q.options.filter(option => option.trim()).length > 1 && q.answer >= 0).length;

export const filledOpenQuestions = (content: PartContent = {}) => (content.openQuestions ?? []).filter(item => item.question.trim());

const hasText = (values: (string | undefined)[]) => values.some(value => value?.trim());

export const isEmpty = (part: FormatPart, content: PartContent = {}): boolean => {
  switch (part.type) {
    case "WRITE":
      return isBlankHtml(content.text);
    case "LIST":
      return !hasText(content.list ?? []);
    case "STEPS":
      return !hasText((content.steps ?? []).flatMap(item => [item.teacherDoes, item.studentsDo]));
    case "TABLE": {
      const isDays = part.columns?.[0] === "Day";
      return !hasText((content.rows ?? []).flatMap(row => (isDays ? row.slice(1) : row)));
    }
    case "QUIZ":
      return !hasText((content.questions ?? []).map(item => item.question));
    case "OPEN_QUESTIONS":
      return !filledOpenQuestions(content).length;
    case "FILE":
      return !content.files?.length;
    case "PREPARATION":
      return !hasText([content.priorKnowledge, content.materials]);
    case "STUDENT_NOTE":
      return !hasText([content.mainIdea, content.workedExample]);
  }
};

/** What still has to be done in a part, or null when it can be sent. */
export const missingFrom = (part: FormatPart, content: PartContent = {}, lessonMinutes: number): string | null => {
  if (isEmpty(part, content)) return part.required ? `Fill in ${part.name}` : null;

  switch (part.type) {
    case "STEPS":
      if (totalMinutes(content) !== lessonMinutes) return `Make ${part.name} add up to ${lessonMinutes} min`;
      return content.steps?.every(item => item.name.trim() && item.teacherDoes.trim()) ? null : `Finish each step in ${part.name}`;
    case "QUIZ":
    case "OPEN_QUESTIONS": {
      const written = part.type === "QUIZ" ? completeQuestions(content) : filledOpenQuestions(content).length;
      const left = (part.minQuestions ?? DEFAULT_QUESTIONS) - written;
      return left > 0 ? `${left} more ${left > 1 ? "questions" : "question"} in ${part.name}` : null;
    }
    case "PREPARATION":
      return content.priorKnowledge?.trim() && content.materials?.trim() ? null : `Fill in both boxes in ${part.name}`;
    case "STUDENT_NOTE":
      if (!content.mainIdea?.trim()) return `Write the main idea in ${part.name}`;
      return content.workedExample?.trim() ? null : "Add a worked example";
    default:
      return null;
  }
};

/** Puts plain lines into a part, whatever type it is. Types that can't hold plain lines start blank. */
export const contentFromLines = (part: FormatPart, lines: string[], lessonMinutes: number): PartContent => {
  const blank = blankContent(part, lessonMinutes);
  if (!lines.length) return blank;
  switch (part.type) {
    case "WRITE":
      return { text: linesToHtml(lines) };
    case "LIST":
      return { list: lines };
    case "OPEN_QUESTIONS":
      return { openQuestions: lines.map(openQuestion) };
    case "STEPS":
      return { steps: [step(part.name, lessonMinutes, lines.join("\n"))] };
    case "PREPARATION":
      return { ...blank, priorKnowledge: lines.join("\n") };
    case "STUDENT_NOTE":
      return { ...blank, mainIdea: lines.join("\n") };
    default:
      return blank;
  }
};

/** A part as groups of plain lines. "Two boxes" gives two groups, so they can fill two separate parts. */
const lineGroups = (part: FormatPart, content: PartContent): string[][] => {
  const groups = ((): (string | undefined)[][] => {
    switch (part.type) {
      case "WRITE":
        return [plainLines(content.text)];
      case "LIST":
        return [content.list ?? []];
      case "STEPS":
        return [(content.steps ?? []).map(item => `${item.minutes} min: ${item.name}. ${item.teacherDoes}`)];
      case "QUIZ":
        return [(content.questions ?? []).map(item => item.question)];
      case "OPEN_QUESTIONS":
        return [(content.openQuestions ?? []).map(item => item.question)];
      case "TABLE":
        return [(content.rows ?? []).map(row => row.filter(Boolean).join(": "))];
      case "PREPARATION":
        return [[content.priorKnowledge], [content.materials]];
      case "STUDENT_NOTE":
        return [[content.mainIdea, content.workedExample]];
      default:
        return [[]];
    }
  })();
  return groups.map(group => group.filter((line): line is string => !!line?.trim()));
};

/** Moves a note into another format, matching parts by what they are for and not by what they are called. */
export const moveToFormat = (content: NoteContent, from: NoteFormat, to: NoteFormat): NoteContent => {
  const used: Record<string, number> = {};
  return Object.fromEntries(
    visibleParts(to).map(part => {
      const sources = visibleParts(from).filter(item => (part.role === "NONE" ? item.name === part.name : item.role === part.role));
      const sameType = sources.find(item => item.type === part.type && content[item.id]);
      const position = used[part.role] ?? 0;
      used[part.role] = position + 1;

      if (sameType && (sources.length === 1 || sameType.id === part.id)) return [part.id, content[sameType.id]];

      const groups = sources.flatMap(item => lineGroups(item, content[item.id] ?? {}));
      if (part.type === "PREPARATION" && groups.length > 1) {
        return [part.id, { priorKnowledge: groups[0].join("\n"), materials: groups[1].join("\n") }];
      }
      return [part.id, contentFromLines(part, groups[part.role === "NONE" ? 0 : position] ?? [], to.lessonMinutes)];
    }),
  );
};
