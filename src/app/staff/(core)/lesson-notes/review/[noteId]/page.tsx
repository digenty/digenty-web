"use client";

import { useParams } from "next/navigation";

import { ReviewNote } from "@/components/LessonNotes/Review";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canReviewLessonNotes } from "@/lib/permissions/lesson-notes";

export default function ReviewLessonNotePage() {
  const { noteId } = useParams<{ noteId: string }>();

  return (
    <ModulePermissionsWrapper permissionUtility={canReviewLessonNotes}>
      <ReviewNote noteId={noteId} />
    </ModulePermissionsWrapper>
  );
}
