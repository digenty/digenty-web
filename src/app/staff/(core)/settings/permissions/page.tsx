"use client";

import { PermissonsSettings } from "@/components/AllSettings/PermissionsSettings";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canViewSettings } from "@/lib/permissions/settings";
import React, { Suspense } from "react";

const PermissionSettingPage = () => {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewSettings}>
      <Suspense fallback={null}>
        <PermissonsSettings />
      </Suspense>
    </ModulePermissionsWrapper>
  );
};

export default PermissionSettingPage;
