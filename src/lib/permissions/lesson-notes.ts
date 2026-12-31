import { hasPermission } from ".";

// The API has no lesson note permissions yet, so each check also accepts the closest "Classes & Subjects" permission.
// Drop the fallbacks once the lesson note permissions are issued.
export const canViewLessonNotes = (permissions: string[] | undefined) =>
  hasPermission(permissions, "view_lesson_notes") || hasPermission(permissions, "view_classes_subjects");

/** Write, upload and send lesson notes (teacher). */
export const canManageLessonNotes = (permissions: string[] | undefined) =>
  hasPermission(permissions, "manage_lesson_notes") || hasPermission(permissions, "view_classes_subjects");

/** Review notes and set the scheme of work (head teacher). */
export const canReviewLessonNotes = (permissions: string[] | undefined) =>
  hasPermission(permissions, "approve_lesson_notes") || hasPermission(permissions, "manage_classes_subjects");

/** Set the note format and rules. Admins can, and so can anyone given the permission. */
export const canSetUpLessonNotes = (permissions: string[] | undefined) =>
  hasPermission(permissions, "manage_lesson_note_settings") || hasPermission(permissions, "manage_settings");
