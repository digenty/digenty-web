"use client";

import { ArrowLeft, ArrowRight, Camera, Check, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { cn } from "@/lib/utils";

import { CardHeading, LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { LessonPage } from "../shared/LessonPage";
import { Tag } from "../shared/Tag";
import { MISSING_WEEKS, PLAN_CLASS, PLAN_FILE, TERM_WEEKS } from "./planData";
import { UploadSteps } from "./UploadSteps";

const FOUND = TERM_WEEKS.length - MISSING_WEEKS.length;

/** What the teacher chose to do about the unreadable photo. */
type PhotoAnswer = "RETAKEN" | "LEFT_OUT" | null;

const PHOTO_TAG: Record<NonNullable<PhotoAnswer> | "BLURRY", { label: string; badge: string }> = {
  RETAKEN: { label: "Read", badge: "bg-bg-badge-green text-bg-basic-green-strong" },
  LEFT_OUT: { label: "Left out", badge: "" },
  BLURRY: { label: "Too blurry", badge: "bg-bg-badge-amber text-bg-basic-amber-strong" },
};

export const UploadReading = () => {
  const router = useRouter();
  const [photo, setPhoto] = useState<PhotoAnswer>(null);
  const percent = photo ? 100 : 70;

  const tasks = [
    {
      done: !!photo,
      title: "Read your files",
      detail: photo === "RETAKEN" ? "Both files read" : photo ? "1 of 2 files read, 1 left out" : "1 of 2 files read",
    },
    { done: true, title: "Found the class and weeks", detail: `${PLAN_CLASS.className} ${PLAN_CLASS.subject}: ${FOUND} weeks of the first term` },
    {
      done: true,
      title: "Matched your scheme of work",
      detail: `All ${FOUND} topics are on it. Weeks ${MISSING_WEEKS.join(" and ")} are not in your file`,
    },
    {
      done: !!photo,
      title: "Put them in your school's format",
      detail:
        photo === "RETAKEN"
          ? "Used the assignment from your new photo"
          : photo
            ? "Wrote a new assignment for Week 8"
            : "Waiting for your answer below",
    },
  ];

  const files = [
    { name: PLAN_FILE, detail: `24 pages, ${FOUND} weeks`, tag: PHOTO_TAG.RETAKEN },
    { name: "IMG_2041.jpg", detail: "1 photo", tag: PHOTO_TAG[photo ?? "BLURRY"] },
  ];

  return (
    <LessonPage
      section="Upload"
      title="Plan from my files"
      description="We tell you what we found, and ask when something is not clear."
      actions={
        <LessonButton onClick={() => router.push("/staff/lesson-notes/my-notes")}>
          <ArrowLeft />
          My notes
        </LessonButton>
      }
    >
      <UploadSteps current={2} />
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <LessonCard className="flex-1">
          <CardHeading
            title={photo ? "Your notes are ready" : "Reading your files"}
            description={photo ? "Read them through before you send them." : "We need one answer from you to finish."}
          />
          <div
            role="progressbar"
            aria-label="Reading your files"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="bg-bg-state-soft h-2.5 overflow-hidden rounded-full"
          >
            <div className="bg-bg-basic-purple-accent h-full rounded-full transition-[width]" style={{ width: `${percent}%` }} />
          </div>
          <ol className="divide-border-default flex flex-col divide-y">
            {tasks.map(task => (
              <li key={task.title} className="flex items-start gap-3.5 py-3.5">
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full",
                    task.done ? "bg-[#ABEFC6] text-[#053321]" : "bg-[#FFD166] text-[#4A3500]",
                  )}
                >
                  {task.done ? <Check className="size-4" /> : <Clock className="size-4" />}
                </span>
                <div>
                  <p className="text-text-default font-semibold">{task.title}</p>
                  <p className="text-text-muted text-sm">{task.detail}</p>
                </div>
              </li>
            ))}
          </ol>
          {photo ? (
            <div role="status" className="bg-bg-badge-green flex flex-wrap items-center justify-between gap-3.5 rounded-2xl p-4">
              <p className="text-bg-basic-green-strong font-semibold">{FOUND} weeks are ready for you to check</p>
              <LessonButton tone="dark" onClick={() => router.push("/staff/lesson-notes/upload/plan")}>
                Check my notes
                <ArrowRight />
              </LessonButton>
            </div>
          ) : (
            <div className="bg-bg-badge-amber flex flex-col gap-3.5 rounded-2xl p-4">
              <div>
                <p className="text-bg-basic-amber-strong font-semibold">One photo is too blurry to read</p>
                <p className="text-text-subtle text-sm">
                  IMG_2041.jpg looks like the assignment for Week 8. You can take it again, or we can write a new one.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <LessonButton tone="dark" onClick={() => setPhoto("RETAKEN")}>
                  <Camera />
                  Take it again
                </LessonButton>
                <LessonButton onClick={() => setPhoto("LEFT_OUT")}>Carry on without it</LessonButton>
              </div>
            </div>
          )}
        </LessonCard>

        <aside className="flex flex-col gap-4 xl:w-84 xl:shrink-0">
          <LessonCard>
            <CardHeading title="Your files" />
            <div className="divide-border-default flex flex-col divide-y">
              {files.map(file => (
                <div key={file.name} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-text-default text-sm font-medium wrap-anywhere">{file.name}</p>
                    <p className="text-text-muted text-xs">{file.detail}</p>
                  </div>
                  <Tag className={file.tag.badge}>{file.tag.label}</Tag>
                </div>
              ))}
            </div>
          </LessonCard>
          <section className="flex flex-col gap-3 rounded-2xl bg-[#C7DCFF] p-5 text-[#0F2A55]">
            <h2 className="text-base font-semibold">You can leave this page</h2>
            <p className="text-sm leading-6">We keep working and send you a message when your notes are ready.</p>
            <div>
              <LessonButton onClick={() => router.push("/staff/lesson-notes/my-notes")}>Back to my notes</LessonButton>
            </div>
          </section>
        </aside>
      </div>
    </LessonPage>
  );
};
