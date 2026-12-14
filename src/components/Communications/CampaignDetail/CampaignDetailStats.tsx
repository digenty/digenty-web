import { ReactNode } from "react";

import { CampaignDetailDto } from "@/api/campaign";

import { Avatar } from "../../Avatar";
import { formatCampaignDate, formatCampaignDateTime } from "../types";

type StatCell = {
  label: string;
  value: ReactNode;
};

const PersonCell = ({ name }: { name: string }) => (
  <div className="flex items-center gap-2">
    <Avatar className="size-5" url="" />
    <span className="text-text-default text-sm font-medium">{name || "—"}</span>
  </div>
);

const textValue = (value: ReactNode) => <span className="text-text-default text-sm font-medium">{value}</span>;

export const CampaignDetailStats = ({ campaign }: { campaign: CampaignDetailDto }) => {
  const cells: StatCell[] = [
    { label: "Intended Recipients", value: textValue(campaign.intendedRecipientCount) },
    { label: "Delivered", value: textValue(campaign.deliveredCount) },
    { label: "Failed", value: textValue(campaign.failedCount) },
    { label: "Created Date", value: textValue(formatCampaignDate(campaign.createdAt)) },
    { label: "Delivery Date", value: textValue(formatCampaignDate(campaign.sentAt ?? campaign.scheduledAt)) },
    { label: "Created By", value: <PersonCell name={campaign.createdByName} /> },
    { label: "Last Updated By", value: <PersonCell name={campaign.lastUpdatedByName} /> },
    { label: "Term & Session", value: textValue(campaign.termAndSession || "—") },
    { label: "Last Updated", value: textValue(formatCampaignDateTime(campaign.updatedAt)) },
  ];

  return (
    <div className="border-border-default bg-bg-default shadow-light grid grid-cols-2 gap-x-4 gap-y-5 rounded-2xl border p-5 md:grid-cols-5 md:p-6">
      {cells.map((cell, index) => (
        <div key={`${cell.label}-${index}`} className="flex flex-col gap-1.5">
          <span className="text-text-muted text-xs font-medium">{cell.label}</span>
          {cell.value}
        </div>
      ))}
    </div>
  );
};
