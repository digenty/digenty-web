"use client";

import { ArrowLeft, LayoutTemplate, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { useLessonFormatStore } from "@/store/lessonFormat";

import { CardHeading, IconTile, LessonCard } from "../../shared/LessonCard";
import { LessonButton } from "../../shared/LessonButton";
import { LessonPage } from "../../shared/LessonPage";
import { OptionCard } from "../../shared/OptionCard";
import { NoteFormat } from "../../types";
import { FORMAT_TEMPLATES, NOTE_PER, visibleParts } from "../formatData";
import { FormFound } from "./FormFound";

const TONES = ["bg-[#ABEFC6]", "bg-[#C7DCFF]", "bg-[#FFD166]", "bg-[#FFB8E8]", "bg-[#D6C2FF]", "bg-[#F7A1A8]", "bg-[#ABEFC6]"];

export const PickFormat = () => {
  const router = useRouter();
  const { draft, setDraft } = useLessonFormatStore();
  const fileInput = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState(FORMAT_TEMPLATES[0]);
  const [fileName, setFileName] = useState<string>();

  const startFrom = (format: NoteFormat) => {
    setDraft({ ...format, id: "draft" });
    router.push("/staff/settings/lesson-notes/format/build");
  };

  return (
    <LessonPage
      isSettings
      section="Note format"
      title="Choose a format to start from"
      description="Pick the closest one, or bring your own form. You can change everything after."
      actions={
        <LessonButton onClick={() => router.push("/staff/settings/lesson-notes/format")}>
          <ArrowLeft />
          Note format
        </LessonButton>
      }
    >
      {fileName ? (
        <FormFound key={fileName} fileName={fileName} onUse={startFrom} onBack={() => setFileName(undefined)} />
      ) : (
        <>
          <LessonCard className="lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-3.5">
              <IconTile className="bg-[#D6C2FF]">
                <Upload />
              </IconTile>
              <CardHeading
                title="Already have a form? Use yours."
                description="Upload a blank or filled lesson note. AI reads the headings and builds the same format for you to check."
              />
            </div>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="bg-bg-badge-purple border-border-purple flex min-h-28 flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-4"
            >
              <span className="bg-bg-inverted text-text-inverted-default rounded-xl px-4 py-2 text-sm font-medium">Upload our form</span>
              <span className="text-text-muted text-xs">Word, PDF or a clear photo</span>
            </button>
            <input
              ref={fileInput}
              type="file"
              hidden
              accept=".doc,.docx,.pdf,image/*"
              onChange={event => {
                setFileName(event.target.files?.[0]?.name);
                event.target.value = "";
              }}
            />
          </LessonCard>

          <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
            <LessonCard className="flex-1">
              <CardHeading title="Or start from a ready one" description="You can rename, move, add or hide any part after." />
              <div role="radiogroup" aria-label="Ready formats" className="grid gap-2.5 md:grid-cols-2">
                {FORMAT_TEMPLATES.map((format, index) => (
                  <OptionCard
                    key={format.id}
                    role="radio"
                    title={format.name}
                    description={`${format.description}. ${format.parts.length} parts, one for each ${NOTE_PER[format.per].toLowerCase()}.`}
                    leading={
                      <IconTile className={TONES[index]}>
                        <LayoutTemplate />
                      </IconTile>
                    }
                    selected={selected.id === format.id}
                    onClick={() => setSelected(format)}
                  />
                ))}
              </div>
            </LessonCard>
            <aside className="xl:sticky xl:top-4 xl:w-84 xl:shrink-0">
              <LessonCard>
                <CardHeading title={selected.name} description={`One for each ${NOTE_PER[selected.per].toLowerCase()}`} />
                <ol className="text-text-subtle list-decimal space-y-2 pl-5 text-sm">
                  {visibleParts(selected).map(part => (
                    <li key={part.id}>{part.name}</li>
                  ))}
                </ol>
                <LessonButton tone="primary" onClick={() => startFrom(selected)}>
                  Use this format
                </LessonButton>
                <p className="text-text-muted text-xs">
                  Teachers see nothing until you turn it on.
                  {draft && ` This replaces your draft, ${draft.name || "which has no name"}.`}
                </p>
              </LessonCard>
            </aside>
          </div>
        </>
      )}
    </LessonPage>
  );
};
