import { FilePlus, Undo2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";

import { LessonButton } from "../shared/LessonButton";
import { CardHeading, LessonCard } from "../shared/LessonCard";

type Props = { week: number; topic: string; hasNoLesson: boolean; onNoLesson: () => void; onWrite: () => void; onUndo: () => void };

/** Shown for a week the file skips, so a gap is never sent by mistake. */
export const MissingWeek = ({ week, topic, hasNoLesson, onNoLesson, onWrite, onUndo }: Props) => {
  const router = useRouter();
  if (hasNoLesson) {
    return (
      <LessonCard>
        <CardHeading title={`No lesson in Week ${week}`} description="We will not ask you for a note for this week." />
        <div>
          <LessonButton onClick={onUndo}>
            <Undo2 />
            Undo
          </LessonButton>
        </div>
      </LessonCard>
    );
  }
  return (
    <LessonCard>
      <CardHeading title={`Week ${week} is not in your file`} description={`Your scheme of work says: ${topic}. What should we do?`} />
      <div className="flex flex-wrap gap-2">
        <LessonButton tone="dark" onClick={onWrite}>
          <FilePlus />
          Write it here
        </LessonButton>
        <LessonButton onClick={onNoLesson}>There is no lesson that week</LessonButton>
        <LessonButton onClick={() => router.push("/staff/lesson-notes/upload")}>
          <Upload />
          Upload another file
        </LessonButton>
      </div>
      <p className="text-text-muted text-xs">Uploading another file starts again, so send or save your ready weeks first.</p>
    </LessonCard>
  );
};
