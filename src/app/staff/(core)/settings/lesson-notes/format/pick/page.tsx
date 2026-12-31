"use client";

import { PickFormat } from "@/components/LessonNotes/Format/Pick";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canSetUpLessonNotes } from "@/lib/permissions/lesson-notes";

export default function PickFormatPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canSetUpLessonNotes}>
      <PickFormat />
    </ModulePermissionsWrapper>
  );
}
