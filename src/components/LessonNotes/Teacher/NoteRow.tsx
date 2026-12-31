import { ReactNode } from "react";

import { LESSON_NOTE_STATUS_CONFIG } from "@/queries/lesson-note";
import { FileText } from "lucide-react";

import { IconTile } from "../shared/LessonCard";
import { StatusTag, Tag } from "../shared/Tag";
import { LessonNoteStatus } from "../types";

type Props = {
  status: LessonNoteStatus;
  topic: string;
  detail: string;
  /** Extra line or callout under the detail. */
  children?: ReactNode;
  action: ReactNode;
};

export const NoteRow = ({ status, topic, detail, children, action }: Props) => (
  <article className="border-border-default flex flex-wrap items-center gap-3.5 rounded-2xl border p-4">
    <IconTile className={LESSON_NOTE_STATUS_CONFIG[status].tile}>
      <FileText />
    </IconTile>
    <div className="min-w-0 flex-1 basis-56">
      <p className="text-text-default text-sm font-semibold">{topic}</p>
      <p className="text-text-muted text-xs">{detail}</p>
      {children}
    </div>
    {status === "NOT_SENT" ? <Tag className={LESSON_NOTE_STATUS_CONFIG[status].badge}>Not started</Tag> : <StatusTag status={status} />}
    {action}
  </article>
);
