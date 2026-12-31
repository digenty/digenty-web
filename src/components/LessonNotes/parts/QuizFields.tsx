import { Check, Plus } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { blankQuestion } from "../noteContent";
import { Field } from "../shared/Field";
import { LessonButton } from "../shared/LessonButton";
import { fieldClass } from "../shared/styles";
import { QuickQuestion } from "../types";
import { PartFieldsProps } from "./types";

const LETTERS = ["A", "B", "C"];

export const QuizFields = ({ content, onChange }: PartFieldsProps) => {
  const questions = content.questions ?? [];
  const change = (id: string, changes: Partial<QuickQuestion>) =>
    onChange({ questions: questions.map(item => (item.id === id ? { ...item, ...changes } : item)) });

  return (
    <>
      <div className="flex flex-col gap-3">
        {questions.map((item, index) => (
          <div key={item.id} className="border-border-default flex flex-col gap-2.5 rounded-2xl border p-4">
            <Field label={`Question ${index + 1}`}>
              <Input
                value={item.question}
                placeholder="Type the question"
                onChange={event => change(item.id, { question: event.target.value })}
                className={fieldClass}
              />
            </Field>
            <div className="grid gap-2 md:grid-cols-3">
              {item.options.map((option, optionIndex) => (
                <div key={optionIndex} className="flex items-center gap-1.5">
                  <LessonButton
                    aria-pressed={item.answer === optionIndex}
                    aria-label={`Answer ${LETTERS[optionIndex]} is right`}
                    onClick={() => change(item.id, { answer: optionIndex })}
                    className={cn("px-3", item.answer === optionIndex ? "border-transparent bg-[#ABEFC6] text-[#053321]" : "text-text-hint")}
                  >
                    <Check />
                  </LessonButton>
                  <Input
                    aria-label={`Answer ${LETTERS[optionIndex]}`}
                    value={option}
                    placeholder="Answer"
                    onChange={event => change(item.id, { options: item.options.map((value, i) => (i === optionIndex ? event.target.value : value)) })}
                    className={fieldClass}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div>
        <LessonButton onClick={() => onChange({ questions: [...questions, blankQuestion()] })}>
          <Plus />
          Add question
        </LessonButton>
      </div>
      <p className="text-text-muted text-xs">Tap the tick beside the right answer. Students get their result straight away.</p>
    </>
  );
};
