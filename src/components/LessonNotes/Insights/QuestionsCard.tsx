"use client";

import { useState } from "react";

import { Textarea } from "@/components/ui/textarea";

import { CardHeading, LessonCard } from "../shared/LessonCard";
import { InitialsAvatar } from "../shared/InitialsAvatar";
import { LessonButton } from "../shared/LessonButton";
import { areaClass } from "../shared/styles";

const QUESTIONS = [
  { id: "1", name: "Ola Daniels", when: "JSS 1B, yesterday", question: "Why is 2/3 bigger than 3/5 if 3 and 5 are bigger numbers?" },
  { id: "2", name: "Tolu Bakare", when: "JSS 1A, Monday", question: "Can I use 30 as the common denominator instead of 15?" },
];

export const QuestionsCard = () => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Record<string, "STUDENT" | "CLASS">>({});

  const send = (id: string, to: "STUDENT" | "CLASS") => {
    if (answers[id]?.trim()) setSent(current => ({ ...current, [id]: to }));
  };

  return (
    <LessonCard className="xl:w-92 xl:shrink-0">
      <CardHeading title="Questions for you" description="Your answer goes to the student. You can share it with the class." />
      {QUESTIONS.map(item => (
        <div key={item.id} className="border-border-default flex flex-col gap-2.5 rounded-2xl border p-3.5">
          <div className="flex items-center gap-2.5">
            <InitialsAvatar name={item.name} />
            <div>
              <p className="text-text-default text-sm font-semibold">{item.name}</p>
              <p className="text-text-muted text-xs">{item.when}</p>
            </div>
          </div>
          <p className="text-text-subtle text-sm leading-6">{item.question}</p>
          {sent[item.id] ? (
            <div role="status" className="bg-bg-badge-green rounded-xl p-3">
              <p className="text-bg-basic-green-strong text-xs font-semibold">
                {sent[item.id] === "CLASS" ? "Sent to the whole class" : `Sent to ${item.name}`}
              </p>
              <p className="text-text-default text-sm">{answers[item.id]}</p>
            </div>
          ) : (
            <>
              <Textarea
                rows={2}
                aria-label={`Answer ${item.name}`}
                placeholder="Write your answer"
                value={answers[item.id] ?? ""}
                onChange={event => setAnswers(current => ({ ...current, [item.id]: event.target.value }))}
                className={areaClass}
              />
              <div className="flex flex-wrap gap-2">
                <LessonButton tone="dark" disabled={!answers[item.id]?.trim()} onClick={() => send(item.id, "STUDENT")}>
                  Reply
                </LessonButton>
                <LessonButton disabled={!answers[item.id]?.trim()} onClick={() => send(item.id, "CLASS")}>
                  Reply to whole class
                </LessonButton>
              </div>
            </>
          )}
        </div>
      ))}
    </LessonCard>
  );
};
