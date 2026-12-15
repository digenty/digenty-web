"use client";

import { AddStudentsForm } from "@/components/AllSettings/SubscriptionsSettings/AddStudentsForm";
import { SubscriptionPage } from "@/components/AllSettings/SubscriptionsSettings/SubscriptionPage";
import { ManageAccessGate } from "@/components/ModulePermissionsWrapper/ManageAccessGate";
import { canManageSettings } from "@/lib/permissions/settings";

const AddStudentsPage = () => {
  return (
    <ManageAccessGate permissionUtility={canManageSettings} redirectTo="/staff/settings/subscription">
      <SubscriptionPage
        title="Add student places"
        subtitle="Say how many students you want to pay for, across all your branches."
        backHref="/staff/settings/subscription"
      >
        <AddStudentsForm />
      </SubscriptionPage>
    </ManageAccessGate>
  );
};

export default AddStudentsPage;
