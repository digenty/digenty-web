import { Paperclip, Plus, X } from "lucide-react";
import { useRef } from "react";

import { LessonButton } from "../shared/LessonButton";
import { PartFieldsProps } from "./types";

export const FileFields = ({ content, onChange }: Pick<PartFieldsProps, "content" | "onChange">) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const files = content.files ?? [];

  return (
    <div className="flex flex-wrap gap-2.5">
      {files.map((file, index) => (
        <span key={`${file}-${index}`} className="border-border-default flex h-10 items-center gap-2 rounded-xl border pl-3 text-sm font-normal">
          <Paperclip className="size-4" />
          {file}
          <button
            type="button"
            aria-label={`Remove ${file}`}
            className="cursor-pointer px-2"
            onClick={() => onChange({ files: files.filter((_, i) => i !== index) })}
          >
            <X className="size-4" />
          </button>
        </span>
      ))}
      <LessonButton onClick={() => fileInput.current?.click()}>
        <Plus />
        Add picture or file
      </LessonButton>
      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        onChange={event => {
          onChange({ files: [...files, ...Array.from(event.target.files ?? [], file => file.name)] });
          event.target.value = "";
        }}
      />
    </div>
  );
};
