import { WEEK_NOTES } from "@/components/LessonNotes/mockData";
import { useLessonNoteStore } from "@/store/lessonNote";

/** This week's notes, with what has happened to them since the page opened. */
export const useWeekNotes = () => {
  const statuses = useLessonNoteStore(state => state.statuses);
  return WEEK_NOTES.map(note => ({ ...note, status: statuses[note.id] ?? note.status }));
};
