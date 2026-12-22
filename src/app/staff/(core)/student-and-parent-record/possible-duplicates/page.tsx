"use client";

import { ManageAccessGate } from "@/components/ModulePermissionsWrapper/ManageAccessGate";
import { PossibleDuplicates } from "@/components/StudentAndParent/PossibleDuplicates";
import { canManageStudentParentRecords } from "@/lib/permissions/students-and-parents";

export default function page() {
  return (
    <ManageAccessGate permissionUtility={canManageStudentParentRecords} redirectTo="/staff/student-and-parent-record">
      <PossibleDuplicates />
    </ManageAccessGate>
  );
}
