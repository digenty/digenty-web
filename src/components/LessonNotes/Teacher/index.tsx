"use client";

import { ArrowRight, Pencil, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PastelCard, PastelCards } from "@/components/PastelCard";
import { useLessonTerms } from "@/hooks/useLessonTerms";
import { useLessonWords } from "@/hooks/useLessonWords";
import { useWeekNotes } from "@/hooks/useWeekNotes";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { useLessonNoteStore } from "@/store/lessonNote";

import { CURRENT_WEEK } from "../mockData";
import { CardHeading, IconTile, LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { LessonFilters } from "../shared/LessonFilters";
import { NoteSettingsButton } from "../shared/NoteSettingsButton";
import { OtherTermEmpty } from "../shared/OtherTermEmpty";
import { LessonPage, SectionTabs } from "../shared/LessonPage";
import { insetClass } from "../shared/styles";
import { Tag } from "../shared/Tag";
import { NoteRow } from "./NoteRow";
import { StartLessonSheet } from "./StartLessonSheet";
import { TaughtCard } from "./TaughtCard";

const FILE_TYPES = ["Word or PDF", "Photo of a handwritten note", "Slides", "Many lessons in one file"];

export const MyLessonNotes = () => {
  const router = useRouter();
  const { name } = useLoggedInUser();
  const { checker } = useLessonWords("JSS 1");
  const notes = useWeekNotes();
  const statusOf = (id: string) => notes.find(note => note.id === id)?.status ?? "APPROVED";
  const { termId, isOtherTerm, labelFor } = useLessonTerms();
  const setSetup = useLessonNoteStore(state => state.setSetup);
  // `null` means the sheet is closed. An empty object opens it with its usual class.
  const [start, setStart] = useState<{ className?: string } | null>(null);

  const firstName = name?.split(" ")[0];

  const upload = () => {
    setSetup(null);
    router.push("/staff/lesson-notes/upload");
  };

  return (
    <LessonPage
      title="My lesson notes"
      description={`${firstName ? `Hello, ${firstName}. ` : ""}3 notes need you before Friday.`}
      actions={
        <>
          <SectionTabs portal="teacher" active="/staff/lesson-notes/my-notes" />
          <NoteSettingsButton />
          <LessonFilters />
          <LessonButton tone="primary" onClick={() => setStart({})}>
            <Pencil />
            Write lesson
          </LessonButton>
        </>
      }
    >
      {isOtherTerm && <OtherTermEmpty term={labelFor(termId)} />}

      {!isOtherTerm && (
        <section className="flex flex-col gap-5 rounded-2xl bg-[#0F2A55] p-5 text-white md:flex-row md:items-center">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[#C7DCFF]">Pick up where you stopped</p>
            <p className="mt-1 text-lg font-semibold">Adding and subtracting fractions</p>
            <p className="text-sm text-[#D6E4FB]">JSS 1 Mathematics · 3 of 6 parts done · Saved today, 1:15 pm</p>
            <div
              role="progressbar"
              aria-label="3 of 6 parts done"
              aria-valuenow={50}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3.5 h-2 max-w-105 overflow-hidden rounded-full bg-white/20"
            >
              <div className="h-full w-1/2 rounded-full bg-[#FFB8E8]" />
            </div>
          </div>
          <LessonButton tone="primary" onClick={() => router.push("/staff/lesson-notes/write/3")}>
            Continue writing
            <ArrowRight />
          </LessonButton>
        </section>
      )}

      <LessonCard className="gap-6 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-3.5">
          <div className="flex items-start gap-3.5">
            <IconTile className="bg-[#D6C2FF]">
              <Upload />
            </IconTile>
            <CardHeading
              title="Upload your lesson file. We plan it for you."
              description="Send it the way it is. AI reads it, finds the class and week, and fills in the lesson note for you to check."
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {FILE_TYPES.map(type => (
              <Tag key={type}>{type}</Tag>
            ))}
          </div>
          <div className={`${insetClass} flex flex-wrap items-center justify-between gap-2.5`}>
            <div className="min-w-0">
              <p className="text-text-default text-sm font-semibold">JSS 2 algebra notes.pdf</p>
              <p className="text-text-muted text-xs">Used for Expanding algebraic expressions, Week 7</p>
            </div>
            <Tag className="bg-bg-badge-green text-bg-basic-green-strong">Planned</Tag>
          </div>
        </div>
        <button
          type="button"
          onClick={upload}
          className="bg-bg-badge-purple border-border-purple text-text-default flex min-h-45 flex-1 cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed p-6 text-center"
        >
          <Upload className="size-6" />
          <span className="hidden text-base font-semibold md:block">Drop files here</span>
          <span className="bg-bg-inverted text-text-inverted-default rounded-xl px-4 py-2 text-sm font-medium">Choose files</span>
          <span className="text-text-muted text-xs">Or take a photo with your phone</span>
        </button>
      </LessonCard>

      {!isOtherTerm && (
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
          <LessonCard className="flex-1">
            <CardHeading
              title={`Your notes for Week ${CURRENT_WEEK.number}`}
              description={`${CURRENT_WEEK.dates}. Send them by ${CURRENT_WEEK.due}.`}
            />
            <PastelCards className="lg:grid-cols-3">
              <PastelCard title="Fix and resend" value={1} tone="lilac" />
              <PastelCard title="Still to write" value={2} tone="yellow" />
              <PastelCard title="Approved" value={2} tone="green" />
            </PastelCards>
            <div className="flex flex-col gap-2.5">
              <NoteRow
                status="CHANGES_ASKED"
                topic="Source documents: invoices and receipts"
                detail="JSS 1 Business Studies · Tuesday"
                action={
                  <LessonButton tone="dark" onClick={() => router.push("/staff/lesson-notes/write/8")}>
                    Fix it
                  </LessonButton>
                }
              >
                <p className="bg-bg-badge-purple text-bg-basic-purple-strong mt-2.5 rounded-xl px-3 py-2.5 text-sm">
                  <b>{checker}:</b> 2 comments, on Lesson steps and Student note.
                </p>
              </NoteRow>
              <NoteRow
                status="DRAFT"
                topic="Adding and subtracting fractions"
                detail="JSS 1 Mathematics · Monday"
                action={<LessonButton onClick={() => router.push("/staff/lesson-notes/write/3")}>Continue</LessonButton>}
              />
              <NoteRow
                status="NOT_SENT"
                topic="Simple equations with brackets"
                detail="JSS 3 Mathematics · Thursday"
                action={<LessonButton onClick={() => setStart({ className: "JSS 3 Mathematics" })}>Start note</LessonButton>}
              />
              <NoteRow
                status={statusOf("10")}
                topic="Expanding algebraic expressions"
                detail="JSS 2 Mathematics · Monday"
                action={
                  <LessonButton onClick={() => router.push("/staff/lesson-notes/write/10")}>
                    {statusOf("10") === "DRAFT" ? "Edit" : "Open"}
                  </LessonButton>
                }
              />
              <NoteRow
                status={statusOf("14")}
                topic="Office equipment"
                detail="JSS 2 Business Studies · Wednesday"
                action={
                  <LessonButton onClick={() => router.push("/staff/lesson-notes/write/14")}>
                    {statusOf("14") === "DRAFT" ? "Edit" : "Open"}
                  </LessonButton>
                }
              />
            </div>
          </LessonCard>

          <aside className="flex flex-col gap-5 xl:w-84 xl:shrink-0">
            <TaughtCard />
            <section className="flex flex-col gap-3 rounded-2xl bg-[#C7DCFF] p-5 text-[#0F2A55]">
              <h2 className="text-base font-semibold">Week 6 results are in</h2>
              <p className="text-sm leading-6">31 of 38 JSS 1 students read your note on comparing fractions. 2 asked you a question.</p>
              <div>
                <LessonButton onClick={() => router.push("/staff/lesson-notes/insights")}>See how they did</LessonButton>
              </div>
            </section>
          </aside>
        </div>
      )}

      {start && <StartLessonSheet initialClass={start.className} onOpenChange={open => !open && setStart(null)} />}
    </LessonPage>
  );
};
