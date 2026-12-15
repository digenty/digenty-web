"use client";

import { MidTermReportSettings } from "@/components/AllSettings/ResultSettings/MidTermReportSettings";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canViewSettings } from "@/lib/permissions/settings";

export default function MidTermReportPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewSettings}>
      <MidTermReportSettings />
    </ModulePermissionsWrapper>
  );
}
