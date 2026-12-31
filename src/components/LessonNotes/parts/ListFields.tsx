import { Plus, X } from "lucide-react";

import { Input } from "@/components/ui/input";

import { LessonButton } from "../shared/LessonButton";
import { fieldClass } from "../shared/styles";
import { PartFieldsProps } from "./types";

export const ListFields = ({ part, content, onChange }: PartFieldsProps) => {
  const list = content.list ?? [];
  return (
    <>
      <div className="flex flex-col gap-2.5">
        {list.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="text-text-muted w-6 text-sm font-semibold">{index + 1}</span>
            <Input
              aria-label={`${part.name}, line ${index + 1}`}
              value={item}
              placeholder={part.role === "OBJECTIVES" ? "Start with a verb: find, name, explain" : undefined}
              onChange={event => onChange({ list: list.map((value, i) => (i === index ? event.target.value : value)) })}
              className={fieldClass}
            />
            <LessonButton aria-label={`Remove line ${index + 1}`} onClick={() => onChange({ list: list.filter((_, i) => i !== index) })}>
              <X />
            </LessonButton>
          </div>
        ))}
      </div>
      <div>
        <LessonButton onClick={() => onChange({ list: [...list, ""] })}>
          <Plus />
          Add line
        </LessonButton>
      </div>
    </>
  );
};
