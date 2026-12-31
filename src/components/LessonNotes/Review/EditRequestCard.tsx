import { Check } from "lucide-react";

import { toast } from "@/components/Toast";
import { useLessonNoteStore } from "@/store/lessonNote";

import { LessonButton } from "../shared/LessonButton";
import { CardHeading, LessonCard } from "../shared/LessonCard";
import { insetClass } from "../shared/styles";
import { EditRequest } from "../types";

type Props = { noteId: string; request: EditRequest; teacherName: string };

/** A teacher's request to change a locked note, for someone who can approve notes. */
export const EditRequestCard = ({ noteId, request, teacherName }: Props) => {
  const answerEditRequest = useLessonNoteStore(state => state.answerEditRequest);

  const answer = (isApproved: boolean) => {
    answerEditRequest(noteId, isApproved);
    toast({
      title: isApproved ? "Edit access given" : "Request rejected",
      description: isApproved ? `${teacherName} can change the note and must send it again.` : `${teacherName} has been told. The note stays locked.`,
      type: "success",
    });
  };

  return (
    <LessonCard>
      <CardHeading title={`${teacherName} wants to edit this note`} description="If you say yes, it comes back to you for review after the change." />
      <div className={insetClass}>
        <p className="text-text-default text-sm font-semibold">{request.reason}</p>
        {request.details && <p className="text-text-subtle text-sm">{request.details}</p>}
      </div>
      {request.previousStatus === "APPROVED" && (
        <p className="text-text-muted text-xs">Students keep seeing the approved note until you approve the new one.</p>
      )}
      <div className="flex flex-col gap-2">
        <LessonButton tone="primary" onClick={() => answer(true)}>
          <Check />
          Approve access
        </LessonButton>
        <LessonButton onClick={() => answer(false)}>Reject access</LessonButton>
      </div>
    </LessonCard>
  );
};
