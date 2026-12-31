"use client";

import { ArrowLeft, Camera, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { Textarea } from "@/components/ui/textarea";
import { useLessonTerms } from "@/hooks/useLessonTerms";
import { useLessonWords } from "@/hooks/useLessonWords";
import { useLessonNoteStore } from "@/store/lessonNote";

import { TEACHER_CLASSES } from "../mockData";
import { Field } from "../shared/Field";
import { CardHeading, LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { LessonPage } from "../shared/LessonPage";
import { LessonPeriodFields } from "../shared/LessonPeriodFields";
import { OptionCard } from "../shared/OptionCard";
import { OptionSelect } from "../shared/OptionSelect";
import { areaClass } from "../shared/styles";
import { Tag } from "../shared/Tag";
import { UploadSteps } from "./UploadSteps";

const ACCEPTED = ".doc,.docx,.pdf,.ppt,.pptx,.xls,.xlsx,image/*";

const fileKind = (file: File) => {
  if (file.type.startsWith("image/")) return { label: "Photo", badge: "bg-bg-badge-green text-bg-basic-green-strong" };
  if (/\.pdf$/i.test(file.name)) return { label: "PDF", badge: "bg-bg-badge-red text-bg-basic-red-strong" };
  if (/\.pptx?$/i.test(file.name)) return { label: "Slides", badge: "bg-bg-badge-amber text-bg-basic-amber-strong" };
  if (/\.xlsx?$/i.test(file.name)) return { label: "Excel", badge: "bg-bg-badge-green text-bg-basic-green-strong" };
  return { label: "Word", badge: "bg-bg-badge-blue text-bg-basic-blue-strong" };
};

const fileSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export const UploadLesson = () => {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  // Coming from "Write a lesson", the class, term and days are already chosen.
  const setup = useLessonNoteStore(state => state.setup);
  const chosen = setup?.method === "UPLOAD" ? setup : null;
  const { termId } = useLessonTerms();
  const [choosesLesson, setChoosesLesson] = useState(!!chosen);
  const [className, setClassName] = useState(chosen?.className ?? TEACHER_CLASSES[0]);
  const { checkerLower } = useLessonWords(className);
  const [period, setPeriod] = useState(chosen?.period ?? { week: 1, days: [] });
  const [note, setNote] = useState("");

  const add = (list: FileList | null) => {
    const added = Array.from(list ?? []);
    setFiles(current => [...current, ...added]);
  };

  return (
    <LessonPage
      section="Upload"
      title="Plan from my files"
      description="Upload what you have. You get a finished lesson note to check, not an empty form."
      actions={
        <LessonButton onClick={() => router.push("/staff/lesson-notes/my-notes")}>
          <ArrowLeft />
          My notes
        </LessonButton>
      }
    >
      <UploadSteps current={1} />
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <LessonCard>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              onDragOver={event => event.preventDefault()}
              onDrop={event => {
                event.preventDefault();
                add(event.dataTransfer.files);
              }}
              className="bg-bg-badge-purple border-border-purple text-text-default flex min-h-50 w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed p-6 text-center"
            >
              <Upload className="size-6" />
              <span className="hidden text-lg font-semibold md:block">Drop your files here</span>
              <span className="bg-bg-inverted text-text-inverted-default rounded-xl px-4 py-2 text-sm font-medium">Choose files</span>
              <span className="text-text-muted text-xs">Word, PDF, slides, Excel or photos. Add as many as you like.</span>
            </button>
            {[
              { ref: fileInput, accept: ACCEPTED, capture: undefined },
              { ref: cameraInput, accept: "image/*", capture: "environment" as const },
            ].map(input => (
              <input
                key={input.accept}
                ref={input.ref}
                type="file"
                multiple
                hidden
                accept={input.accept}
                capture={input.capture}
                onChange={event => {
                  add(event.target.files);
                  event.target.value = "";
                }}
              />
            ))}
            <div>
              <LessonButton onClick={() => cameraInput.current?.click()}>
                <Camera />
                Take a photo of a handwritten note
              </LessonButton>
            </div>
            {files.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <p className="text-text-default text-sm font-semibold">{files.length === 1 ? "1 file added" : `${files.length} files added`}</p>
                {files.map((file, index) => (
                  <div key={`${file.name}-${index}`} className="border-border-default flex items-center gap-3 rounded-xl border p-2.5">
                    <Tag className={fileKind(file).badge}>{fileKind(file).label}</Tag>
                    <div className="min-w-0 flex-1">
                      <p className="text-text-default text-sm font-medium wrap-anywhere">{file.name}</p>
                      <p className="text-text-muted text-xs">{fileSize(file.size)}</p>
                    </div>
                    <LessonButton aria-label={`Remove ${file.name}`} onClick={() => setFiles(current => current.filter((_, i) => i !== index))}>
                      <X />
                    </LessonButton>
                  </div>
                ))}
              </div>
            )}
          </LessonCard>

          <LessonCard>
            <CardHeading title="Which lesson is it for?" description="Not sure, or the file has many lessons? Leave it to us." />
            <div role="radiogroup" aria-label="Which lesson" className="flex flex-col gap-2">
              <OptionCard
                role="radio"
                title="Work it out from my files"
                description="We match each lesson to your classes and scheme of work"
                selected={!choosesLesson}
                onClick={() => setChoosesLesson(false)}
              />
              <OptionCard
                role="radio"
                title="I will choose"
                description="Everything here is for one lesson"
                selected={choosesLesson}
                onClick={() => setChoosesLesson(true)}
              />
            </div>
            {choosesLesson && (
              <div className="flex flex-col gap-3">
                <Field label="Class and subject" group>
                  <OptionSelect label="Class and subject" value={className} onChange={setClassName} options={TEACHER_CLASSES} />
                </Field>
                <LessonPeriodFields value={{ ...period, termId: period.termId ?? termId }} onChange={setPeriod} />
              </div>
            )}
          </LessonCard>
        </div>

        <aside className="flex flex-col gap-4 xl:sticky xl:top-4 xl:w-84 xl:shrink-0">
          <LessonCard>
            <Field label="Anything we should know? (optional)">
              <Textarea
                rows={4}
                value={note}
                onChange={event => setNote(event.target.value)}
                placeholder="e.g. My class is weak on brackets. Give them more practice."
                className={areaClass}
              />
            </Field>
            <LessonButton tone="primary" disabled={files.length === 0} onClick={() => router.push("/staff/lesson-notes/upload/reading")}>
              {files.length ? "Plan my lessons" : "Add a file first"}
            </LessonButton>
            <p className="text-text-muted text-xs">Nothing goes to the {checkerLower} or students until you send it.</p>
          </LessonCard>
          <section className="flex flex-col gap-2 rounded-2xl bg-[#D6C2FF] p-5 text-[#2E1660]">
            <h2 className="text-base font-semibold">Your file can be untidy</h2>
            <ul className="list-disc space-y-2 pl-4 text-sm">
              <li>Old notes, half notes and handwriting are fine.</li>
              <li>One file can hold a whole term.</li>
              <li>Leave out student names and results.</li>
            </ul>
          </section>
        </aside>
      </div>
    </LessonPage>
  );
};
