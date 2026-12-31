import { create } from "zustand";

import { EditRequest, LessonNoteStatus, NewNoteSetup } from "@/components/LessonNotes/types";

interface LessonNoteStore {
  /** Branch and term filters, kept while moving between lesson note pages. */
  branchId?: number;
  termId?: number;
  /** What the teacher picked in "Write a lesson", read by the editor and upload screens. */
  setup: NewNoteSetup | null;
  /** Sample answers, kept in memory until there is a lesson notes API. Both are keyed by note id. */
  statuses: Record<string, LessonNoteStatus>;
  editRequests: Record<string, EditRequest>;
  /** Locks the note until someone who can approve answers. */
  requestEdit: (noteId: string, request: EditRequest) => void;
  /** Yes opens the note again. No puts it back where it was. */
  answerEditRequest: (noteId: string, isApproved: boolean) => void;
  setBranchId: (branchId: number | undefined) => void;
  setTermId: (termId: number | undefined) => void;
  setSetup: (setup: NewNoteSetup | null) => void;
}

export const useLessonNoteStore = create<LessonNoteStore>(set => ({
  setup: null,
  statuses: {},
  editRequests: {
    "14": { reason: "Something is wrong in the note", details: "The table lists a printer twice.", previousStatus: "APPROVED" },
  },
  requestEdit: (noteId, request) =>
    set(state => ({
      statuses: { ...state.statuses, [noteId]: "EDIT_REQUESTED" },
      editRequests: { ...state.editRequests, [noteId]: request },
    })),
  answerEditRequest: (noteId, isApproved) =>
    set(state => {
      const { [noteId]: request, ...editRequests } = state.editRequests;
      if (!request) return state;
      return { editRequests, statuses: { ...state.statuses, [noteId]: isApproved ? "DRAFT" : request.previousStatus } };
    }),
  setBranchId: branchId => set({ branchId }),
  setTermId: termId => set({ termId }),
  setSetup: setup => set({ setup }),
}));
