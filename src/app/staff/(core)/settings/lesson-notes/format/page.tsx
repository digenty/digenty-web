"use client";

import { NoteFormatHome } from "@/components/LessonNotes/Format";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canSetUpLessonNotes } from "@/lib/permissions/lesson-notes";

export default function NoteFormatPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canSetUpLessonNotes}>
      <NoteFormatHome />
    </ModulePermissionsWrapper>
  );
}
