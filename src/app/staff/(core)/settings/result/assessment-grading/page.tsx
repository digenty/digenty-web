"use client";

import { AssessmentGradingSettings } from "@/components/AllSettings/ResultSettings/AssessmentGradingSettings";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canViewSettings } from "@/lib/permissions/settings";

export default function AssessmentGradingPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewSettings}>
      <AssessmentGradingSettings />
    </ModulePermissionsWrapper>
  );
}
