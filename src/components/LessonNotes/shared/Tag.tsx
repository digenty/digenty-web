import { cn } from "@/lib/utils";
import { LESSON_NOTE_STATUS_CONFIG } from "@/queries/lesson-note";
import { ReactNode } from "react";

import { LessonNoteStatus } from "../types";

export const Tag = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span
    className={cn(
      "bg-bg-state-soft text-text-subtle inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap [&_svg]:size-3.5",
      className,
    )}
  >
    {children}
  </span>
);

export const StatusTag = ({ status }: { status: LessonNoteStatus }) => (
  <Tag className={LESSON_NOTE_STATUS_CONFIG[status].badge}>{LESSON_NOTE_STATUS_CONFIG[status].label}</Tag>
);
