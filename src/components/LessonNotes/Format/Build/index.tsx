"use client";

import { ArrowDown, ArrowLeft, ArrowUp, GripVertical, Lock, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { PillTabs } from "@/components/PillTabs";
import { toast } from "@/components/Toast";
import { Input } from "@/components/ui/input";
import { useDragSort } from "@/hooks/useDragSort";
import { cn } from "@/lib/utils";
import { useLessonFormatStore } from "@/store/lessonFormat";

import { AudienceTag } from "../../shared/AudienceTag";
import { Field } from "../../shared/Field";
import { CardHeading, LessonCard } from "../../shared/LessonCard";
import { LessonButton } from "../../shared/LessonButton";
import { LessonPage } from "../../shared/LessonPage";
import { OptionSelect } from "../../shared/OptionSelect";
import { fieldClass, insetClass } from "../../shared/styles";
import { FormatPart, NoteFormat, NotePer } from "../../types";
import { LESSON_LENGTHS, newPart, NOTE_PER, PART_TYPES, visibleParts } from "../formatData";
import { AddPartSheet } from "./AddPartSheet";
import { FormatPreview } from "./FormatPreview";
import { PartSheet } from "./PartSheet";
import { TurnOnSheet } from "./TurnOnSheet";

export const FormatBuilder = () => {
  const router = useRouter();
  const draft = useLessonFormatStore(state => state.draft);

  // There is nothing to build once the draft is turned on or deleted.
  useEffect(() => {
    if (!draft) router.replace("/staff/settings/lesson-notes/format");
  }, [draft, router]);

  return draft && <BuilderForm draft={draft} />;
};

const BuilderForm = ({ draft }: { draft: NoteFormat }) => {
  const router = useRouter();
  const setDraft = useLessonFormatStore(state => state.setDraft);
  const [viewer, setViewer] = useState("teacher");
  const [editing, setEditing] = useState<FormatPart | null>(null);
  const [sheet, setSheet] = useState<"add" | "turnOn" | null>(null);

  const visible = visibleParts(draft);
  const hidden = draft.parts.filter(part => part.hidden);
  const isNameless = !draft.name.trim();

  const update = (changes: Partial<NoteFormat>) => setDraft({ ...draft, ...changes });

  const move = (from: number, to: number) => {
    const parts = [...visible];
    const [part] = parts.splice(from, 1);
    parts.splice(to, 0, part);
    update({ parts: [...parts, ...hidden] });
  };
  const { draggingIndex, startDrag, rowStyle } = useDragSort(move);

  /** Saves a changed part in place, and puts new or shown again parts at the end of the list. */
  const savePart = (part: FormatPart) => {
    const inPlace = visible.some(item => item.id === part.id);
    const others = hidden.filter(item => item.id !== part.id);
    update({ parts: inPlace ? draft.parts.map(item => (item.id === part.id ? part : item)) : [...visible, part, ...others] });
    if (!inPlace) toast({ title: `${part.name} is at the end of the list`, type: "success" });
  };

  return (
    <LessonPage
      isSettings
      section="Note format"
      title="Change the parts"
      description="Drag to move, or use the arrows. Rename, add or hide parts. The preview changes as you go."
      actions={
        <>
          <LessonButton onClick={() => router.push("/staff/settings/lesson-notes/format")}>
            <ArrowLeft />
            Note format
          </LessonButton>
          <LessonButton onClick={() => router.push("/staff/settings/lesson-notes/format/try")}>Try it</LessonButton>
          <LessonButton tone="primary" disabled={isNameless} onClick={() => setSheet("turnOn")}>
            Turn it on
          </LessonButton>
        </>
      }
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <LessonCard>
            <Field label="Name of this format" hint={isNameless ? "Give it a name before you turn it on." : undefined}>
              <Input value={draft.name} onChange={event => update({ name: event.target.value })} className={fieldClass} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Teachers write one for each" group>
                <OptionSelect
                  label="Teachers write one for each"
                  value={draft.per}
                  onChange={per => update({ per: per as NotePer })}
                  options={Object.entries(NOTE_PER).map(([value, label]) => ({ value, label }))}
                />
              </Field>
              <Field label="How long is a lesson?" hint="Steps with minutes must add up to this." group>
                <OptionSelect
                  label="How long is a lesson?"
                  value={String(draft.lessonMinutes)}
                  onChange={minutes => update({ lessonMinutes: Number(minutes) })}
                  options={LESSON_LENGTHS.map(value => ({ value, label: `${value} minutes` }))}
                />
              </Field>
            </div>
            <div className={`${insetClass} flex items-start gap-3`}>
              <Lock className="text-icon-default-muted mt-0.5 size-4 shrink-0" />
              <p className="text-text-subtle text-sm">
                <b>Class, subject, week and topic</b> are on every note.
              </p>
            </div>
            <ol aria-label="Parts of the note" className="flex flex-col gap-2.5">
              {visible.map((part, index) => (
                <li
                  key={part.id}
                  style={rowStyle(index)}
                  className={cn(
                    "border-border-default bg-bg-default flex flex-wrap items-center gap-3 rounded-2xl border py-3 pr-4 pl-2",
                    draggingIndex === index && "border-border-darker shadow-lg",
                  )}
                >
                  {/* The arrow buttons do the same for keyboards and screen readers. */}
                  <span
                    aria-hidden
                    title="Drag to move"
                    onPointerDown={event => startDrag(event, index)}
                    className={cn(
                      "text-icon-default-muted hover:bg-bg-state-soft -mr-2 flex h-10 w-8 shrink-0 touch-none items-center justify-center rounded-lg select-none",
                      draggingIndex === index ? "cursor-grabbing" : "cursor-grab",
                    )}
                  >
                    <GripVertical className="size-4" />
                  </span>
                  <span className="bg-bg-state-soft text-text-subtle flex size-7.5 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="text-text-default text-sm font-semibold">{part.name}</p>
                    <p className="text-text-muted text-xs">
                      {PART_TYPES[part.type].title}, {part.required ? "must be filled" : "optional"}
                    </p>
                  </div>
                  <AudienceTag forStudents={part.forStudents} />
                  <div className="flex gap-1.5">
                    <LessonButton className="px-3" disabled={index === 0} aria-label={`Move ${part.name} up`} onClick={() => move(index, index - 1)}>
                      <ArrowUp />
                    </LessonButton>
                    <LessonButton
                      className="px-3"
                      disabled={index === visible.length - 1}
                      aria-label={`Move ${part.name} down`}
                      onClick={() => move(index, index + 1)}
                    >
                      <ArrowDown />
                    </LessonButton>
                    <LessonButton aria-label={`Edit ${part.name}`} onClick={() => setEditing(part)}>
                      Edit
                    </LessonButton>
                  </div>
                </li>
              ))}
            </ol>
            <div>
              <LessonButton onClick={() => setSheet("add")}>
                <Plus />
                Add a part
              </LessonButton>
            </div>
          </LessonCard>

          {hidden.length > 0 && (
            <LessonCard>
              <CardHeading title="Hidden parts" description="Teachers don't see these. What they wrote before is kept." />
              {hidden.map(part => (
                <div key={part.id} className="flex items-center justify-between gap-3">
                  <p className="text-text-default text-sm font-medium">{part.name}</p>
                  <LessonButton aria-label={`Show ${part.name} again`} onClick={() => savePart({ ...part, hidden: false })}>
                    Show again
                  </LessonButton>
                </div>
              ))}
            </LessonCard>
          )}
        </div>

        <aside className="xl:sticky xl:top-4 xl:w-100 xl:shrink-0">
          <LessonCard>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardHeading title="How it will look" />
              <PillTabs
                tabs={[
                  { id: "teacher", label: "Teacher" },
                  { id: "student", label: "Student" },
                ]}
                activeId={viewer}
                onChange={setViewer}
                className="w-48"
              />
            </div>
            <FormatPreview parts={viewer === "student" ? visible.filter(part => part.forStudents) : visible} forStudent={viewer === "student"} />
          </LessonCard>
        </aside>
      </div>

      {editing && <PartSheet part={editing} parts={draft.parts} onSave={savePart} onClose={() => setEditing(null)} />}
      {sheet === "add" && (
        <AddPartSheet
          formatName={draft.name}
          taken={draft.parts.map(part => part.name)}
          onAdd={part => {
            savePart({ ...part, id: crypto.randomUUID() });
            setSheet(null);
          }}
          onOwn={() => {
            setSheet(null);
            setEditing(newPart());
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "turnOn" && <TurnOnSheet formatName={draft.name} onClose={() => setSheet(null)} />}
    </LessonPage>
  );
};
