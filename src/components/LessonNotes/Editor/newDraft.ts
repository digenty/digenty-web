import { STANDARD_FORMAT } from "../Format/formatData";
import { PAST_NOTES, SCHEME_GOALS } from "../mockData";
import { blankNote, contentFromLines, moveToFormat } from "../noteContent";
import { LessonNoteDraft, NewNoteSetup } from "../types";

export const armsFor = (className: string) => {
  const level = className.split(" ").slice(0, 2).join(" ");
  return [`${level}A`, `${level}B`];
};

/** The starting content of a new note, based on how the teacher chose to start and the school's format. */
export const newDraft = ({ method, className, topic, copyId, format }: NewNoteSetup): LessonNoteDraft => {
  const draft: LessonNoteDraft = { topic, arms: armsFor(className), content: blankNote(format), feedback: {} };

  const past = method === "COPY" ? PAST_NOTES.find(note => note.id === copyId) : undefined;
  if (past) return { ...draft, content: moveToFormat(past.draft.content, STANDARD_FORMAT, format) };

  const goals = method === "SCHEME" ? SCHEME_GOALS[topic] : undefined;
  const objectives = format.parts.find(part => part.role === "OBJECTIVES" && !part.hidden);
  if (!goals || !objectives) return draft;
  return { ...draft, content: { ...draft.content, [objectives.id]: contentFromLines(objectives, goals, format.lessonMinutes) } };
};
