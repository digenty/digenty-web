"use client";

import { Bell } from "lucide-react";
import { useState } from "react";

import { toast } from "@/components/Toast";
import { Textarea } from "@/components/ui/textarea";

import { CURRENT_WEEK } from "../mockData";
import { Field } from "../shared/Field";
import { InitialsAvatar } from "../shared/InitialsAvatar";
import { LessonButton } from "../shared/LessonButton";
import { LessonSheet } from "../shared/LessonSheet";
import { OptionCard } from "../shared/OptionCard";
import { areaClass } from "../shared/styles";
import { NoteListItem } from "../types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  missing: NoteListItem[];
  onSent: (teachers: string[]) => void;
};

export const RemindSheet = ({ open, onOpenChange, missing, onSent }: Props) => {
  const teachers = [...new Set(missing.map(note => note.teacherName))];
  const [excluded, setExcluded] = useState<string[]>([]);
  const [message, setMessage] = useState(
    `Hello, your Week ${CURRENT_WEEK.number} lesson note is not in yet. Please send it by ${CURRENT_WEEK.due} so it can be checked before Monday.`,
  );
  const chosen = teachers.filter(name => !excluded.includes(name));

  const send = () => {
    onSent(chosen);
    onOpenChange(false);
    toast({ title: `Reminder sent to ${chosen.join(" and ")}`, type: "success" });
  };

  return (
    <LessonSheet
      open={open}
      onOpenChange={onOpenChange}
      eyebrow={`Week ${CURRENT_WEEK.number} · ${missing.length} notes not sent`}
      title="Remind teachers"
      icon={<Bell />}
      iconClassName="bg-[#F7A1A8]"
      footer={
        <>
          <span className="text-text-muted mr-auto text-xs">{chosen.length === 1 ? "1 teacher" : `${chosen.length} teachers`}</span>
          <LessonButton onClick={() => onOpenChange(false)}>Cancel</LessonButton>
          <LessonButton tone="dark" disabled={chosen.length === 0} onClick={send}>
            Send reminder
          </LessonButton>
        </>
      }
    >
      <Field label="Who gets it" group>
        <div className="flex flex-col gap-2">
          {teachers.map(name => {
            const notes = missing.filter(note => note.teacherName === name);
            return (
              <OptionCard
                key={name}
                title={name}
                description={`${notes.length} missing: ${notes.map(note => note.className).join(", ")}`}
                leading={<InitialsAvatar name={name} />}
                selected={chosen.includes(name)}
                onClick={() => setExcluded(chosen.includes(name) ? [...excluded, name] : excluded.filter(item => item !== name))}
              />
            );
          })}
        </div>
      </Field>
      <Field label="Message" hint="Each teacher also sees which of their notes are missing.">
        <Textarea rows={4} value={message} onChange={event => setMessage(event.target.value)} className={areaClass} />
      </Field>
    </LessonSheet>
  );
};
