"use client";

import { UploadReading } from "@/components/LessonNotes/Upload/UploadReading";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canManageLessonNotes } from "@/lib/permissions/lesson-notes";

export default function UploadReadingPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canManageLessonNotes}>
      <UploadReading />
    </ModulePermissionsWrapper>
  );
}
