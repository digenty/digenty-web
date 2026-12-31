"use client";

import { UploadLesson } from "@/components/LessonNotes/Upload";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canManageLessonNotes } from "@/lib/permissions/lesson-notes";

export default function UploadLessonPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canManageLessonNotes}>
      <UploadLesson />
    </ModulePermissionsWrapper>
  );
}
