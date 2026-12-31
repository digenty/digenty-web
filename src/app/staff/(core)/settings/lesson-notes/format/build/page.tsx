"use client";

import { FormatBuilder } from "@/components/LessonNotes/Format/Build";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canSetUpLessonNotes } from "@/lib/permissions/lesson-notes";

export default function BuildFormatPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canSetUpLessonNotes}>
      <FormatBuilder />
    </ModulePermissionsWrapper>
  );
}
