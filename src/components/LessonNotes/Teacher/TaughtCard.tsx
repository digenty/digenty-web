"use client";

import { useState } from "react";

import { CardHeading, LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { insetClass } from "../shared/styles";

const LESSONS = [
  { id: "1", topic: "Comparing and ordering fractions", className: "JSS 1 Mathematics, Monday" },
  { id: "2", topic: "Ratio and proportion", className: "JSS 2 Mathematics, Monday" },
];

export const TaughtCard = () => {
  const [answers, setAnswers] = useState<Record<string, "TAUGHT" | "MOVED" | undefined>>({});
  const answer = (id: string, value?: "TAUGHT" | "MOVED") => setAnswers(current => ({ ...current, [id]: value }));

  return (
    <LessonCard>
      <CardHeading title="Did you teach these?" description="One tap keeps your scheme of work up to date." />
      {LESSONS.map(lesson => (
        <div key={lesson.id} className={`${insetClass} flex flex-col gap-2.5`}>
          <div>
            <p className="text-text-default text-sm font-semibold">{lesson.topic}</p>
            <p className="text-text-muted text-xs">{lesson.className}</p>
          </div>
          {answers[lesson.id] ? (
            <div role="status" className="flex items-center justify-between gap-2">
              <span className="text-text-subtle text-sm">{answers[lesson.id] === "TAUGHT" ? "Marked as taught" : "Moved to next week"}</span>
              <LessonButton onClick={() => answer(lesson.id)}>Undo</LessonButton>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <LessonButton tone="dark" onClick={() => answer(lesson.id, "TAUGHT")}>
                Yes, taught
              </LessonButton>
              <LessonButton onClick={() => answer(lesson.id, "MOVED")}>Not yet</LessonButton>
            </div>
          )}
        </div>
      ))}
    </LessonCard>
  );
};
