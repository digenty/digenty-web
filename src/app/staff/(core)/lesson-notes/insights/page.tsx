"use client";

import { LessonInsights } from "@/components/LessonNotes/Insights";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canManageLessonNotes } from "@/lib/permissions/lesson-notes";

export default function LessonInsightsPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canManageLessonNotes}>
      <LessonInsights />
    </ModulePermissionsWrapper>
  );
}
