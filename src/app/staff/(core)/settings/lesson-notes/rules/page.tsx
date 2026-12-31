"use client";

import { LessonNoteRules } from "@/components/LessonNotes/Rules";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canSetUpLessonNotes } from "@/lib/permissions/lesson-notes";

export default function LessonNoteRulesPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canSetUpLessonNotes}>
      <LessonNoteRules />
    </ModulePermissionsWrapper>
  );
}
