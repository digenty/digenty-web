"use client";

import { Suspense } from "react";
import { UpgradeOrSubscribeForm } from "@/components/AllSettings/SubscriptionsSettings/UpgradeOrSubscribeForm";
import { SubscriptionPage } from "@/components/AllSettings/SubscriptionsSettings/SubscriptionPage";
import { ManageAccessGate } from "@/components/ModulePermissionsWrapper/ManageAccessGate";
import { canManageSettings } from "@/lib/permissions/settings";

const SubscribePage = () => {
  return (
    <ManageAccessGate permissionUtility={canManageSettings} redirectTo="/staff/settings/subscription">
      <SubscriptionPage
        title="Subscribe"
        subtitle="Choose how many students to cover and pay securely."
        backHref="/staff/settings/subscription/plans"
      >
        <Suspense fallback={null}>
          <UpgradeOrSubscribeForm />
        </Suspense>
      </SubscriptionPage>
    </ManageAccessGate>
  );
};

export default SubscribePage;
