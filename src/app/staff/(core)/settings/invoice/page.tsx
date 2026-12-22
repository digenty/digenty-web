"use client";

import { InvoiceSettingsPage } from "@/components/AllSettings/InvoiceSettings/InvoiceSettingsPage";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canViewSettings } from "@/lib/permissions/settings";
import React, { Suspense } from "react";

export default function InvoiceSettingPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewSettings}>
      <Suspense fallback={null}>
        <InvoiceSettingsPage />
      </Suspense>
    </ModulePermissionsWrapper>
  );
}
