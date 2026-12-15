"use client";

import { Suspense } from "react";
import { SubscriptionPage } from "@/components/AllSettings/SubscriptionsSettings/SubscriptionPage";
import { SubscriptionVerify } from "@/components/AllSettings/SubscriptionsSettings/SubscriptionVerify";
import { ManageAccessGate } from "@/components/ModulePermissionsWrapper/ManageAccessGate";
import { canManageSettings } from "@/lib/permissions/settings";

const VerifyPage = () => {
  return (
    <ManageAccessGate permissionUtility={canManageSettings} redirectTo="/staff/settings/subscription">
      <SubscriptionPage title="Confirming payment" subtitle="Hold on while we check your payment." backHref="/staff/settings/subscription">
        <Suspense fallback={null}>
          <SubscriptionVerify />
        </Suspense>
      </SubscriptionPage>
    </ManageAccessGate>
  );
};

export default VerifyPage;
