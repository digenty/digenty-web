"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PastelCard, PastelCards, PastelCardTone } from "@/components/PastelCard";
import { useLessonTerms } from "@/hooks/useLessonTerms";
import { useWeekNotes } from "@/hooks/useWeekNotes";

import { CURRENT_WEEK, TEACHER_PROGRESS } from "../mockData";
import { CardHeading, LessonCard } from "../shared/LessonCard";
import { InitialsAvatar } from "../shared/InitialsAvatar";
import { LessonButton } from "../shared/LessonButton";
import { LessonFilters } from "../shared/LessonFilters";
import { NoteSettingsButton } from "../shared/NoteSettingsButton";
import { OtherTermEmpty } from "../shared/OtherTermEmpty";
import { LessonPage, SectionTabs } from "../shared/LessonPage";
import { Tag } from "../shared/Tag";
import { CoverageTable } from "./CoverageTable";
import { QueueStatus, ReviewQueue } from "./ReviewQueue";

const TILES: { status: QueueStatus; title: string; footer: string; tone: PastelCardTone }[] = [
  { status: "TO_REVIEW", title: "To review", footer: "Waiting for you", tone: "yellow" },
  { status: "NOT_SENT", title: "Not sent", footer: "Due tomorrow, 4 pm", tone: "coral" },
  { status: "CHANGES_ASKED", title: "Changes asked", footer: "With the teacher", tone: "lilac" },
  { status: "EDIT_REQUESTED", title: "Edit requests", footer: "Waiting for you", tone: "blue" },
  { status: "APPROVED", title: "Approved", footer: "Ready to teach", tone: "green" },
];

const progressTag = (left: number) => {
  if (left === 0) return <Tag className="bg-bg-badge-green text-bg-basic-green-strong">All sent</Tag>;
  return <Tag className={left === 1 ? "bg-bg-badge-amber text-bg-basic-amber-strong" : "bg-bg-badge-red text-bg-basic-red-strong"}>{left} left</Tag>;
};

export const LessonNotesWeek = () => {
  const router = useRouter();
  const [status, setStatus] = useState<QueueStatus>("TO_REVIEW");
  // A note opened again for editing is waiting to be sent, like any other.
  const notes = useWeekNotes().map(note => (note.status === "DRAFT" ? { ...note, status: "NOT_SENT" as const } : note));
  const { termId, isOtherTerm, labelFor } = useLessonTerms();

  return (
    <LessonPage
      title="Lesson Notes"
      description="See which notes are in, check them, and make sure every class has a lesson ready for Monday."
      actions={
        <>
          <SectionTabs portal="admin" active="/staff/lesson-notes" />
          <NoteSettingsButton />
          <LessonFilters />
        </>
      }
    >
      {isOtherTerm ? (
        <OtherTermEmpty term={labelFor(termId)} />
      ) : (
        <>
          <LessonCard aria-label={`Week ${CURRENT_WEEK.number} at a glance`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardHeading
                title={`Week ${CURRENT_WEEK.number} · ${CURRENT_WEEK.dates}`}
                description={`${notes.length} notes expected. Teachers have until ${CURRENT_WEEK.due}.`}
              />
              {/* Only the current week has sample data. */}
              <div className="flex gap-2">
                <LessonButton disabled>
                  <ChevronLeft />
                  Week {CURRENT_WEEK.number - 1}
                </LessonButton>
                <LessonButton disabled>
                  Week {CURRENT_WEEK.number + 1}
                  <ChevronRight />
                </LessonButton>
              </div>
            </div>
            <PastelCards className="lg:grid-cols-5">
              {TILES.map(tile => (
                <PastelCard
                  key={tile.status}
                  title={tile.title}
                  value={notes.filter(note => note.status === tile.status).length}
                  footer={tile.footer}
                  tone={tile.tone}
                  selected={status === tile.status}
                  onClick={() => setStatus(tile.status)}
                />
              ))}
            </PastelCards>
          </LessonCard>

          <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
            <div className="min-w-0 flex-1">
              <ReviewQueue status={status} notes={notes} />
            </div>
            <aside className="flex flex-col gap-5 xl:w-80 xl:shrink-0">
              <LessonCard>
                <CardHeading title="Teachers this week" />
                <div className="divide-border-default flex flex-col divide-y">
                  {TEACHER_PROGRESS.map(teacher => (
                    <div key={teacher.name} className="flex items-center gap-3 py-3">
                      <InitialsAvatar name={teacher.name} />
                      <div className="min-w-0 flex-1">
                        <p className="text-text-default truncate text-sm font-semibold">{teacher.name}</p>
                        <p className="text-text-muted text-xs">
                          {teacher.sent} of {teacher.expected} sent
                        </p>
                      </div>
                      {progressTag(teacher.expected - teacher.sent)}
                    </div>
                  ))}
                </div>
              </LessonCard>

              <section className="flex flex-col gap-3 rounded-2xl bg-[#C7DCFF] p-5 text-[#0F2A55]">
                <h2 className="text-base font-semibold">Last week in class</h2>
                <p className="text-sm leading-6">
                  <b>13 of 15</b> Week 5 lessons were marked as taught. JSS 2 Basic Technology and JSS 3 Mathematics moved theirs to this week.
                </p>
                <div>
                  <LessonButton onClick={() => router.push("/staff/lesson-notes/scheme-of-work")}>See scheme progress</LessonButton>
                </div>
              </section>
            </aside>
          </div>

          <CoverageTable />
        </>
      )}
    </LessonPage>
  );
};
