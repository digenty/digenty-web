import { Plus } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { Field } from "../shared/Field";
import { LessonButton } from "../shared/LessonButton";
import { areaClass, fieldClass } from "../shared/styles";
import { KeyWord } from "../types";
import { FileFields } from "./FileFields";
import { PartFieldsProps } from "./types";

export const StudentNoteFields = ({ content, onChange }: PartFieldsProps) => {
  const keyWords = content.keyWords ?? [];
  const change = (id: string, changes: Partial<KeyWord>) =>
    onChange({ keyWords: keyWords.map(item => (item.id === id ? { ...item, ...changes } : item)) });

  return (
    <>
      <Field label="The main idea">
        <Textarea
          rows={5}
          value={content.mainIdea ?? ""}
          placeholder="Explain it the way you would in class"
          onChange={event => onChange({ mainIdea: event.target.value })}
          className={areaClass}
        />
      </Field>
      <Field label="Key words" group>
        <div className="flex flex-col gap-2">
          {keyWords.map(item => (
            <div key={item.id} className="flex flex-col gap-2 sm:flex-row">
              <Input
                aria-label="Key word"
                placeholder="Word"
                value={item.word}
                onChange={event => change(item.id, { word: event.target.value })}
                className={`${fieldClass} sm:max-w-56`}
              />
              <Textarea
                rows={2}
                aria-label="Meaning"
                placeholder="What it means"
                value={item.meaning}
                onChange={event => change(item.id, { meaning: event.target.value })}
                className={areaClass}
              />
            </div>
          ))}
        </div>
        <div>
          <LessonButton onClick={() => onChange({ keyWords: [...keyWords, { id: crypto.randomUUID(), word: "", meaning: "" }] })}>
            <Plus />
            Add key word
          </LessonButton>
        </div>
      </Field>
      <Field label="Worked example" hint="Put each step on its own line. Students open one step at a time.">
        <Textarea
          rows={4}
          value={content.workedExample ?? ""}
          placeholder="Step 1: Find a number both denominators go into"
          onChange={event => onChange({ workedExample: event.target.value })}
          className={areaClass}
        />
      </Field>
      <Field label="Pictures and files" group>
        <FileFields content={content} onChange={onChange} />
      </Field>
    </>
  );
};
