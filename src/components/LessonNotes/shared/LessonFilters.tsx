"use client";

import { DiaryFilters } from "@/components/DailyDiary/DiaryFilters";
import { useLessonNoteStore } from "@/store/lessonNote";

/** The app's branch and term pickers, remembered across the lesson note pages. */
export const LessonFilters = () => {
  const { branchId, termId, setBranchId, setTermId } = useLessonNoteStore();
  return <DiaryFilters branchId={branchId} onBranchChange={setBranchId} termId={termId} onTermChange={setTermId} />;
};
