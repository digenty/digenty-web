"use client";

import { TeacherWorkloadPage } from "@/components/ClassesAndSubjects/TeacherWorkload";
import { ManageAccessGate } from "@/components/ModulePermissionsWrapper/ManageAccessGate";
import { canManageClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";

const Page = () => {
  return (
    <ManageAccessGate permissionUtility={canManageClassesAndSubjects} redirectTo="/staff/classes-and-subjects">
      <TeacherWorkloadPage />
    </ManageAccessGate>
  );
};

export default Page;
