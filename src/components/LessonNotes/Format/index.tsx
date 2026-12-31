"use client";

import { FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PillTabs } from "@/components/PillTabs";
import { toast } from "@/components/Toast";
import { useLessonWords } from "@/hooks/useLessonWords";
import { useLessonFormatStore } from "@/store/lessonFormat";

import { CardHeading, IconTile, LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { LessonPage, SectionTabs } from "../shared/LessonPage";
import { Field } from "../shared/Field";
import { OptionSelect } from "../shared/OptionSelect";
import { Tag } from "../shared/Tag";
import { FormatAssignment, NotePer } from "../types";
import { AssignSheet } from "./AssignSheet";
import { CheckerNames } from "./CheckerNames";
import { NOTE_PER, visibleParts } from "./formatData";

const NOTE_WORDS = ["Lesson note", "Lesson plan", "Lesson plan and note", "Weekly plan"];
const PER_TABS = (Object.keys(NOTE_PER) as NotePer[]).map(id => ({ id, label: NOTE_PER[id] }));

const describeWho = ({ target, branchName }: FormatAssignment) => ({
  who: target ?? "All classes and subjects",
  where: branchName ? `Only in ${branchName}` : "Every branch",
});

export const NoteFormatHome = () => {
  const router = useRouter();
  const { checkerLower } = useLessonWords();
  const store = useLessonFormatStore();
  const { formats, mainId, previousId, next, draft, assignments, words } = store;
  const mainFormat = formats.find(format => format.id === mainId) ?? formats[0];
  const nextFormat = formats.find(format => format.id === next?.formatId);
  const previousFormat = formats.find(format => format.id === previousId);
  const parts = visibleParts(mainFormat);
  const optional = parts.filter(part => !part.required).map(part => part.name);

  const [edited, setEdited] = useState<{ note?: string; per?: NotePer }>({});
  const current = { ...words, per: mainFormat.per, ...edited };
  const isDirty = current.note !== words.note || current.per !== mainFormat.per;

  // `null` means the sheet is closed. "new" adds a rule.
  const [editing, setEditing] = useState<FormatAssignment | "new" | null>(null);

  const saveWords = () => {
    store.saveWords({ note: current.note }, current.per);
    setEdited({});
    toast({ title: "Words saved", description: "Everyone sees the new words.", type: "success" });
  };

  const changeParts = () => {
    store.setDraft({ ...mainFormat, id: "draft" });
    router.push("/staff/settings/lesson-notes/format/build");
  };

  return (
    <LessonPage
      isSettings
      section="Note format"
      title="Note format"
      description="Make the lesson note look the way your school already works."
      actions={<SectionTabs portal="settings" active="/staff/settings/lesson-notes/format" />}
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <LessonCard>
            <div className="flex flex-wrap items-center gap-3">
              <IconTile className="bg-[#C7DCFF]">
                <FileText />
              </IconTile>
              <div className="min-w-0 flex-1">
                <p className="text-text-muted text-xs">Your main format</p>
                <h2 className="text-text-default text-lg font-semibold">{mainFormat.name}</h2>
              </div>
              <Tag className="bg-bg-badge-green text-bg-basic-green-strong">In use</Tag>
            </div>
            <p className="text-text-subtle text-sm">
              Teachers fill in {parts.length} parts for every {NOTE_PER[mainFormat.per].toLowerCase()}.
              {optional.length > 0 && ` Optional: ${optional.join(", ")}.`}
            </p>
            <ol className="flex flex-wrap gap-2">
              {parts.map((part, index) => (
                <li key={part.id}>
                  <Tag className="py-1.5">
                    <b>{index + 1}</b>
                    {part.name}
                  </Tag>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-2">
              {!draft && <LessonButton onClick={changeParts}>Change the parts</LessonButton>}
              <LessonButton onClick={() => router.push("/staff/settings/lesson-notes/format/pick")}>Choose another format</LessonButton>
              {previousFormat && <LessonButton onClick={store.goBack}>Go back to {previousFormat.name}</LessonButton>}
            </div>
          </LessonCard>

          {next && nextFormat && (
            <LessonCard className="sm:flex-row sm:items-center sm:justify-between">
              <CardHeading title={`${nextFormat.name} starts in Week ${next.week}`} description="Notes for earlier weeks keep the format above." />
              <LessonButton onClick={store.cancelNext}>Cancel the change</LessonButton>
            </LessonCard>
          )}

          {draft && (
            <LessonCard className="sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-bg-basic-amber-strong text-xs font-medium">Draft, teachers can&apos;t see it yet</p>
                <h2 className="text-text-default text-base font-semibold">{draft.name || "Format without a name"}</h2>
                <p className="text-text-muted text-sm">{visibleParts(draft).length} parts</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <LessonButton onClick={() => store.setDraft(null)}>Delete draft</LessonButton>
                <LessonButton tone="dark" onClick={() => router.push("/staff/settings/lesson-notes/format/build")}>
                  Carry on
                </LessonButton>
              </div>
            </LessonCard>
          )}

          <LessonCard>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardHeading title="Who uses which format" description="Everyone uses your main format unless you say otherwise." />
              <LessonButton onClick={() => setEditing("new")}>Add a different one</LessonButton>
            </div>
            <div className="divide-border-default flex flex-col divide-y">
              {assignments.map(assignment => {
                const { who, where } = describeWho(assignment);
                return (
                  <div key={assignment.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1 basis-40">
                      <p className="text-text-default text-sm font-semibold">{who}</p>
                      <p className="text-text-muted text-xs">{where}</p>
                    </div>
                    <Tag className="bg-bg-badge-purple text-bg-basic-purple-strong">
                      {formats.find(format => format.id === assignment.formatId)?.name}
                    </Tag>
                    <LessonButton aria-label={`Change format for ${who}, ${where}`} onClick={() => setEditing(assignment)}>
                      Change
                    </LessonButton>
                  </div>
                );
              })}
              <div className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-0 flex-1 basis-40">
                  <p className="text-text-default text-sm font-semibold">Everyone else</p>
                  <p className="text-text-muted text-xs">All other classes and subjects</p>
                </div>
                <Tag className="bg-bg-badge-blue text-bg-basic-blue-strong">{mainFormat.name}</Tag>
              </div>
            </div>
            <p className="text-text-muted text-xs">
              If two of these fit the same lesson, a branch comes before the whole school, and a subject comes before a class.
            </p>
          </LessonCard>

          <LessonCard>
            <CardHeading title="Your school's words" description="Everyone sees these when they write and check." />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="We call it a" group>
                <OptionSelect
                  label="We call it a"
                  value={current.note}
                  onChange={note => setEdited(value => ({ ...value, note }))}
                  options={NOTE_WORDS}
                />
              </Field>
              <CheckerNames />
            </div>
            <Field label="Teachers write one for each" group>
              <PillTabs tabs={PER_TABS} activeId={current.per} onChange={per => setEdited(value => ({ ...value, per: per as NotePer }))} />
            </Field>
          </LessonCard>
        </div>

        <aside className="flex flex-col gap-4 xl:sticky xl:top-4 xl:w-84 xl:shrink-0">
          <section className="flex flex-col gap-2 rounded-2xl bg-[#D6C2FF] p-5 text-[#2E1660]">
            <h2 className="text-base font-semibold">What teachers will read</h2>
            <p className="text-sm leading-6">
              Write one {current.note.toLowerCase()} for each {NOTE_PER[current.per].toLowerCase()}, then send it to the {checkerLower} to check.
            </p>
          </section>
          <LessonCard>
            <p className="text-text-subtle text-sm">{isDirty ? "You have changes that are not saved." : "No changes to save."}</p>
            <LessonButton tone="dark" disabled={!isDirty} onClick={saveWords}>
              Save words
            </LessonButton>
          </LessonCard>
          <LessonCard>
            <CardHeading title="Use your own form" description="Have a form on paper or in Word? Upload it and we copy its layout." />
            <LessonButton onClick={() => router.push("/staff/settings/lesson-notes/format/pick")}>Upload our form</LessonButton>
          </LessonCard>
          <LessonCard>
            <CardHeading title="Good to know" />
            <ul className="text-text-subtle list-disc space-y-2 pl-4 text-sm">
              <li>Changes are for new notes only. Old notes stay as they were.</li>
              <li>Hiding a part never deletes what teachers wrote in it.</li>
            </ul>
          </LessonCard>
        </aside>
      </div>

      {editing && <AssignSheet assignment={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </LessonPage>
  );
};
