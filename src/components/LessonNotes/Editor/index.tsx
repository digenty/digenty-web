"use client";

import { ArrowLeft, ArrowRight, Check, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useLessonWords } from "@/hooks/useLessonWords";
import { useWeekNotes } from "@/hooks/useWeekNotes";
import { cn } from "@/lib/utils";
import { useLessonNoteStore } from "@/store/lessonNote";

import { STANDARD_FORMAT, visibleParts } from "../Format/formatData";
import { LockedNote } from "../Locked";
import { CURRENT_WEEK, FRACTIONS_NOTE, RECEIPTS_NOTE, SENT_FRACTIONS } from "../mockData";
import { isEmpty, missingFrom } from "../noteContent";
import { PartFields } from "../parts";
import { PartIcon } from "../parts/PartIcon";
import { describeDays } from "../period";
import { CheckBeforeSending } from "../shared/CheckBeforeSending";
import { AudienceTag } from "../shared/AudienceTag";
import { CardHeading, LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { LessonPage } from "../shared/LessonPage";
import { LessonNoteDraft, LessonNoteStatus, LessonPeriod, NewNoteSetup, NoteFormat, PartContent } from "../types";
import { BasicsPart } from "./BasicsPart";
import { armsFor, newDraft } from "./newDraft";
import { PartHeading } from "./PartHeading";
import { SendSheet } from "./SendSheet";

/** Sent notes can be read, not changed, until an edit request is approved. */
const LOCKED: LessonNoteStatus[] = ["TO_REVIEW", "APPROVED", "EDIT_REQUESTED"];

/** The first step of every note, before the parts from the school's format. */
const BASICS = "basics";

export const LessonEditor = ({ noteId }: { noteId: string }) => {
  const router = useRouter();
  const { setup, requestEdit } = useLessonNoteStore();
  const notes = useWeekNotes();
  const isNew = noteId === "new";
  // A new note's choices only live in memory, so a page refresh goes back to the list.
  const isLost = isNew && !setup;

  useEffect(() => {
    if (isLost) router.replace("/staff/lesson-notes/my-notes");
  }, [isLost, router]);

  if (isLost) return null;
  if (isNew && setup) return <EditorForm {...fromSetup(setup)} />;

  const item = notes.find(note => note.id === noteId) ?? notes[2];
  // Note 3 is the sample draft on "My lesson notes", though the reviewer's list shows it as sent.
  if (LOCKED.includes(item.status) && item.id !== "3") {
    return (
      <LockedNote
        classSubject={item.className}
        topic={item.topic}
        when={`Week ${CURRENT_WEEK.number}`}
        status={item.status}
        format={STANDARD_FORMAT}
        content={SENT_FRACTIONS}
        onRequestEdit={(reason, details) => requestEdit(item.id, { reason, details, previousStatus: item.status })}
      />
    );
  }

  // These were started in the standard format and keep it. One that was sent back opens on the first comment.
  const sample = item.status === "CHANGES_ASKED" ? RECEIPTS_NOTE : FRACTIONS_NOTE;
  return (
    <EditorForm
      classSubject={item.className}
      format={STANDARD_FORMAT}
      initialDraft={{ ...sample, topic: item.topic }}
      initialPeriod={{ week: CURRENT_WEEK.number, days: ["Monday"] }}
      initialPart={sample === RECEIPTS_NOTE ? "steps" : "studentNote"}
    />
  );
};

type EditorFormProps = {
  /** e.g. "JSS 1 Mathematics" */
  classSubject: string;
  format: NoteFormat;
  initialDraft: LessonNoteDraft;
  initialPeriod: LessonPeriod;
  initialPart: string;
};

const fromSetup = (setup: NewNoteSetup): EditorFormProps => ({
  classSubject: setup.className,
  format: setup.format,
  initialDraft: newDraft(setup),
  initialPeriod: setup.period,
  initialPart: visibleParts(setup.format)[0].id,
});

const EditorForm = ({ classSubject, format, initialDraft, initialPeriod, initialPart }: EditorFormProps) => {
  const { note, checker, noteLower, checkerLower } = useLessonWords(classSubject);
  const parts = visibleParts(format);
  const [className, subject] = [classSubject.split(" ").slice(0, 2).join(" "), classSubject.split(" ").slice(2).join(" ")];

  const [draft, setDraft] = useState(initialDraft);
  const [period, setPeriod] = useState(initialPeriod);
  const [current, setCurrent] = useState(initialPart);
  const [fixed, setFixed] = useState<string[]>([]);
  const [isSendOpen, setIsSendOpen] = useState(false);
  // Set once the note is sent, which locks it.
  const [sentStatus, setSentStatus] = useState<LessonNoteStatus>();

  const update = (changes: Partial<LessonNoteDraft>) => {
    setDraft(value => ({ ...value, ...changes }));
  };

  const updatePart = (id: string, changes: PartContent) => update({ content: { ...draft.content, [id]: { ...draft.content[id], ...changes } } });

  const steps = [
    { id: BASICS, name: "Lesson details", missing: draft.topic.trim() && draft.arms.length > 0 ? null : "Add a topic and an arm", isOptional: false },
    ...parts.map(part => ({
      id: part.id,
      name: part.name,
      missing: missingFrom(part, draft.content[part.id], format.lessonMinutes),
      isOptional: !part.required && isEmpty(part, draft.content[part.id]),
    })),
  ];

  const hasOpenComment = (id: string) => !!draft.feedback[id] && !fixed.includes(id);
  const todo = steps.flatMap(({ id, name, missing }) => {
    if (missing) return [{ part: id, text: missing }];
    return hasOpenComment(id) ? [{ part: id, text: `Fix: ${name}` }] : [];
  });

  const index = steps.findIndex(step => step.id === current);
  const next = steps[index + 1];
  const currentPart = parts.find(part => part.id === current);
  const studentParts = parts.filter(part => part.forStudents).map(part => part.name);

  const goTo = (part: string) => {
    setCurrent(part);
    setIsSendOpen(false);
  };

  const comment = draft.feedback[current];
  const feedback = comment ? (
    <div className="bg-bg-badge-purple flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3.5">
      <div className="min-w-0 flex-1 basis-64">
        <p className="text-bg-basic-purple-strong text-xs font-semibold">{checker} asked</p>
        <p className="text-text-default text-sm leading-6">{comment}</p>
      </div>
      <LessonButton
        aria-pressed={fixed.includes(current)}
        onClick={() => setFixed(value => (value.includes(current) ? value.filter(part => part !== current) : [...value, current]))}
      >
        {fixed.includes(current) ? "Done. Undo?" : "Mark as fixed"}
      </LessonButton>
    </div>
  ) : null;

  if (sentStatus) {
    return (
      <LockedNote
        classSubject={classSubject}
        topic={draft.topic}
        when={`Week ${period.week}, ${describeDays(period.days)}`}
        status={sentStatus}
        format={format}
        content={draft.content}
        onRequestEdit={() => setSentStatus("EDIT_REQUESTED")}
      />
    );
  }

  return (
    <LessonPage
      section={classSubject}
      title={`Write ${noteLower}`}
      description={`${draft.topic} · Week ${period.week} · ${describeDays(period.days)}`}
      actions={
        <>
          <span role="status" className="text-text-muted flex items-center gap-1.5 text-xs">
            {/* Nothing is stored until there is a lesson notes API. */}
            Changes are not saved yet
          </span>
          <LessonButton disabled>See student view</LessonButton>
        </>
      }
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <nav
          aria-label="Parts of the note"
          className="border-border-default bg-bg-default flex gap-1 overflow-x-auto rounded-2xl border p-2.5 lg:w-60 lg:shrink-0 lg:flex-col"
        >
          {steps.map((part, number) => {
            const hasComment = hasOpenComment(part.id);
            const isDone = !part.missing && !part.isOptional;
            return (
              <button
                key={part.id}
                type="button"
                aria-current={current === part.id ? "step" : undefined}
                onClick={() => goTo(part.id)}
                className={cn(
                  "flex min-h-14 shrink-0 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left",
                  current === part.id ? "bg-bg-badge-blue" : "hover:bg-bg-muted",
                )}
              >
                <span
                  className={cn(
                    "flex size-7.5 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    hasComment ? "bg-[#D6C2FF] text-[#2E1660]" : isDone ? "bg-[#ABEFC6] text-[#053321]" : "bg-bg-state-soft text-text-subtle",
                  )}
                >
                  {isDone && !hasComment ? <Check className="size-4" /> : number + 1}
                </span>
                <span className="lg:min-w-0">
                  <span className="text-text-default block text-sm font-semibold whitespace-nowrap lg:break-words lg:whitespace-normal">
                    {part.name}
                  </span>
                  <span
                    className={cn(
                      "block text-xs",
                      hasComment ? "text-bg-basic-purple-strong" : isDone ? "text-bg-basic-green-strong" : "text-text-muted",
                    )}
                  >
                    {hasComment ? "1 comment to fix" : isDone ? "Done" : part.isOptional ? "Optional" : "To do"}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-5 xl:flex-row xl:items-start">
          <LessonCard className="flex-1 gap-5">
            {currentPart ? (
              <>
                <PartHeading
                  title={currentPart.name}
                  description={currentPart.help}
                  icon={<PartIcon role={currentPart.role} />}
                  tag={<AudienceTag forStudents={currentPart.forStudents} />}
                />
                {feedback}
                <PartFields
                  key={currentPart.id}
                  part={currentPart}
                  content={draft.content[currentPart.id] ?? {}}
                  onChange={changes => updatePart(currentPart.id, changes)}
                  lessonMinutes={format.lessonMinutes}
                />
              </>
            ) : (
              <BasicsPart
                draft={draft}
                update={update}
                wholeWeek={format.per === "WEEK"}
                note={note}
                className={className}
                subject={subject}
                arms={armsFor(classSubject)}
                period={period}
                onPeriodChange={setPeriod}
              />
            )}
            <div className="border-border-default flex flex-wrap justify-between gap-2.5 border-t pt-4">
              <LessonButton className={cn(index === 0 && "invisible")} onClick={() => goTo(steps[index - 1].id)}>
                <ArrowLeft />
                Back
              </LessonButton>
              {next ? (
                <LessonButton tone="dark" className="max-w-full" onClick={() => goTo(next.id)}>
                  <span className="truncate">Next: {next.name}</span>
                  <ArrowRight />
                </LessonButton>
              ) : (
                <LessonButton tone="primary" onClick={() => setIsSendOpen(true)}>
                  Send for review
                </LessonButton>
              )}
            </div>
          </LessonCard>

          <aside className="flex flex-col gap-4 xl:sticky xl:top-4 xl:w-68 xl:shrink-0">
            <LessonCard>
              <CardHeading title={todo.length === 0 ? "Ready to send" : todo.length === 1 ? "1 thing left" : `${todo.length} things left`} />
              {todo.length === 0 ? (
                <p className="text-text-subtle text-sm">Everything your school asks for is here.</p>
              ) : (
                <div className="flex flex-col gap-1">
                  {todo.map(entry => (
                    <button
                      key={entry.part}
                      type="button"
                      onClick={() => goTo(entry.part)}
                      className="text-bg-basic-amber-strong flex min-h-10 cursor-pointer items-center gap-2.5 text-left text-sm font-medium"
                    >
                      <TriangleAlert className="size-4 shrink-0" />
                      {entry.text}
                    </button>
                  ))}
                </div>
              )}
              <CheckBeforeSending checkerLower={checkerLower} />
              <LessonButton tone="primary" onClick={() => setIsSendOpen(true)}>
                Send for review
              </LessonButton>
              {period.week === CURRENT_WEEK.number && <p className="text-text-muted text-xs">Due {CURRENT_WEEK.due}</p>}
            </LessonCard>
            <section className="flex flex-col gap-2 rounded-2xl bg-[#D6C2FF] p-5 text-[#2E1660]">
              <h2 className="text-base font-semibold">Who sees what?</h2>
              <p className="text-sm leading-6">
                {studentParts.length ? `Students get: ${studentParts.join(", ")}. ` : "Students don't see any part of this. "}
                Everything else stays with staff.
              </p>
            </section>
          </aside>
        </div>
      </div>

      <SendSheet
        open={isSendOpen}
        onOpenChange={setIsSendOpen}
        className={classSubject}
        week={period.week}
        topic={draft.topic}
        summary={`${format.name} · ${parts.filter(part => !isEmpty(part, draft.content[part.id])).length} of ${parts.length} parts filled in`}
        todo={todo}
        onGoTo={goTo}
        onSend={() => {
          setIsSendOpen(false);
          setSentStatus("TO_REVIEW");
        }}
      />
    </LessonPage>
  );
};
