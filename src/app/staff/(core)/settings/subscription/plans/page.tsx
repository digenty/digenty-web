"use client";

import { PlansView } from "@/components/AllSettings/SubscriptionsSettings/PlansView";
import { SubscriptionPage } from "@/components/AllSettings/SubscriptionsSettings/SubscriptionPage";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canViewSettings } from "@/lib/permissions/settings";

const PlansPage = () => {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewSettings}>
      <SubscriptionPage
        title="All plans"
        subtitle="Compare what each plan includes, then pick the one that fits."
        backHref="/staff/settings/subscription"
      >
        <div className="border-border-default bg-bg-default shadow-light rounded-2xl border p-4 md:p-6">
          <PlansView />
        </div>
      </SubscriptionPage>
    </ModulePermissionsWrapper>
  );
};

export default PlansPage;
