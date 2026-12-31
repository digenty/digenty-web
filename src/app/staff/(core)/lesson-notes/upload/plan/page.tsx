"use client";

import { UploadPlan } from "@/components/LessonNotes/Upload/UploadPlan";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canManageLessonNotes } from "@/lib/permissions/lesson-notes";

export default function UploadPlanPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canManageLessonNotes}>
      <UploadPlan />
    </ModulePermissionsWrapper>
  );
}
