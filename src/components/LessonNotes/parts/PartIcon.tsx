import { BookOpen, Clock, FileText, ListChecks, NotebookPen, Pencil, Target } from "lucide-react";

import { IconTile } from "../shared/LessonCard";
import { PartRole } from "../types";

const ICONS: Record<PartRole, { Icon: typeof Clock; tone: string }> = {
  OBJECTIVES: { Icon: Target, tone: "bg-[#FFD166]" },
  PREPARATION: { Icon: BookOpen, tone: "bg-[#D6C2FF]" },
  STEPS: { Icon: Clock, tone: "bg-[#C7DCFF]" },
  STUDENT_NOTE: { Icon: FileText, tone: "bg-[#FFB8E8]" },
  QUICK_CHECK: { Icon: ListChecks, tone: "bg-[#ABEFC6]" },
  HOMEWORK: { Icon: NotebookPen, tone: "bg-[#FFD166]" },
  NONE: { Icon: Pencil, tone: "bg-[#C7DCFF]" },
};

export const PartIcon = ({ role }: { role: PartRole }) => {
  const { Icon, tone } = ICONS[role];
  return (
    <IconTile className={tone}>
      <Icon />
    </IconTile>
  );
};
