"use client";

import { SettingSubscription } from "@/components/AllSettings/SubscriptionsSettings";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { canViewSettings } from "@/lib/permissions/settings";
import React from "react";

const SettingSubscriptionPage = () => {
  return (
    <ModulePermissionsWrapper permissionUtility={canViewSettings}>
      <SettingSubscription />
    </ModulePermissionsWrapper>
  );
};

export default SettingSubscriptionPage;
