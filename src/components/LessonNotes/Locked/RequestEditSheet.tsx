import { Pencil } from "lucide-react";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { Field } from "../shared/Field";
import { LessonButton } from "../shared/LessonButton";
import { LessonSheet } from "../shared/LessonSheet";
import { OptionCard } from "../shared/OptionCard";
import { areaClass, fieldClass } from "../shared/styles";

const OTHER = "Others";
const REASONS = ["Something is wrong in the note", "Something is missing", "The plan for the week changed", OTHER];

type Props = { eyebrow: string; checkerLower: string; onSend: (reason: string, details: string) => void; onClose: () => void };

/** Works like "Request edit access" on a class report. Mounted only while open, so it always starts empty. */
export const RequestEditSheet = ({ eyebrow, checkerLower, onSend, onClose }: Props) => {
  const [choice, setChoice] = useState("");
  const [ownReason, setOwnReason] = useState("");
  const [details, setDetails] = useState("");
  const reason = choice === OTHER ? ownReason.trim() : choice;

  return (
    <LessonSheet
      open
      onOpenChange={open => !open && onClose()}
      eyebrow={eyebrow}
      title="Request edit access"
      icon={<Pencil />}
      iconClassName="bg-[#C7DCFF]"
      footer={
        <>
          <LessonButton onClick={onClose}>Cancel</LessonButton>
          <LessonButton tone="dark" disabled={!reason} onClick={() => onSend(reason, details.trim())}>
            Send request
          </LessonButton>
        </>
      }
    >
      <Field label="Why do you need to change it?" hint={`The ${checkerLower} reads this before saying yes or no.`} group>
        <div role="radiogroup" aria-label="Reason for edit" className="flex flex-col gap-2">
          {REASONS.map(item => (
            <OptionCard key={item} role="radio" title={item} selected={choice === item} onClick={() => setChoice(item)} />
          ))}
        </div>
      </Field>
      {choice === OTHER && (
        <Field label="Your reason">
          <Input value={ownReason} onChange={event => setOwnReason(event.target.value)} className={fieldClass} />
        </Field>
      )}
      <Field label="More details (optional)">
        <Textarea rows={3} value={details} onChange={event => setDetails(event.target.value)} className={areaClass} />
      </Field>
    </LessonSheet>
  );
};
