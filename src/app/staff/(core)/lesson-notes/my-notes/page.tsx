"use client";

import { MyLessonNotes } from "@/components/LessonNotes/Teacher";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canManageLessonNotes } from "@/lib/permissions/lesson-notes";

export default function MyLessonNotesPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canManageLessonNotes}>
      <MyLessonNotes />
    </ModulePermissionsWrapper>
  );
}
