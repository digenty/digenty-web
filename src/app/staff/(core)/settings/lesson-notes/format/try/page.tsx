"use client";

import { TryFormat } from "@/components/LessonNotes/Format/Try";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canSetUpLessonNotes } from "@/lib/permissions/lesson-notes";

export default function TryFormatPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canSetUpLessonNotes}>
      <TryFormat />
    </ModulePermissionsWrapper>
  );
}
