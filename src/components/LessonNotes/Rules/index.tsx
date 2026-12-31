"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { toast } from "@/components/Toast";
import { useLessonFormatStore } from "@/store/lessonFormat";

import { visibleParts } from "../Format/formatData";
import { Field } from "../shared/Field";
import { CardHeading, LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { LessonPage, SectionTabs } from "../shared/LessonPage";
import { OptionCard } from "../shared/OptionCard";
import { OptionSelect } from "../shared/OptionSelect";
import { ToggleRow } from "../shared/ToggleRow";

type Reviewer = "APPROVER" | "NOBODY";
type Visibility = "LESSON_DAY" | "ON_APPROVAL" | "AFTER_TAUGHT";

const DEFAULT_RULES = {
  reviewer: "APPROVER" as Reviewer,
  dueDay: "Friday",
  dueTime: "4:00 pm",
  visibility: "LESSON_DAY" as Visibility,
  remind: true,
};

const REVIEWERS: { value: Reviewer; title: string; description: string; plain: string }[] = [
  {
    value: "APPROVER",
    title: "Anyone who can approve lesson notes",
    description: "Give people the permission in Permissions. They check notes in their own branch.",
    plain: "Someone with the approve permission in that branch checks it.",
  },
  { value: "NOBODY", title: "Nobody", description: "Teachers publish straight to students", plain: "Nobody checks it first." },
];

const VISIBILITY: { value: Visibility; title: string; description: string; plain: string }[] = [
  {
    value: "LESSON_DAY",
    title: "On the day of the lesson",
    description: "Keeps the class together",
    plain: "Students see it on the day of the lesson.",
  },
  {
    value: "ON_APPROVAL",
    title: "As soon as it is approved",
    description: "Students can read ahead",
    plain: "Students see it as soon as it is approved.",
  },
  {
    value: "AFTER_TAUGHT",
    title: "After the lesson is marked as taught",
    description: "For revision only",
    plain: "Students see it once the lesson is marked as taught.",
  },
];

export const LessonNoteRules = () => {
  const [saved, setSaved] = useState(DEFAULT_RULES);
  const [rules, setRules] = useState(DEFAULT_RULES);

  const router = useRouter();
  const { formats, mainId } = useLessonFormatStore();
  const mainFormat = formats.find(format => format.id === mainId) ?? formats[0];
  const parts = visibleParts(mainFormat);

  const isDirty = JSON.stringify(saved) !== JSON.stringify(rules);
  const update = (changes: Partial<typeof DEFAULT_RULES>) => setRules(current => ({ ...current, ...changes }));

  const summary = [
    `Teachers send next week's notes by ${rules.dueDay}, ${rules.dueTime}${rules.remind ? ", with a reminder the day before." : "."}`,
    `Each note follows your ${mainFormat.name} format.`,
    `${REVIEWERS.find(item => item.value === rules.reviewer)?.plain} ${VISIBILITY.find(item => item.value === rules.visibility)?.plain}`,
    ...(rules.reviewer === "APPROVER" ? ["Once a note is sent, the teacher must request edit access to change it."] : []),
  ];

  const save = () => {
    setSaved(rules);
    toast({ title: "Rules saved", description: "Teachers will see the new rules on their next note.", type: "success" });
  };

  return (
    <LessonPage
      isSettings
      section="Rules"
      title="Lesson note rules"
      description="Set this once. It decides who checks notes, when they are due and when students see them."
      actions={<SectionTabs portal="settings" active="/staff/settings/lesson-notes/rules" />}
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <LessonCard>
            <CardHeading title="Who checks notes?" description="A note reaches students only after this step." />
            <div role="radiogroup" aria-label="Who checks notes" className="flex flex-col gap-2">
              {REVIEWERS.map(item => (
                <OptionCard
                  key={item.value}
                  role="radio"
                  title={item.title}
                  description={item.description}
                  selected={rules.reviewer === item.value}
                  onClick={() => update({ reviewer: item.value })}
                />
              ))}
            </div>
          </LessonCard>

          <LessonCard>
            <CardHeading title="When are notes due?" description="For the week that follows." />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Day" group>
                <OptionSelect
                  label="Day"
                  value={rules.dueDay}
                  onChange={dueDay => update({ dueDay })}
                  options={["Wednesday", "Thursday", "Friday", "Saturday"]}
                />
              </Field>
              <Field label="Time" group>
                <OptionSelect
                  label="Time"
                  value={rules.dueTime}
                  onChange={dueTime => update({ dueTime })}
                  options={["12:00 pm", "2:00 pm", "4:00 pm", "6:00 pm"]}
                />
              </Field>
            </div>
            <ToggleRow
              title="Remind teachers the day before"
              description="Only teachers with a missing note get it"
              checked={rules.remind}
              onChange={remind => update({ remind })}
            />
          </LessonCard>

          <LessonCard className="sm:flex-row sm:items-center sm:justify-between">
            <CardHeading
              title="What goes in a note?"
              description={`${mainFormat.name}: ${parts.length} parts, ${parts.filter(part => part.required).length} must be filled. Choose, rename and reorder them in Note format.`}
            />
            <LessonButton onClick={() => router.push("/staff/settings/lesson-notes/format")}>Open note format</LessonButton>
          </LessonCard>

          <LessonCard>
            <CardHeading title="When do students see a note?" description="They only ever see the student parts, never the teacher's plan." />
            <div role="radiogroup" aria-label="When students see a note" className="flex flex-col gap-2">
              {VISIBILITY.map(item => (
                <OptionCard
                  key={item.value}
                  role="radio"
                  title={item.title}
                  description={item.description}
                  selected={rules.visibility === item.value}
                  onClick={() => update({ visibility: item.value })}
                />
              ))}
            </div>
          </LessonCard>
        </div>

        <aside className="flex flex-col gap-4 xl:sticky xl:top-4 xl:w-84 xl:shrink-0">
          <section className="flex flex-col gap-3 rounded-2xl bg-[#D6C2FF] p-5 text-[#2E1660]">
            <h2 className="text-base font-semibold">In plain words</h2>
            {summary.map(line => (
              <p key={line} className="text-sm leading-6">
                {line}
              </p>
            ))}
          </section>
          <LessonCard>
            <p className="text-text-subtle text-sm">{isDirty ? "You have changes that are not saved." : "No changes to save."}</p>
            <div className="flex gap-2">
              <LessonButton tone="dark" disabled={!isDirty} onClick={save}>
                Save rules
              </LessonButton>
              <LessonButton disabled={!isDirty} onClick={() => setRules(saved)}>
                Undo
              </LessonButton>
            </div>
          </LessonCard>
        </aside>
      </div>
    </LessonPage>
  );
};
