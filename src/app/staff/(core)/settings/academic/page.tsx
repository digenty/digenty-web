"use client";

import { AcademicSetupView } from "@/components/AllSettings/AcademicSettings/AcademicSetupView";
import { ClassesSubjectsSettings } from "@/components/AllSettings/ClassesSubjectsSettings";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canViewSettings } from "@/lib/permissions/settings";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

// ?view=structure is the Classes & subjects page, ?view=more the remaining academic sections; otherwise School year & terms.
const AcademicSettingsView = () => {
  const view = useSearchParams().get("view");
  return view === "structure" ? <ClassesSubjectsSettings /> : <AcademicSetupView />;
};

const AcedmicSettingPage = () => {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewSettings}>
      <Suspense fallback={null}>
        <AcademicSettingsView />
      </Suspense>
    </ModulePermissionsWrapper>
  );
};

export default AcedmicSettingPage;
