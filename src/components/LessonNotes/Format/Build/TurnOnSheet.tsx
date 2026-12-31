"use client";

import { Power } from "lucide-react";
import { useState } from "react";

import { toast } from "@/components/Toast";
import { useLessonTerms } from "@/hooks/useLessonTerms";
import { useLessonFormatStore } from "@/store/lessonFormat";

import { CURRENT_WEEK } from "../../mockData";
import { termWeeks, thisWeekNumber, weekLabel } from "../../period";
import { Field } from "../../shared/Field";
import { LessonButton } from "../../shared/LessonButton";
import { LessonSheet } from "../../shared/LessonSheet";
import { OptionCard } from "../../shared/OptionCard";
import { ToggleRow } from "../../shared/ToggleRow";

export const TurnOnSheet = ({ formatName, onClose }: { formatName: string; onClose: () => void }) => {
  const { assignments, turnOn } = useLessonFormatStore();
  const { activeTerm } = useLessonTerms();
  const weeks = termWeeks(activeTerm);
  // In the last week of term there is no next week, so only "from now" is left.
  const nextWeek = weeks.find(week => week.number === (thisWeekNumber(weeks) ?? CURRENT_WEEK.number) + 1);

  const [startsNow, setStartsNow] = useState(false);
  const [tellTeachers, setTellTeachers] = useState(true);
  const laterWeek = startsNow ? undefined : nextWeek;
  const exceptions = [...new Set(assignments.map(item => item.target ?? item.branchName))].filter(Boolean).join(", ");

  const confirm = () => {
    turnOn(laterWeek ? { week: laterWeek.number, termId: activeTerm?.termId } : null);
    toast({
      title: `${formatName} is on`,
      description: `It starts with ${laterWeek ? `Week ${laterWeek.number} notes` : "every new note"}.${tellTeachers ? " Teachers will be told." : ""}`,
      type: "success",
    });
    onClose();
  };

  return (
    <LessonSheet
      open
      onOpenChange={open => !open && onClose()}
      eyebrow={formatName}
      title="Turn this format on?"
      icon={<Power />}
      iconClassName="bg-[#ABEFC6]"
      footer={
        <>
          <LessonButton onClick={onClose}>Not yet</LessonButton>
          <LessonButton tone="dark" onClick={confirm}>
            Turn it on
          </LessonButton>
        </>
      }
    >
      <Field label="Start with" group>
        <div role="radiogroup" aria-label="Start with" className="flex flex-col gap-2.5">
          {nextWeek && (
            <OptionCard
              role="radio"
              title={`Notes for ${weekLabel(nextWeek)}`}
              description="Teachers finish this week the old way"
              selected={!!laterWeek}
              onClick={() => setStartsNow(false)}
            />
          )}
          <OptionCard
            role="radio"
            title="Every new note from now"
            description="Including this week's notes nobody has started"
            selected={!laterWeek}
            onClick={() => setStartsNow(true)}
          />
        </div>
      </Field>
      <Field label="What happens" group>
        <ul className="text-text-subtle list-disc space-y-2 pl-4 text-sm font-normal">
          <li>Drafts teachers have already started keep the old format.</li>
          <li>Approved and past notes don&apos;t change.</li>
          {exceptions && <li>These keep their own format: {exceptions}.</li>}
          <li>You can go back to the old format any time.</li>
        </ul>
      </Field>
      <ToggleRow
        title="Tell teachers"
        description="Send a short message with a picture of the new format"
        checked={tellTeachers}
        onChange={setTellTeachers}
      />
    </LessonSheet>
  );
};
