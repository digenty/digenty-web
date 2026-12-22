"use client";

import { UpgradeOrSubscribeForm } from "@/components/AllSettings/SubscriptionsSettings/UpgradeOrSubscribeForm";
import { SubscriptionPage } from "@/components/AllSettings/SubscriptionsSettings/SubscriptionPage";
import { ManageAccessGate } from "@/components/ModulePermissionsWrapper/ManageAccessGate";
import { canManageSettings } from "@/lib/permissions/settings";

const UpgradePage = () => {
  return (
    <ManageAccessGate permissionUtility={canManageSettings} redirectTo="/staff/settings/subscription">
      <SubscriptionPage title="Change plan" subtitle="Pick a different plan or billing cycle." backHref="/staff/settings/subscription">
        <UpgradeOrSubscribeForm isUpgrade />
      </SubscriptionPage>
    </ManageAccessGate>
  );
};

export default UpgradePage;
