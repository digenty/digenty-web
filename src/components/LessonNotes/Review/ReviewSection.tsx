"use client";

import { MessageSquare } from "lucide-react";
import { ReactNode, useState } from "react";

import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import { Field } from "../shared/Field";
import { LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { areaClass } from "../shared/styles";

type Props = {
  title: string;
  icon: ReactNode;
  tags: ReactNode;
  comment: string;
  quickComments: string[];
  onCommentChange: (comment: string) => void;
  /** Hides the comment box once a decision has been made. */
  locked?: boolean;
  children: ReactNode;
};

/** One part of a lesson note with a comment box attached to it. */
export const ReviewSection = ({ title, icon, tags, comment, quickComments, onCommentChange, locked, children }: Props) => {
  const [isOpen, setIsOpen] = useState(false);

  const remove = () => {
    setIsOpen(false);
    onCommentChange("");
  };

  return (
    <LessonCard className={cn(comment.trim() && "ring-2 ring-[#B692F6] ring-inset")}>
      <div className="flex flex-wrap items-center gap-3">
        {icon}
        <h2 className="text-text-default flex-1 basis-40 text-base font-semibold">{title}</h2>
        {tags}
        <LessonButton disabled={locked} aria-label={`Comment on ${title}`} onClick={() => setIsOpen(true)}>
          <MessageSquare />
          Comment
        </LessonButton>
      </div>

      {children}

      {isOpen && !locked && (
        <div className="bg-bg-badge-purple flex flex-col gap-2.5 rounded-xl p-3.5">
          <Field label="Your comment on this part">
            <Textarea
              rows={2}
              autoFocus
              value={comment}
              placeholder="What should the teacher change?"
              onChange={event => onCommentChange(event.target.value)}
              className={areaClass}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            {quickComments.map(text => (
              <LessonButton key={text} className="rounded-full" onClick={() => onCommentChange(`${text}.`)}>
                {text}
              </LessonButton>
            ))}
            <LessonButton onClick={remove}>Remove</LessonButton>
          </div>
        </div>
      )}
    </LessonCard>
  );
};
