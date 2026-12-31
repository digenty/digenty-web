import { create } from "zustand";

import {
  DETAILED_FORMAT,
  FORMAT_TEMPLATES,
  PRACTICAL_FORMAT,
  STANDARD_FORMAT,
  WEEKLY_CLASS_FORMAT,
} from "@/components/LessonNotes/Format/formatData";
import { FormatRules } from "@/components/LessonNotes/Format/resolveFormat";
import { FormatAssignment, NoteFormat, NotePer } from "@/components/LessonNotes/types";

type Words = { note: string };

interface LessonFormatStore extends FormatRules {
  /** The main format before the last change, so a school can go back. */
  previousId: string | null;
  /** The format being changed. Teachers never see it. */
  draft: NoteFormat | null;
  words: Words;
  setDraft: (draft: NoteFormat | null) => void;
  /** Makes the draft the main format, now or from a later week. */
  turnOn: (from: { week: number; termId?: number } | null) => void;
  cancelNext: () => void;
  goBack: () => void;
  saveAssignment: (assignment: FormatAssignment) => void;
  removeAssignment: (id: string) => void;
  saveWords: (words: Words, per: NotePer) => void;
}

// Sample settings, kept in memory until there is a lesson notes API.
export const useLessonFormatStore = create<LessonFormatStore>(set => ({
  formats: FORMAT_TEMPLATES,
  mainId: STANDARD_FORMAT.id,
  previousId: null,
  next: null,
  draft: { ...DETAILED_FORMAT, id: "draft" },
  assignments: [
    { id: "a1", target: "Basic Science", formatId: PRACTICAL_FORMAT.id },
    { id: "a2", target: "Basic Technology", formatId: PRACTICAL_FORMAT.id },
    { id: "a3", target: "Business Studies", formatId: WEEKLY_CLASS_FORMAT.id },
  ],
  words: { note: "Lesson note" },

  setDraft: draft => set({ draft }),
  turnOn: from =>
    set(state => {
      if (!state.draft) return state;
      const format = { ...state.draft, id: crypto.randomUUID(), name: state.draft.name.trim() };
      return {
        draft: null,
        formats: [...state.formats.map(item => (item.name === format.name ? { ...item, retired: true } : item)), format],
        ...(from ? { next: { formatId: format.id, ...from } } : { next: null, previousId: state.mainId, mainId: format.id }),
      };
    }),
  cancelNext: () => set({ next: null }),
  goBack: () => set(state => (state.previousId ? { mainId: state.previousId, previousId: state.mainId } : state)),
  saveAssignment: assignment =>
    set(state => ({
      // One rule for each branch and class or subject, so a new one replaces the old.
      assignments: [
        ...state.assignments.filter(
          item => item.id !== assignment.id && !(item.branchId === assignment.branchId && item.target === assignment.target),
        ),
        assignment,
      ],
    })),
  removeAssignment: id => set(state => ({ assignments: state.assignments.filter(item => item.id !== id) })),
  saveWords: (words, per) => set(state => ({ words, formats: state.formats.map(item => (item.id === state.mainId ? { ...item, per } : item)) })),
}));
