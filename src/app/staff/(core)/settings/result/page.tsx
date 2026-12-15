"use client";

import { ResultSettingsPage } from "@/components/AllSettings/ResultSettings/ResultSettingsPage";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canViewSettings } from "@/lib/permissions/settings";
import { Suspense } from "react";

export default function SettingsResultPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewSettings}>
      <Suspense fallback={null}>
        <ResultSettingsPage />
      </Suspense>
    </ModulePermissionsWrapper>
  );
}
