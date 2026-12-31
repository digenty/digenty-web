import { Plus } from "lucide-react";

import { LessonButton } from "../../shared/LessonButton";
import { LessonSheet } from "../../shared/LessonSheet";
import { OptionCard } from "../../shared/OptionCard";
import { FormatPart } from "../../types";
import { READY_PARTS } from "../formatData";

type Props = { formatName: string; taken: string[]; onAdd: (part: FormatPart) => void; onOwn: () => void; onClose: () => void };

export const AddPartSheet = ({ formatName, taken, onAdd, onOwn, onClose }: Props) => (
  <LessonSheet
    open
    onOpenChange={open => !open && onClose()}
    eyebrow={formatName}
    title="Add a part"
    icon={<Plus />}
    iconClassName="bg-[#ABEFC6]"
    footer={
      <>
        <LessonButton onClick={onClose}>Cancel</LessonButton>
        <LessonButton tone="dark" onClick={onOwn}>
          Make our own part
        </LessonButton>
      </>
    }
  >
    <p className="text-text-subtle text-sm">Pick one that schools often use, or make your own.</p>
    <div className="flex flex-col gap-2.5">
      {READY_PARTS.filter(part => !taken.includes(part.name)).map(part => (
        <OptionCard key={part.id} title={part.name} description={part.help} onClick={() => onAdd(part)} />
      ))}
    </div>
  </LessonSheet>
);
