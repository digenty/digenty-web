"use client";

import { LessonNoteSettings } from "@/components/AllSettings/LessonNoteSettings";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canSetUpLessonNotes } from "@/lib/permissions/lesson-notes";

export default function Page() {
  return (
    <ModulePermissionsWrapper permissionUtility={canSetUpLessonNotes}>
      <LessonNoteSettings />
    </ModulePermissionsWrapper>
  );
}
