"use client";

import { PageTrail } from "@/components/PageTrail";
import { useGetCurrentSubscription } from "@/hooks/queryHooks/useSubscription";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { SettingsSideNav } from "../SettingsSideNav";
import { PlansView } from "./PlansView";
import { SubscriptionDashboard } from "./SubscriptionDashboard";

const BASE_CRUMBS = [
  { label: "Settings", url: "/staff/settings" },
  { label: "Plan & billing", url: "/staff/settings/subscription" },
];

export const SettingSubscription = () => {
  useBreadcrumb(BASE_CRUMBS);
  const { data: subscription } = useGetCurrentSubscription();

  const noPlan = !subscription || subscription.data?.status === "CANCELLED";

  return (
    <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
      <div className="flex flex-col gap-1">
        <PageTrail items={[{ label: "Settings", href: "/staff/settings" }, { label: "Plan & billing" }]} />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Plan &amp; billing</h1>
        <p className="text-text-muted max-w-xl text-sm">What you pay, how many students it covers, and your receipts.</p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
        <SettingsSideNav />
        <div className="min-w-0">
          {noPlan ? (
            <div className="border-border-default bg-bg-default shadow-light rounded-2xl border p-4 md:p-6">
              <PlansView showNoSubscriptionBanner />
            </div>
          ) : (
            <SubscriptionDashboard />
          )}
        </div>
      </div>
    </div>
  );
};
