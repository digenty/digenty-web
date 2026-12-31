import { LessonNoteStatus } from "@/components/LessonNotes/types";

export const LESSON_NOTE_STATUS_CONFIG: Record<LessonNoteStatus, { label: string; badge: string; tile: string }> = {
  NOT_SENT: { label: "Not sent", badge: "bg-bg-badge-red text-bg-basic-red-strong", tile: "bg-[#F7A1A8]" },
  DRAFT: { label: "Draft", badge: "bg-bg-badge-amber text-bg-basic-amber-strong", tile: "bg-[#FFD166]" },
  TO_REVIEW: { label: "To review", badge: "bg-bg-badge-amber text-bg-basic-amber-strong", tile: "bg-[#FFD166]" },
  CHANGES_ASKED: { label: "Changes asked", badge: "bg-bg-badge-purple text-bg-basic-purple-strong", tile: "bg-[#D6C2FF]" },
  EDIT_REQUESTED: { label: "Edit requested", badge: "bg-bg-badge-lime text-bg-basic-lime-strong", tile: "bg-[#C7DCFF]" },
  APPROVED: { label: "Approved", badge: "bg-bg-badge-green text-bg-basic-green-strong", tile: "bg-[#ABEFC6]" },
};
