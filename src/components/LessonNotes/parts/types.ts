import { FormatPart, PartContent } from "../types";

export type PartFieldsProps = {
  part: FormatPart;
  content: PartContent;
  onChange: (changes: PartContent) => void;
  lessonMinutes: number;
};
