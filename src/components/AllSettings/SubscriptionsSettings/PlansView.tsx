"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { BankCard } from "@digenty/icons";
import { cn } from "@/lib/utils";
import { ComparisonTable } from "./ComparisonTable";
import { BILLING_CYCLE_TO_PLAN_TYPE, BillingCycle, STUDENT_TIER_RANGES, StudentTier } from "./type";
import { useGetCurrentSubscription, useGetPlans } from "@/hooks/queryHooks/useSubscription";
import { PlanResponseDto } from "@/api/subscription";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";

interface PlansViewProps {
  showNoSubscriptionBanner?: boolean;
}

const TIERS: StudentTier[] = ["1-200", "201-400", "401+"];
const CYCLES: BillingCycle[] = ["Termly", "Yearly"];

const tierMatchesPlan = (tier: StudentTier, plan: PlanResponseDto) => {
  const range = STUDENT_TIER_RANGES[tier];
  return plan.maxStudentCount >= range.min && plan.minStudentCount <= range.max;
};

const buildSubscribeHref = (planName: string, cycle: BillingCycle) =>
  `/staff/settings/subscription/subscribe?plan=${encodeURIComponent(planName)}&cycle=${encodeURIComponent(cycle)}`;

const NoSubscriptionBanner = () => (
  <div className="flex items-start gap-3 rounded-2xl bg-[#E4ECFF] p-4 dark:bg-[#1c2740]">
    <BankCard fill="var(--color-icon-informative)" className="mt-0.5 h-5 w-5 shrink-0" />
    <div className="flex flex-col gap-1">
      <p className="text-text-default text-sm font-semibold">You do not have an active subscription plan</p>
      <p className="text-text-subtle text-xs">To continue, select a subscription plan and get the full benefit of digenty</p>
    </div>
  </div>
);

const StudentTierTabs = ({ value, onChange }: { value: StudentTier; onChange: (v: StudentTier) => void }) => (
  <div className="hide-scrollbar flex w-full max-w-full items-center gap-1 overflow-x-auto rounded-2xl bg-[#F3F4F8] p-1.5 sm:w-auto dark:bg-white/5">
    {TIERS.map(tier => (
      <button
        key={tier}
        type="button"
        onClick={() => onChange(tier)}
        className={cn(
          "h-10 flex-1 shrink-0 rounded-xl px-4 text-sm font-medium whitespace-nowrap transition-colors sm:flex-none sm:px-8",
          value === tier ? "bg-bg-default text-text-default shadow-light" : "text-text-muted hover:text-text-default",
        )}
      >
        {tier}
      </button>
    ))}
  </div>
);

const BillingCycleTabs = ({ value, onChange }: { value: BillingCycle; onChange: (v: BillingCycle) => void }) => (
  <div className="flex items-center gap-1 rounded-2xl bg-[#F3F4F8] p-1.5 dark:bg-white/5">
    {CYCLES.map(cycle => (
      <button
        key={cycle}
        type="button"
        onClick={() => onChange(cycle)}
        className={cn(
          "h-9 rounded-xl px-4 text-sm font-medium transition-colors",
          value === cycle ? "bg-bg-default text-text-default shadow-light" : "text-text-muted hover:text-text-default",
        )}
      >
        {cycle}
      </button>
    ))}
  </div>
);

const PlanCardSkeleton = () => (
  <div className="bg-bg-default border-border-default flex flex-col gap-4 rounded-xl border p-4 sm:p-6">
    <div className="bg-bg-state-soft h-4 w-20 animate-pulse rounded" />
    <div className="bg-bg-state-soft h-5 w-24 animate-pulse rounded" />
    <div className="bg-bg-state-soft h-8 w-full animate-pulse rounded-md" />
    <div className="bg-bg-state-soft h-3 w-3/4 animate-pulse rounded" />
    <div className="bg-bg-state-soft h-3 w-2/3 animate-pulse rounded" />
  </div>
);

export const PlansView = ({ showNoSubscriptionBanner }: PlansViewProps) => {
  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Subscriptions", url: "/staff/settings/subscription" },
    { label: "Plans", url: "/staff/settings/subscription/plans" },
  ]);
  const router = useRouter();
  const [studentTier, setStudentTier] = useState<StudentTier>("1-200");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("Termly");

  const { data: plans, isLoading } = useGetPlans();
  const { data: currentSubscription } = useGetCurrentSubscription();

  const filteredPlans = useMemo(() => {
    if (!plans) return [];
    const planType = BILLING_CYCLE_TO_PLAN_TYPE[billingCycle];
    const matched = plans?.data?.filter((plan: PlanResponseDto) => plan.planType === planType && tierMatchesPlan(studentTier, plan));

    const byName = new Map<string, PlanResponseDto>();
    for (const plan of matched) {
      const existing = byName.get(plan.name);
      if (!existing || plan.pricePerStudent < existing.pricePerStudent) {
        byName.set(plan.name, plan);
      }
    }
    return Array.from(byName.values());
  }, [plans, billingCycle, studentTier]);

  const starterPlan = filteredPlans.find(p => p.name.toLowerCase().includes("starter"));
  const standardPlan = filteredPlans.find(p => p.name.toLowerCase().includes("standard"));

  const goToSubscribe = (planName: string) => router.push(buildSubscribeHref(planName, billingCycle));

  return (
    <div className="flex flex-col gap-4 md:gap-12">
      {showNoSubscriptionBanner && <NoSubscriptionBanner />}

      <div className="flex items-center justify-between">
        <h2 className="text-text-default text-lg font-semibold sm:text-xl">Choose a plan</h2>
      </div>

      <div className="flex flex-col items-center gap-6">
        <div className="flex w-full flex-col items-center gap-3">
          <p className="text-text-default text-sm font-medium">Select Student Count</p>
          <StudentTierTabs value={studentTier} onChange={setStudentTier} />
        </div>
        <div className="self-center">
          <BillingCycleTabs value={billingCycle} onChange={setBillingCycle} />
        </div>
        <ComparisonTable starterPlan={starterPlan} standardPlan={standardPlan} onSubscribe={plan => goToSubscribe(plan)} />
      </div>
    </div>
  );
};
