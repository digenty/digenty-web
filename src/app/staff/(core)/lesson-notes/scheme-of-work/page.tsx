"use client";

import { SchemeOfWork } from "@/components/LessonNotes/Scheme";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canReviewLessonNotes } from "@/lib/permissions/lesson-notes";

export default function SchemeOfWorkPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canReviewLessonNotes}>
      <SchemeOfWork />
    </ModulePermissionsWrapper>
  );
}
