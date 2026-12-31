"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";

import { CardHeading, LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";

export type Decision = "APPROVED" | "RETURNED" | null;

type Props = {
  decision: Decision;
  onDecide: (decision: "APPROVED" | "RETURNED") => void;
  comments: { title: string; text: string }[];
  teacherName: string;
  showCommentNeeded: boolean;
};

export const DecisionPanel = ({ decision, onDecide, comments, teacherName, showCommentNeeded }: Props) => {
  const router = useRouter();
  const count = comments.length;

  if (decision) {
    const approved = decision === "APPROVED";
    return (
      <section role="status" className={`flex flex-col gap-3 rounded-2xl p-5 text-[#1c1b29] ${approved ? "bg-[#ABEFC6]" : "bg-[#D6C2FF]"}`}>
        <h2 className="text-base font-semibold">{approved ? "Approved" : `Sent back to ${teacherName}`}</h2>
        <p className="text-sm leading-6">
          {approved
            ? `${teacherName} has been told. JSS 1A and 1B will see this note on Monday 26 October.`
            : `With ${count} ${count === 1 ? "comment" : "comments"}. It returns to your list when the teacher sends it again.`}
        </p>
        <div className="flex flex-wrap gap-2">
          <LessonButton tone="dark" onClick={() => router.push("/staff/lesson-notes")}>
            Next note to review
          </LessonButton>
        </div>
      </section>
    );
  }

  return (
    <LessonCard>
      <CardHeading
        title="Your decision"
        description={count ? `${count} ${count === 1 ? "comment" : "comments"} ready to send.` : "Read through, then approve or comment on any part."}
      />
      {comments.map(comment => (
        <div key={comment.title} className="bg-bg-badge-purple rounded-xl p-3">
          <p className="text-bg-basic-purple-strong text-xs font-semibold">{comment.title}</p>
          <p className="text-text-default text-sm">{comment.text}</p>
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <LessonButton tone="primary" onClick={() => onDecide("APPROVED")}>
          <Check />
          {count ? "Approve with comments" : "Approve note"}
        </LessonButton>
        <LessonButton onClick={() => onDecide("RETURNED")}>Ask for changes</LessonButton>
      </div>
      {showCommentNeeded && (
        <p role="alert" className="text-text-destructive text-sm">
          Add a comment to at least one part first, so the teacher knows what to change.
        </p>
      )}
    </LessonCard>
  );
};
