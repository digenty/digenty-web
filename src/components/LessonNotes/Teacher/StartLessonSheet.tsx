"use client";

import { Copy, FilePlus, NotebookPen, Pencil, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { useLessonTerms } from "@/hooks/useLessonTerms";
import { useLessonWords } from "@/hooks/useLessonWords";
import { useLessonFormatStore } from "@/store/lessonFormat";
import { useLessonNoteStore } from "@/store/lessonNote";

import { visibleParts } from "../Format/formatData";
import { resolveFormat } from "../Format/resolveFormat";
import { PAST_NOTES, SCHEME_GOALS, TEACHER_CLASSES } from "../mockData";
import { termWeeks, thisWeekNumber } from "../period";
import { SCHEMES } from "../Scheme/schemeData";
import { Field } from "../shared/Field";
import { IconTile } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { LessonPeriodFields } from "../shared/LessonPeriodFields";
import { LessonSheet } from "../shared/LessonSheet";
import { OptionCard } from "../shared/OptionCard";
import { OptionSelect } from "../shared/OptionSelect";
import { fieldClass, insetClass } from "../shared/styles";
import { LessonPeriod, StartMethod } from "../types";

const METHODS = [
  {
    value: "UPLOAD" as const,
    title: "Upload my lesson file",
    description: "AI reads it and plans the lesson for you",
    icon: <Upload />,
    tone: "bg-[#FFB8E8]",
  },
  {
    value: "SCHEME" as const,
    title: "Use the scheme of work",
    description: "Topic and goals are filled in for you",
    icon: <NotebookPen />,
    tone: "bg-[#C7DCFF]",
  },
  {
    value: "COPY" as const,
    title: "Copy last session's note",
    description: "What you taught in 2025/2026, ready to edit",
    icon: <Copy />,
    tone: "bg-[#FFD166]",
  },
  {
    value: "BLANK" as const,
    title: "Start with a blank note",
    description: "You still get every part of your school's format",
    icon: <FilePlus />,
    tone: "bg-[#D6C2FF]",
  },
];

type Props = {
  /** The class and subject to start with. */
  initialClass?: string;
  onOpenChange: (open: boolean) => void;
};

/** Mounted only while open, so every visit starts from fresh choices. */
export const StartLessonSheet = ({ initialClass = TEACHER_CLASSES[0], onOpenChange }: Props) => {
  const router = useRouter();
  const { branchId, setSetup } = useLessonNoteStore();
  const formatRules = useLessonFormatStore();
  const { noteLower } = useLessonWords();
  const { terms, termId } = useLessonTerms();
  const [method, setMethod] = useState<StartMethod>("UPLOAD");
  const [className, setClassName] = useState(initialClass);
  const [chosenPeriod, setChosenPeriod] = useState<LessonPeriod>();
  const [copyId, setCopyId] = useState<string>();
  const [blankTopic, setBlankTopic] = useState("");

  // Until the teacher picks one, follow the term filter and today's week.
  const period = chosenPeriod ?? { termId, week: thisWeekNumber(termWeeks(terms.find(term => term.termId === termId))) ?? 1, days: [] };

  const level = className.split(" ").slice(0, 2).join(" ");
  const subject = className.split(" ").slice(2).join(" ");
  const format = resolveFormat(formatRules, { className: level, subject, branchId, period });
  const wholeWeek = format.per === "WEEK";
  const schemeTopic = SCHEMES[level]?.[subject]?.[period.week - 1];
  const goals = schemeTopic ? SCHEME_GOALS[schemeTopic] : undefined;
  const pastNotes = PAST_NOTES.filter(note => note.className === className);
  const pastNote = pastNotes.find(note => note.id === copyId) ?? pastNotes[0];

  const topic = { UPLOAD: "", SCHEME: schemeTopic, COPY: pastNote?.draft.topic, BLANK: blankTopic.trim() }[method];
  const canStart = method === "UPLOAD" || !!topic;

  const start = () => {
    setSetup({
      method,
      className,
      period: wholeWeek ? { ...period, days: [] } : period,
      topic: topic ?? "",
      format,
      copyId: method === "COPY" ? pastNote?.id : undefined,
    });
    onOpenChange(false);
    router.push(method === "UPLOAD" ? "/staff/lesson-notes/upload" : "/staff/lesson-notes/write/new");
  };

  return (
    <LessonSheet
      open
      onOpenChange={onOpenChange}
      eyebrow={`New ${noteLower}`}
      title="Write a lesson"
      icon={<Pencil />}
      iconClassName="bg-[#F7A1A8]"
      footer={
        <>
          <LessonButton onClick={() => onOpenChange(false)}>Cancel</LessonButton>
          <LessonButton tone="dark" disabled={!canStart} onClick={start}>
            {method === "UPLOAD" ? "Choose files" : method === "COPY" ? "Copy and edit" : "Start writing"}
          </LessonButton>
        </>
      }
    >
      <Field label="Class and subject" group>
        <OptionSelect label="Class and subject" value={className} onChange={setClassName} options={TEACHER_CLASSES} />
      </Field>
      <LessonPeriodFields wholeWeek={wholeWeek} value={period} onChange={setChosenPeriod} />
      <p className={`${insetClass} text-text-subtle text-sm`}>
        Your school uses the <b>{format.name}</b> format here, with {visibleParts(format).length} parts
        {wholeWeek ? ". One covers the whole week." : "."}
      </p>

      <Field label="How do you want to start?" group>
        <div role="radiogroup" aria-label="How to start" className="flex flex-col gap-2.5">
          {METHODS.map(item => (
            <OptionCard
              key={item.value}
              role="radio"
              title={item.title}
              description={item.description}
              leading={<IconTile className={item.tone}>{item.icon}</IconTile>}
              selected={method === item.value}
              onClick={() => setMethod(item.value)}
            />
          ))}
        </div>
      </Field>

      {method === "SCHEME" && (
        <Field label={`From the scheme of work, Week ${period.week}`} group>
          <div className={insetClass}>
            {schemeTopic ? (
              <>
                <p className="text-text-default font-semibold">{schemeTopic}</p>
                {goals ? (
                  <ul className="text-text-subtle mt-2 list-disc pl-4 text-sm font-normal">
                    {goals.map(goal => (
                      <li key={goal}>{goal}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-text-muted mt-1 text-sm font-normal">No goals set for this week. You add the objectives.</p>
                )}
              </>
            ) : (
              <p className="text-text-muted text-sm font-normal">
                No topic for this week. Choose another week, or start with a blank note and type your own.
              </p>
            )}
          </div>
        </Field>
      )}

      {method === "COPY" && (
        <Field label="Which note?" group>
          {pastNotes.length ? (
            <div role="radiogroup" aria-label="Which note" className="flex flex-col gap-2.5">
              {pastNotes.map(note => (
                <OptionCard
                  key={note.id}
                  role="radio"
                  title={note.draft.topic}
                  description={`${note.className} · Week ${note.week}, 2025/2026`}
                  selected={pastNote?.id === note.id}
                  onClick={() => setCopyId(note.id)}
                />
              ))}
            </div>
          ) : (
            <p className={`${insetClass} text-text-muted text-sm font-normal`}>You have no notes for {className} from last session.</p>
          )}
        </Field>
      )}

      {method === "BLANK" && (
        <Field label="Topic">
          <Input value={blankTopic} onChange={event => setBlankTopic(event.target.value)} placeholder="e.g. Estimation" className={fieldClass} />
        </Field>
      )}
    </LessonSheet>
  );
};
