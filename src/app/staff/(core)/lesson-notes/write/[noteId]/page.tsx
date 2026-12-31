"use client";

import { useParams } from "next/navigation";

import { LessonEditor } from "@/components/LessonNotes/Editor";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canManageLessonNotes } from "@/lib/permissions/lesson-notes";

export default function WriteLessonNotePage() {
  const { noteId } = useParams<{ noteId: string }>();

  return (
    <ModulePermissionsWrapper permissionUtility={canManageLessonNotes}>
      <LessonEditor noteId={noteId} />
    </ModulePermissionsWrapper>
  );
}
