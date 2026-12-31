"use client";

import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { toast } from "@/components/Toast";

import { CardHeading, LessonCard } from "../shared/LessonCard";
import { InitialsAvatar } from "../shared/InitialsAvatar";
import { LessonButton } from "../shared/LessonButton";
import { OptionSelect } from "../shared/OptionSelect";
import { insetClass } from "../shared/styles";
import { LessonNoteStatus, NoteListItem } from "../types";
import { RemindSheet } from "./RemindSheet";

export type QueueStatus = Exclude<LessonNoteStatus, "DRAFT">;

const HEADINGS: Record<QueueStatus, { title: string; description: string }> = {
  TO_REVIEW: { title: "Waiting for your review", description: "Oldest first, so nobody waits long." },
  NOT_SENT: { title: "Not sent yet", description: "These classes have no approved note for Monday." },
  CHANGES_ASKED: { title: "Changes asked", description: "You sent these back. They return to your list when the teacher resends." },
  EDIT_REQUESTED: { title: "Asking to edit", description: "These notes are locked. Say yes to let the teacher change one." },
  APPROVED: { title: "Approved", description: "Students see each note on the day of the lesson." },
};

const ALL_TEACHERS = "all";

export const ReviewQueue = ({ status, notes }: { status: QueueStatus; notes: NoteListItem[] }) => {
  const router = useRouter();
  const [teacher, setTeacher] = useState(ALL_TEACHERS);
  const [reminded, setReminded] = useState<string[]>([]);
  const [isRemindOpen, setIsRemindOpen] = useState(false);

  const teachers = [...new Set(notes.map(note => note.teacherName))];
  const inStatus = notes.filter(note => note.status === status);
  const list = inStatus.filter(note => teacher === ALL_TEACHERS || note.teacherName === teacher);

  const remind = (note: NoteListItem) => {
    setReminded(current => [...current, note.id]);
    toast({ title: `Reminder sent to ${note.teacherName}`, type: "success" });
  };

  return (
    <LessonCard>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardHeading title={HEADINGS[status].title} description={HEADINGS[status].description} />
        <OptionSelect
          label="Teacher"
          value={teacher}
          onChange={setTeacher}
          options={[{ value: ALL_TEACHERS, label: "All teachers" }, ...teachers]}
          className="sm:w-48"
        />
      </div>

      <div className="flex flex-col gap-2.5">
        {list.map(note => (
          <div key={note.id} className="border-border-default flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3.5">
            <InitialsAvatar name={note.teacherName} />
            <div className="min-w-0 flex-1 basis-52">
              <p className="text-text-default text-sm font-semibold">{note.topic}</p>
              <p className="text-text-muted text-xs">
                {note.className} · {note.teacherName}
              </p>
            </div>
            <span className="text-text-muted basis-36 text-xs">{note.when}</span>
            {note.status === "NOT_SENT" ? (
              <LessonButton disabled={reminded.includes(note.id)} onClick={() => remind(note)}>
                {reminded.includes(note.id) ? "Reminded" : "Remind"}
              </LessonButton>
            ) : (
              <LessonButton
                tone={note.status === "TO_REVIEW" || note.status === "EDIT_REQUESTED" ? "primary" : "secondary"}
                aria-label={`Open ${note.topic}`}
                onClick={() => router.push(`/staff/lesson-notes/review/${note.id}`)}
              >
                {note.status === "TO_REVIEW" ? "Review" : note.status === "EDIT_REQUESTED" ? "See request" : "Open"}
              </LessonButton>
            )}
          </div>
        ))}

        {list.length === 0 && (
          <div className={`${insetClass} py-8 text-center`}>
            <p className="text-text-default text-sm font-semibold">Nothing here for {teacher === ALL_TEACHERS ? "this week" : teacher}</p>
            <p className="text-text-muted text-sm">Choose another teacher or tap a different box above.</p>
          </div>
        )}
      </div>

      {status === "NOT_SENT" && inStatus.length > 0 && (
        <div>
          <LessonButton tone="dark" onClick={() => setIsRemindOpen(true)}>
            <Bell />
            Remind all teachers with missing notes
          </LessonButton>
        </div>
      )}

      <RemindSheet
        open={isRemindOpen}
        onOpenChange={setIsRemindOpen}
        missing={notes.filter(note => note.status === "NOT_SENT")}
        onSent={names => setReminded(notes.filter(note => note.status === "NOT_SENT" && names.includes(note.teacherName)).map(note => note.id))}
      />
    </LessonCard>
  );
};
