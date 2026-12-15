"use client";

import { useBreadcrumb } from "@/hooks/useBreadcrumb";

import { BackLink } from "@/components/BackLink";
import { Button } from "../../ui/button";

type EditCampaignHeaderProps = {
  campaignId: string;
  onCancel: () => void;
  onSave: () => void;
  saving?: boolean;
};

export const EditCampaignHeader = ({ campaignId, onCancel, onSave, saving }: EditCampaignHeaderProps) => {
  useBreadcrumb([
    { label: "Communications", url: "/staff/communications" },
    { label: "Edit Campaign", url: "" },
  ]);

  return (
    <div className="px-4 py-4 md:px-8 md:pt-6">
      <div className="mb-2 md:hidden">
        <BackLink href={`/staff/communications/${campaignId}`} />
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">Edit Campaign</h1>

        <div className="flex items-center gap-2">
          <Button
            onClick={onCancel}
            className="bg-bg-default text-text-default border-border-default h-10 rounded-xl border px-4 text-sm font-medium"
          >
            Cancel
          </Button>
          <Button
            onClick={onSave}
            disabled={saving}
            className="h-10 rounded-xl bg-[#FFB8E8] px-4 text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]!"
          >
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
};
