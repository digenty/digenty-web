"use client";

import { Check, Pencil, Sparkles, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { isEmpty } from "../noteContent";
import { PartFields } from "../parts";
import { PartView } from "../parts/PartView";
import { AudienceTag } from "../shared/AudienceTag";
import { LessonButton } from "../shared/LessonButton";
import { LessonCard } from "../shared/LessonCard";
import { fieldClass } from "../shared/styles";
import { Tag } from "../shared/Tag";
import { FormatPart, PartContent } from "../types";
import { findLeftovers, leftoverLabel, removeLeftover } from "./leftovers";
import { PLAN_ASKS, PlanSource } from "./planData";

export const SOURCE_CONFIG: Record<PlanSource, { label: string; badge: string }> = {
  FILE: { label: "From your file", badge: "bg-bg-badge-green text-bg-basic-green-strong" },
  MIXED: { label: "Your file, plus AI", badge: "bg-bg-badge-blue text-bg-basic-blue-strong" },
  AI: { label: "Written by AI", badge: "bg-bg-badge-purple text-bg-basic-purple-strong" },
  NONE: { label: "Not in your file", badge: "" },
};

type Props = {
  /** Used by "things left" to scroll here. */
  id: string;
  part: FormatPart;
  content: PartContent;
  lessonMinutes: number;
  source: PlanSource;
  from: string;
  checked: boolean;
  /** Things in the file that don't agree, still waiting for the teacher. */
  doubts: string[];
  /** The change asked for, while AI is rewriting the part. */
  request?: string;
  /** Nothing can change once the week is sent. */
  locked: boolean;
  onChange: (changes: PartContent) => void;
  onToggleChecked: () => void;
  onSettle: (doubt: string) => void;
  onAsk: (request: string) => void;
};

export const PlanPart = ({
  id,
  part,
  content,
  lessonMinutes,
  source,
  from,
  checked,
  doubts,
  request,
  locked,
  onChange,
  onToggleChecked,
  onSettle,
  onAsk,
}: Props) => {
  // A part the school asks for but the file doesn't have opens ready to fill in.
  const [mode, setMode] = useState<"read" | "edit" | "ask">(part.required && isEmpty(part, content) ? "edit" : "read");
  const [ownWords, setOwnWords] = useState("");
  // The writing box reads its text once, so it starts again when text is removed from outside it.
  const [version, setVersion] = useState(0);
  const needsCheck = source === "AI" || source === "MIXED";
  const leftovers = locked ? [] : findLeftovers(content);
  const isEditing = mode === "edit" && !locked;

  const ask = (value: string) => {
    if (!value.trim()) return;
    onAsk(value.trim().replace(/\.$/, ""));
    setOwnWords("");
    setMode("read");
  };

  return (
    <LessonCard id={id} className={cn("scroll-mt-4", !locked && needsCheck && !checked && "ring-2 ring-[#D6C2FF] ring-inset")}>
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 className="text-text-default flex-1 basis-40 text-lg font-semibold">{part.name}</h2>
        <AudienceTag forStudents={part.forStudents} />
        <Tag className={SOURCE_CONFIG[source].badge}>{SOURCE_CONFIG[source].label}</Tag>
      </div>

      {!locked &&
        doubts.map(doubt => (
          <div key={doubt} className="bg-bg-badge-amber flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5">
            <p className="text-text-default flex min-w-0 flex-1 basis-60 items-start gap-2.5 text-sm">
              <TriangleAlert className="text-bg-basic-amber-strong mt-0.5 size-4 shrink-0" />
              {doubt}
            </p>
            <LessonButton onClick={() => onSettle(doubt)}>I have sorted it</LessonButton>
          </div>
        ))}
      {leftovers.map(leftover => (
        <div key={leftover} className="bg-bg-badge-amber flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5">
          <div className="min-w-0 flex-1 basis-60">
            <p className="text-bg-basic-amber-strong text-sm font-semibold">This looks unfinished</p>
            <p className="text-text-default text-sm wrap-anywhere">{leftoverLabel(leftover)}</p>
          </div>
          <LessonButton
            aria-label={`Remove ${leftoverLabel(leftover)}`}
            onClick={() => {
              onChange(removeLeftover(content, leftover));
              setVersion(value => value + 1);
            }}
          >
            Remove it
          </LessonButton>
        </div>
      ))}

      {isEditing ? (
        <PartFields key={version} part={part} content={content} onChange={onChange} lessonMinutes={lessonMinutes} />
      ) : (
        <PartView part={part} content={content} />
      )}

      {mode === "ask" && !locked && (
        <div className="bg-bg-badge-purple flex flex-col gap-2.5 rounded-xl p-3.5">
          <p className="text-bg-basic-purple-strong text-sm font-semibold">What should we change?</p>
          <div className="flex flex-wrap gap-2">
            {PLAN_ASKS[part.role].map(option => (
              <LessonButton key={option} className="rounded-full" onClick={() => ask(option)}>
                {option}
              </LessonButton>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              aria-label="Tell us in your own words"
              placeholder="Or say it in your own words"
              value={ownWords}
              onChange={event => setOwnWords(event.target.value)}
              className={fieldClass}
            />
            <LessonButton tone="dark" onClick={() => ask(ownWords)}>
              Change it
            </LessonButton>
          </div>
        </div>
      )}

      {request && !locked && (
        <p role="status" className="bg-bg-badge-green text-bg-basic-green-strong rounded-xl px-3.5 py-3 text-sm">
          Rewriting this part: {request}. The new version will appear here for you to check.
        </p>
      )}

      <div className="border-border-default flex flex-wrap items-center gap-2.5 border-t pt-3.5">
        <span className="text-text-muted min-w-0 flex-1 basis-48 text-xs wrap-anywhere">{from}</span>
        {!locked && (
          <div className="flex flex-wrap gap-2">
            {needsCheck && (
              <LessonButton
                tone="primary"
                aria-pressed={checked}
                className={cn(checked && "bg-[#ABEFC6] text-[#053321] hover:bg-[#ABEFC6]!")}
                onClick={onToggleChecked}
              >
                <Check />
                {checked ? "Checked" : "Looks right"}
              </LessonButton>
            )}
            <LessonButton onClick={() => setMode(mode === "edit" ? "read" : "edit")}>
              <Pencil />
              {mode === "edit" ? "Done" : "Edit"}
            </LessonButton>
            {part.aiHelp && (
              <LessonButton onClick={() => setMode(mode === "ask" ? "read" : "ask")}>
                <Sparkles />
                Ask AI to change
              </LessonButton>
            )}
          </div>
        )}
      </div>
    </LessonCard>
  );
};
