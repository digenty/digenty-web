import { Plus, X } from "lucide-react";

import { Textarea } from "@/components/ui/textarea";

import { openQuestion } from "../noteContent";
import { Field } from "../shared/Field";
import { LessonButton } from "../shared/LessonButton";
import { areaClass } from "../shared/styles";
import { OpenQuestion } from "../types";
import { PartFieldsProps } from "./types";

export const OpenQuestionsFields = ({ content, onChange }: PartFieldsProps) => {
  const questions = content.openQuestions ?? [];
  const change = (id: string, changes: Partial<OpenQuestion>) =>
    onChange({ openQuestions: questions.map(item => (item.id === id ? { ...item, ...changes } : item)) });

  return (
    <>
      <div className="flex flex-col gap-3">
        {questions.map((item, index) => (
          <div key={item.id} className="border-border-default flex items-start gap-2 rounded-2xl border p-4">
            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              <Field label={`Question ${index + 1}`}>
                <Textarea
                  rows={2}
                  value={item.question}
                  placeholder="e.g. Explain why a business keeps records"
                  onChange={event => change(item.id, { question: event.target.value })}
                  className={areaClass}
                />
              </Field>
              <Field label="Answer guide (optional)">
                <Textarea
                  rows={2}
                  value={item.guide}
                  placeholder="What a good answer should say"
                  onChange={event => change(item.id, { guide: event.target.value })}
                  className={areaClass}
                />
              </Field>
            </div>
            <LessonButton
              aria-label={`Remove question ${index + 1}`}
              className="px-3"
              onClick={() => onChange({ openQuestions: questions.filter(({ id }) => id !== item.id) })}
            >
              <X />
            </LessonButton>
          </div>
        ))}
      </div>
      <div>
        <LessonButton onClick={() => onChange({ openQuestions: [...questions, openQuestion()] })}>
          <Plus />
          Add question
        </LessonButton>
      </div>
      <p className="text-text-muted text-xs">Students write their own answers and a teacher marks them. Only staff see the answer guide.</p>
    </>
  );
};
