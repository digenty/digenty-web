import { plainLines } from "../richText";
import { PartContent } from "../types";

/** Instructions left in a file by whoever wrote it, such as "[Create a study timetable:]". Square brackets alone are fine. */
const LEFTOVER = /\[(?:create|add|insert|draw|image|picture|graphic)\b[^\]<>]*\]/gi;

const changeText = (content: PartContent, change: (text: string) => string): PartContent => ({
  ...content,
  text: content.text && change(content.text),
  mainIdea: content.mainIdea && change(content.mainIdea),
  workedExample: content.workedExample && change(content.workedExample),
  list: content.list?.map(change),
  openQuestions: content.openQuestions?.map(item => ({ ...item, question: change(item.question) })),
});

/** The unfinished bits still in a part, exactly as they are stored. */
export const findLeftovers = (content: PartContent = {}): string[] => {
  const found = new Set<string>();
  changeText(content, text => {
    text.match(LEFTOVER)?.forEach(item => found.add(item));
    return text;
  });
  return [...found];
};

export const leftoverLabel = (leftover: string) => plainLines(leftover).join(" ");

export const removeLeftover = (content: PartContent, leftover: string) =>
  changeText(content, text =>
    text
      .split(leftover)
      .join("")
      .replace(/<p>\s*<\/p>/g, ""),
  );
