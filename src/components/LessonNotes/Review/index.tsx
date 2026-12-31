"use client";

import { ArrowLeft, Check, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useLessonWords } from "@/hooks/useLessonWords";
import { useWeekNotes } from "@/hooks/useWeekNotes";
import { useLessonNoteStore } from "@/store/lessonNote";

import { PRACTICAL_FORMAT, STANDARD_FORMAT, visibleParts } from "../Format/formatData";
import { SENT_FRACTIONS, SENT_LIVING_THINGS } from "../mockData";
import { completeQuestions, filledOpenQuestions, isEmpty, missingFrom, totalMinutes } from "../noteContent";
import { PartIcon } from "../parts/PartIcon";
import { PartView } from "../parts/PartView";
import { AudienceTag } from "../shared/AudienceTag";
import { CardHeading, LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { LessonPage } from "../shared/LessonPage";
import { StatusTag, Tag } from "../shared/Tag";
import { PartRole } from "../types";
import { Decision, DecisionPanel } from "./DecisionPanel";
import { EditRequestCard } from "./EditRequestCard";
import { ReviewSection } from "./ReviewSection";

const QUICK_COMMENTS: Record<PartRole, string[]> = {
  OBJECTIVES: ["Make these easier to measure"],
  PREPARATION: ["Add the textbook pages"],
  STEPS: ["Give students more practice time"],
  STUDENT_NOTE: ["Add one more worked example", "Use simpler words"],
  QUICK_CHECK: ["Add a harder question"],
  HOMEWORK: ["Please add homework"],
  NONE: ["Please add more detail"],
};

const PRACTICAL_SUBJECTS = ["Basic Science", "Basic Technology"];

const HISTORY = [
  { title: "Sent for review", when: "Wednesday 21 October, 5:10 pm" },
  { title: "Started from the scheme of work", when: "Tuesday 20 October, 7:48 pm" },
];

export const ReviewNote = ({ noteId }: { noteId: string }) => {
  const router = useRouter();
  const { noteLower } = useLessonWords();
  const notes = useWeekNotes();
  const editRequests = useLessonNoteStore(state => state.editRequests);
  const [comments, setComments] = useState<Record<string, string>>({});
  const [decision, setDecision] = useState<Decision>(null);
  const [showCommentNeeded, setShowCommentNeeded] = useState(false);

  // The header follows the note that was opened; the body is one sample for each format until there is an API.
  const item = notes.find(note => note.id === noteId) ?? notes[2];
  const editRequest = editRequests[item.id];
  const isPractical = PRACTICAL_SUBJECTS.some(subject => item.className.endsWith(subject));
  const [format, content] = isPractical ? [PRACTICAL_FORMAT, SENT_LIVING_THINGS] : [STANDARD_FORMAT, SENT_FRACTIONS];
  const parts = visibleParts(format);

  const written = parts.flatMap(part => {
    const text = comments[part.id]?.trim();
    return text ? [{ title: part.name, text }] : [];
  });

  const decide = (next: "APPROVED" | "RETURNED") => {
    const blocked = next === "RETURNED" && written.length === 0;
    setShowCommentNeeded(blocked);
    if (!blocked) setDecision(next);
  };

  const checks = [
    { ok: true, title: "Matches the scheme of work", detail: `Week 7: ${item.topic}` },
    ...parts.map(part => {
      const partContent = content[part.id];
      if (isEmpty(part, partContent)) {
        return { ok: false, title: `${part.name} is empty`, detail: part.required ? "Your school asks for this" : "Optional at your school" };
      }
      const missing = missingFrom(part, partContent, format.lessonMinutes);
      const detail =
        part.type === "STEPS"
          ? `Adds up to ${totalMinutes(partContent)} of ${format.lessonMinutes} minutes`
          : part.type === "QUIZ"
            ? `${completeQuestions(partContent)} questions with answers`
            : part.type === "OPEN_QUESTIONS"
              ? `${filledOpenQuestions(partContent).length} questions`
              : "Filled in";
      return { ok: !missing, title: part.name, detail: missing ?? detail };
    }),
  ];

  return (
    <LessonPage
      section="Review"
      title={`Review ${noteLower}`}
      description="Comment on the exact part that needs work. The teacher sees your comment right there."
      actions={
        <LessonButton onClick={() => router.push("/staff/lesson-notes")}>
          <ArrowLeft />
          Back to this week
        </LessonButton>
      }
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <section className="flex flex-col gap-3 rounded-2xl bg-[#0F2A55] p-5 text-white">
            <div className="flex flex-wrap gap-2">
              {["Week 7", item.className, format.name].map(label => (
                <Tag key={label} className="bg-[#C7DCFF] text-[#0F2A55]">
                  {label}
                </Tag>
              ))}
            </div>
            <p className="text-xl font-semibold">{item.topic}</p>
            <p className="text-sm text-[#D6E4FB]">
              {item.teacherName} · Monday 26 October · {item.when}
            </p>
          </section>

          {parts.map(part => (
            <ReviewSection
              key={part.id}
              title={part.name}
              icon={<PartIcon role={part.role} />}
              tags={<AudienceTag forStudents={part.forStudents} />}
              quickComments={QUICK_COMMENTS[part.role]}
              comment={comments[part.id] ?? ""}
              locked={!!decision || item.status !== "TO_REVIEW"}
              onCommentChange={text => {
                setShowCommentNeeded(false);
                setComments(current => ({ ...current, [part.id]: text }));
              }}
            >
              <PartView part={part} content={content[part.id]} />
            </ReviewSection>
          ))}
        </div>

        <aside className="flex flex-col gap-4 xl:sticky xl:top-4 xl:w-84 xl:shrink-0">
          {item.status === "TO_REVIEW" && (
            <DecisionPanel
              decision={decision}
              onDecide={decide}
              comments={written}
              teacherName={item.teacherName}
              showCommentNeeded={showCommentNeeded}
            />
          )}
          {item.status === "EDIT_REQUESTED" && editRequest && (
            <EditRequestCard noteId={item.id} request={editRequest} teacherName={item.teacherName} />
          )}
          {item.status !== "TO_REVIEW" && item.status !== "EDIT_REQUESTED" && (
            <LessonCard>
              <StatusTag status={item.status} />
              <CardHeading
                title={item.status === "APPROVED" ? "Nothing to do here" : `With ${item.teacherName}`}
                description={
                  item.status === "APPROVED"
                    ? `If ${item.teacherName} needs to change it, a request will come to you.`
                    : "It returns to your list when the teacher sends it again."
                }
              />
            </LessonCard>
          )}
          <LessonCard>
            <CardHeading title="Checked for you" />
            {checks.map(check => (
              <div key={check.title} className="flex items-start gap-2.5">
                {check.ok ? (
                  <Check className="text-bg-basic-green-strong mt-0.5 size-4 shrink-0" />
                ) : (
                  <TriangleAlert className="text-bg-basic-amber-strong mt-0.5 size-4 shrink-0" />
                )}
                <div>
                  <p className="text-text-default text-sm font-medium">{check.title}</p>
                  <p className="text-text-muted text-xs">{check.detail}</p>
                </div>
              </div>
            ))}
          </LessonCard>
          <LessonCard>
            <CardHeading title="History" />
            {HISTORY.map(entry => (
              <div key={entry.title}>
                <p className="text-text-default text-sm font-semibold">{entry.title}</p>
                <p className="text-text-muted text-xs">{entry.when}</p>
              </div>
            ))}
          </LessonCard>
        </aside>
      </div>
    </LessonPage>
  );
};
