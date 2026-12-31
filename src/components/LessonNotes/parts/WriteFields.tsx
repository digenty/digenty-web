import { RichTextBox } from "../shared/RichTextBox";
import { PartFieldsProps } from "./types";

export const WriteFields = ({ part, content, onChange }: PartFieldsProps) => (
  <RichTextBox label={part.name} value={content.text ?? ""} placeholder={part.help} onChange={text => onChange({ text })} />
);
