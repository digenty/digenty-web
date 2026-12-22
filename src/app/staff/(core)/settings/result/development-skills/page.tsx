"use client";

import { DevelopmentSkillsSettings } from "@/components/AllSettings/ResultSettings/DevelopmentSkillsSettings";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canViewSettings } from "@/lib/permissions/settings";

export default function DevelopmentSkillsPage() {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewSettings}>
      <DevelopmentSkillsSettings />
    </ModulePermissionsWrapper>
  );
}
