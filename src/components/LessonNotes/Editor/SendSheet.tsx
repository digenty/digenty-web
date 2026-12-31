"use client";

import { Send, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { Textarea } from "@/components/ui/textarea";
import { useLessonWords } from "@/hooks/useLessonWords";

import { CheckBeforeSending } from "../shared/CheckBeforeSending";
import { Field } from "../shared/Field";
import { LessonButton } from "../shared/LessonButton";
import { LessonSheet } from "../shared/LessonSheet";
import { OptionCard } from "../shared/OptionCard";
import { areaClass, insetClass } from "../shared/styles";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className: string;
  week: number;
  topic: string;
  summary: string;
  todo: { part: string; text: string }[];
  onGoTo: (part: string) => void;
  onSend: () => void;
};

export const SendSheet = ({ open, onOpenChange, className, week, topic, summary, todo, onGoTo, onSend }: Props) => {
  const { checkerLower, noteLower } = useLessonWords(className);
  const [message, setMessage] = useState("");
  const isReady = todo.length === 0;

  return (
    <LessonSheet
      open={open}
      onOpenChange={onOpenChange}
      eyebrow={`${className} · Week ${week}`}
      title={isReady ? `Send this ${noteLower}?` : "Almost there"}
      icon={<Send />}
      iconClassName="bg-[#FFB8E8]"
      footer={
        isReady && (
          <>
            <LessonButton onClick={() => onOpenChange(false)}>Read it again</LessonButton>
            <LessonButton tone="dark" onClick={onSend}>
              Send for review
            </LessonButton>
          </>
        )
      }
    >
      {isReady ? (
        <>
          <div className={insetClass}>
            <p className="text-text-default font-semibold">{topic}</p>
            <p className="text-text-muted text-xs">{summary}</p>
          </div>
          <CheckBeforeSending checkerLower={checkerLower} />
          <Field label={`Message to the ${checkerLower} (optional)`}>
            <Textarea rows={3} value={message} onChange={event => setMessage(event.target.value)} className={areaClass} />
          </Field>
        </>
      ) : (
        <>
          <p className="text-text-subtle text-sm">Tap one to go straight to it.</p>
          <div className="flex flex-col gap-2.5">
            {todo.map(item => (
              <OptionCard
                key={item.part}
                title={item.text}
                leading={<TriangleAlert className="text-bg-basic-amber-strong size-4" />}
                onClick={() => onGoTo(item.part)}
              />
            ))}
          </div>
        </>
      )}
    </LessonSheet>
  );
};
