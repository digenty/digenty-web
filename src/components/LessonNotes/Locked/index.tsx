"use client";

import { ArrowLeft, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { toast } from "@/components/Toast";
import { useLessonWords } from "@/hooks/useLessonWords";

import { visibleParts } from "../Format/formatData";
import { PartIcon } from "../parts/PartIcon";
import { PartView } from "../parts/PartView";
import { AudienceTag } from "../shared/AudienceTag";
import { LessonButton } from "../shared/LessonButton";
import { CardHeading, LessonCard } from "../shared/LessonCard";
import { LessonPage } from "../shared/LessonPage";
import { StatusTag } from "../shared/Tag";
import { LessonNoteStatus, NoteContent, NoteFormat } from "../types";
import { RequestEditSheet } from "./RequestEditSheet";

type Props = {
  classSubject: string;
  topic: string;
  when: string;
  status: LessonNoteStatus;
  format: NoteFormat;
  content: NoteContent;
  onRequestEdit: (reason: string, details: string) => void;
};

/** A teacher's note after it is sent. They can read it, but must ask before changing it. */
export const LockedNote = ({ classSubject, topic, when, status, format, content, onRequestEdit }: Props) => {
  const router = useRouter();
  const { checkerLower, note } = useLessonWords(classSubject);
  const [isAsking, setIsAsking] = useState(false);

  const helpText: Partial<Record<LessonNoteStatus, string>> = {
    TO_REVIEW: `The ${checkerLower} has it. You will get a message when it is approved or sent back.`,
    APPROVED: "It is approved. Students see the parts meant for them.",
    EDIT_REQUESTED: `You asked to change it. The ${checkerLower} has not answered yet.`,
  };

  return (
    <LessonPage
      section={classSubject}
      title={topic}
      description={`${note} · ${when}`}
      actions={
        <LessonButton onClick={() => router.push("/staff/lesson-notes/my-notes")}>
          <ArrowLeft />
          My notes
        </LessonButton>
      }
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {visibleParts(format).map(part => (
            <LessonCard key={part.id}>
              <div className="flex flex-wrap items-center gap-3">
                <PartIcon role={part.role} />
                <h2 className="text-text-default flex-1 basis-40 text-base font-semibold">{part.name}</h2>
                <AudienceTag forStudents={part.forStudents} />
              </div>
              <PartView part={part} content={content[part.id]} />
            </LessonCard>
          ))}
        </div>
        <aside className="order-first flex flex-col gap-4 xl:sticky xl:top-4 xl:order-none xl:w-84 xl:shrink-0">
          <LessonCard role="status">
            <StatusTag status={status} />
            <CardHeading title="This note is locked" description={helpText[status]} />
            {status === "EDIT_REQUESTED" ? (
              <LessonButton disabled>Requested edit access</LessonButton>
            ) : (
              <LessonButton tone="dark" onClick={() => setIsAsking(true)}>
                <Pencil />
                Request edit access
              </LessonButton>
            )}
          </LessonCard>
        </aside>
      </div>

      {isAsking && (
        <RequestEditSheet
          eyebrow={`${classSubject} · ${topic}`}
          checkerLower={checkerLower}
          onClose={() => setIsAsking(false)}
          onSend={(reason, details) => {
            onRequestEdit(reason, details);
            setIsAsking(false);
            toast({ title: "Request sent", description: `You will get a message when the ${checkerLower} answers.`, type: "success" });
          }}
        />
      )}
    </LessonPage>
  );
};
