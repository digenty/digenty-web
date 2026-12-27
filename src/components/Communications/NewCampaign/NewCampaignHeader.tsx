"use client";

import { CalendarEventFill, Save } from "@digenty/icons";

import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useIsMobile } from "@/hooks/useIsMobile";

import { BackLink } from "@/components/BackLink";
import { Button } from "../../ui/button";

type NewCampaignHeaderProps = {
  totalCost: number;
  scheduled: boolean;
  onSaveDraft: () => void;
  onSchedule: () => void;
  onSubmit: () => void;
  submitting?: boolean;
  payDisabled?: boolean;
};

export const NewCampaignHeader = ({ totalCost, scheduled, onSaveDraft, onSchedule, onSubmit, submitting, payDisabled }: NewCampaignHeaderProps) => {
  const isMobile = useIsMobile();

  useBreadcrumb([
    { label: "Communications", url: "/staff/communications" },
    { label: "New Campaign", url: "" },
  ]);

  const formattedCost = `₦${totalCost.toLocaleString()}`;
  const ctaLabel = scheduled ? `Pay ${formattedCost} & Schedule` : `Pay ${formattedCost} & Continue`;

  return (
    <div className="px-4 py-4 md:px-8 md:pt-6">
      <div className="mb-2 md:hidden">
        <BackLink href="/staff/communications" />
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">New Campaign</h1>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={onSaveDraft}
            disabled={submitting}
            className="bg-bg-default text-text-default border-border-default flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium"
          >
            <Save fill="var(--color-icon-default-muted)" className="size-4" />
            Save as Draft
          </Button>

          {!scheduled && (
            <Button
              onClick={onSchedule}
              className="bg-bg-default text-text-default border-border-default flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium"
            >
              <CalendarEventFill fill="var(--color-icon-default-muted)" className="size-4" />
              Schedule
            </Button>
          )}

          <Button
            onClick={onSubmit}
            disabled={payDisabled}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-[#FFB8E8] px-4 text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]!"
          >
            <CalendarEventFill fill="#1c1b29" className="size-4" />
            {isMobile ? ctaLabel.replace(" & Continue", "").replace(" & Schedule", "") : ctaLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};
