"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, CloseFill } from "@digenty/icons";
import { cn } from "@/lib/utils";
import { PlanResponseDto } from "@/api/subscription";

type PlanName = "Starter" | "Standard";

interface ComparisonTableProps {
  onSubscribe?: (plan: PlanName) => void;
  starterPlan?: PlanResponseDto;
  standardPlan?: PlanResponseDto;
}

const formatPrice = (price?: number) => (typeof price === "number" ? `₦${price.toLocaleString()}` : "—");

const featureCell = (included: boolean) => {
  if (!included) {
    return <CloseFill fill="var(--color-icon-default-muted)" className="size-3" />;
  }
  return (
    <div className="text-text-default flex items-center gap-1.5 text-sm">
      <Check fill="var(--color-icon-default)" className="h-3 w-3 shrink-0" />
      <span>Included</span>
    </div>
  );
};

const MOBILE_TABS: PlanName[] = ["Starter", "Standard"];

const buildFeatureRows = (plans: (PlanResponseDto | undefined)[]) => {
  const seen = new Set<string>();
  const rows: string[] = [];
  for (const plan of plans) {
    for (const feature of plan?.features ?? []) {
      if (!seen.has(feature)) {
        seen.add(feature);
        rows.push(feature);
      }
    }
  }
  return rows;
};

const MobileComparison = ({ onSubscribe, starterPlan, standardPlan }: ComparisonTableProps) => {
  const [activeTab, setActiveTab] = useState<PlanName>("Starter");
  const plansByName: Record<PlanName, PlanResponseDto | undefined> = {
    Starter: starterPlan,
    Standard: standardPlan,
  };
  const activePlan = plansByName[activeTab];
  const featureRows = useMemo(() => buildFeatureRows([starterPlan, standardPlan]), [starterPlan, standardPlan]);

  return (
    <div className="border-border-default bg-bg-default w-full overflow-hidden rounded-2xl border">
      <div className="border-border-default flex items-center gap-1 border-b p-1.5">
        {MOBILE_TABS.map(plan => (
          <button
            key={plan}
            type="button"
            onClick={() => setActiveTab(plan)}
            className={cn(
              "h-10 flex-1 rounded-xl text-sm font-medium transition-colors",
              activeTab === plan ? "bg-[#DCE8FF] text-[#1c1b29]" : "text-text-muted",
            )}
          >
            {plan}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-baseline gap-1">
          <span className="text-text-default text-base font-medium">{formatPrice(activePlan?.pricePerStudent)}</span>
          <span className="text-text-muted text-xs">per student</span>
        </div>
        <Button
          onClick={() => onSubscribe?.(activeTab)}
          className="h-11 w-full rounded-xl bg-[#FFB8E8]! px-5 text-sm font-medium whitespace-nowrap text-[#1c1b29]! hover:bg-[#ffa6e2]!"
        >
          Subscribe
        </Button>
      </div>

      <div className="border-border-default flex items-center justify-between border-t px-4 py-3">
        <p className="text-text-default text-sm font-medium">Number of users</p>
        <Badge className="text-text-default h-6 rounded-full border-0 bg-[#F3F4F8] px-3 text-xs font-medium dark:bg-white/10">Unlimited</Badge>
      </div>

      {featureRows.map(feature => {
        const included = activePlan?.features?.includes(feature) ?? false;
        return (
          <div key={feature} className="border-border-default flex items-center justify-between gap-3 border-t px-4 py-3">
            <p className="text-text-default text-sm">{feature}</p>
            <div className="shrink-0">{featureCell(included)}</div>
          </div>
        );
      })}
    </div>
  );
};

export const ComparisonTable = ({ onSubscribe, starterPlan, standardPlan }: ComparisonTableProps) => {
  const plansByName: Record<PlanName, PlanResponseDto | undefined> = {
    Starter: starterPlan,
    Standard: standardPlan,
  };
  const featureRows = useMemo(() => buildFeatureRows([starterPlan, standardPlan]), [starterPlan, standardPlan]);

  return (
    <>
      <div className="w-full md:hidden">
        <MobileComparison onSubscribe={onSubscribe} starterPlan={starterPlan} standardPlan={standardPlan} />
      </div>

      <div className="border-border-default bg-bg-default hidden w-full overflow-x-auto rounded-2xl border md:block">
        <div className="min-w-160">
          <div className="grid grid-cols-[1fr_1fr_1fr]">
            <div className="p-4" />
            {MOBILE_TABS.map(plan => (
              <div key={plan} className="border-border-default flex flex-col gap-4 border-l p-4">
                <div className="flex flex-col gap-1">
                  <p className="text-text-default text-lg font-semibold">{plan}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-text-default text-2xl font-semibold">{formatPrice(plansByName[plan]?.pricePerStudent)}</span>
                    <span className="text-text-muted text-xs">per student</span>
                  </div>
                </div>
                <Button
                  onClick={() => onSubscribe?.(plan)}
                  className="h-11 w-full rounded-xl bg-[#FFB8E8]! px-5 text-sm font-medium whitespace-nowrap text-[#1c1b29]! hover:bg-[#ffa6e2]!"
                >
                  Subscribe
                </Button>
              </div>
            ))}
          </div>

          <div className="border-border-default grid grid-cols-[1fr_1fr_1fr] border-t">
            <div className="p-4">
              <p className="text-text-default text-sm font-medium">Number of users</p>
            </div>
            {MOBILE_TABS.map(plan => (
              <div key={plan} className="border-border-default flex items-center border-l p-4">
                <Badge className="text-text-default h-6 rounded-full border-0 bg-[#F3F4F8] px-3 text-xs font-medium dark:bg-white/10">
                  Unlimited
                </Badge>
              </div>
            ))}
          </div>

          {featureRows.map(feature => (
            <div key={feature} className="border-border-default grid grid-cols-[1fr_1fr_1fr] border-t">
              <div className="p-4">
                <p className="text-text-default text-sm">{feature}</p>
              </div>
              {MOBILE_TABS.map(plan => (
                <div key={plan} className="border-border-default flex items-center border-l p-4">
                  {featureCell(plansByName[plan]?.features?.includes(feature) ?? false)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
