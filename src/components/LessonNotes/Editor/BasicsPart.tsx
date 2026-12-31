import { Info } from "lucide-react";

import { Input } from "@/components/ui/input";

import { Field } from "../shared/Field";
import { IconTile } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { LessonPeriodFields } from "../shared/LessonPeriodFields";
import { fieldClass, insetClass } from "../shared/styles";
import { LessonNoteDraft, LessonPeriod } from "../types";
import { PartHeading } from "./PartHeading";

type Props = {
  draft: LessonNoteDraft;
  update: (changes: Partial<LessonNoteDraft>) => void;
  /** What the school calls a lesson note. */
  note: string;
  /** The school writes one note a week, so there are no days to pick. */
  wholeWeek: boolean;
  className: string;
  subject: string;
  arms: string[];
  period: LessonPeriod;
  onPeriodChange: (period: LessonPeriod) => void;
};

export const BasicsPart = ({ draft, update, note, wholeWeek, className, subject, arms, period, onPeriodChange }: Props) => {
  const details = [
    { label: "Class", value: className },
    { label: "Subject", value: subject },
  ];

  return (
    <>
      <PartHeading
        title="Lesson details"
        description="The class, the topic and when you will teach it."
        icon={
          <IconTile className="bg-[#C7DCFF]">
            <Info />
          </IconTile>
        }
      />
      <dl className={`${insetClass} grid gap-4 sm:grid-cols-2`}>
        {details.map(detail => (
          <div key={detail.label}>
            <dt className="text-text-muted text-xs">{detail.label}</dt>
            <dd className="text-text-default text-sm font-medium">{detail.value}</dd>
          </div>
        ))}
      </dl>
      <LessonPeriodFields wholeWeek={wholeWeek} value={period} onChange={onPeriodChange} />
      <Field label="Topic">
        <Input value={draft.topic} onChange={event => update({ topic: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Which arms is this for?" hint={`One ${note.toLowerCase()} can serve both.`} group>
        <div className="flex flex-wrap gap-2">
          {arms.map(arm => {
            const isOn = draft.arms.includes(arm);
            return (
              <LessonButton
                key={arm}
                aria-pressed={isOn}
                className={isOn ? "border-border-highlight bg-bg-badge-blue rounded-full border-2" : "rounded-full"}
                onClick={() => update({ arms: isOn ? draft.arms.filter(item => item !== arm) : [...draft.arms, arm] })}
              >
                {arm}
              </LessonButton>
            );
          })}
        </div>
      </Field>
    </>
  );
};
