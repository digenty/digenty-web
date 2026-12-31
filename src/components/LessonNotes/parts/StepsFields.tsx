import { Minus, Plus, Trash2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { totalMinutes } from "../noteContent";
import { Field } from "../shared/Field";
import { LessonButton } from "../shared/LessonButton";
import { areaClass, fieldClass } from "../shared/styles";
import { LessonStep } from "../types";
import { PartFieldsProps } from "./types";

export const StepsFields = ({ content, onChange, lessonMinutes }: PartFieldsProps) => {
  const steps = content.steps ?? [];
  const total = totalMinutes(content);
  const change = (id: string, changes: Partial<LessonStep>) =>
    onChange({ steps: steps.map(step => (step.id === id ? { ...step, ...changes } : step)) });

  const timeNote =
    total === lessonMinutes
      ? "Fits the lesson exactly."
      : total > lessonMinutes
        ? `${total - lessonMinutes} minutes too long.`
        : `${lessonMinutes - total} minutes left to plan.`;

  return (
    <>
      <div
        className={`flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 ${
          total === lessonMinutes ? "bg-bg-badge-green text-bg-basic-green-strong" : "bg-bg-badge-amber text-bg-basic-amber-strong"
        }`}
      >
        <b className="text-sm">
          {total} of {lessonMinutes} minutes
        </b>
        <span className="text-sm">{timeNote}</span>
      </div>
      <div className="flex flex-col gap-3">
        {steps.map(step => (
          <div key={step.id} className="border-border-default flex flex-col gap-3 rounded-2xl border p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Input
                aria-label="Step name"
                value={step.name}
                onChange={event => change(step.id, { name: event.target.value })}
                className={`${fieldClass} min-w-0 flex-1 basis-48 font-semibold`}
              />
              <div className="flex items-center gap-1.5">
                <LessonButton aria-label="5 minutes less" onClick={() => change(step.id, { minutes: Math.max(1, step.minutes - 5) })}>
                  <Minus />
                </LessonButton>
                <span className="text-text-default min-w-14 text-center text-sm font-semibold">{step.minutes} min</span>
                <LessonButton aria-label="5 minutes more" onClick={() => change(step.id, { minutes: step.minutes + 5 })}>
                  <Plus />
                </LessonButton>
                <LessonButton aria-label="Remove step" onClick={() => onChange({ steps: steps.filter(item => item.id !== step.id) })}>
                  <Trash2 />
                </LessonButton>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="You do">
                <Textarea
                  rows={2}
                  value={step.teacherDoes}
                  onChange={event => change(step.id, { teacherDoes: event.target.value })}
                  className={areaClass}
                />
              </Field>
              <Field label="Students do">
                <Textarea
                  rows={2}
                  value={step.studentsDo}
                  onChange={event => change(step.id, { studentsDo: event.target.value })}
                  className={areaClass}
                />
              </Field>
            </div>
          </div>
        ))}
      </div>
      <div>
        <LessonButton
          onClick={() => onChange({ steps: [...steps, { id: crypto.randomUUID(), name: "", minutes: 5, teacherDoes: "", studentsDo: "" }] })}
        >
          <Plus />
          Add step
        </LessonButton>
      </div>
    </>
  );
};
