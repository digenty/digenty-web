"use client";

import { Mail, Megaphone, Message3, PhoneFill } from "@digenty/icons";

import { PastelCard } from "../PastelCard";
import { Skeleton } from "../ui/skeleton";
import { useGetCampaignOverview } from "@/hooks/queryHooks/useCampaign";
import { Badge } from "../ui/badge";

export const OverviewCards = () => {
  const { data, isLoading, isError, refetch } = useGetCampaignOverview();

  return (
    <div className="grid w-full grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
      <PastelCard
        tone="blue"
        title="Campaigns Sent"
        icon={<Megaphone fill="var(--color-icon-default)" />}
        value={isLoading ? <Skeleton className="bg-bg-input-soft">0</Skeleton> : (data?.totalCampaignsSent ?? 0)}
      />

      <PastelCard
        tone="yellow"
        title="SMS Campaigns"
        icon={<Message3 fill="var(--color-icon-default)" />}
        value={isLoading ? <Skeleton className="bg-bg-input-soft">0</Skeleton> : (data?.smsCampaigns ?? 0)}
      />

      {/* <OverviewCard
        title="Email Campaigns"
        Icon={() => (
          <div className="bg-bg-basic-violet-subtle border-bg-basic-violet-accent flex h-5 w-5 items-center justify-center rounded-xs border p-1">
            <Mail fill="var(--color-icon-default)" />
          </div>
        )}
        value={isLoading ? <Skeleton className="bg-bg-input-soft">0</Skeleton> : (data?.emailCampaigns ?? 0)}
      /> */}

      <div className="border-border-default bg-bg-default col-span-2 flex flex-col justify-between gap-3 rounded-2xl border border-dashed border-[#9be3b5] p-4 md:p-5 lg:col-span-1">
        <div className="flex items-start justify-between gap-2">
          <span className="text-sm font-medium">WhatsApp Campaigns</span>
          <PhoneFill fill="#0f5c2e" className="size-4" />
        </div>
        <Badge className="w-fit rounded-full border-transparent bg-[#E3F8EA] px-2.5 text-xs font-medium text-[#0f5c2e]">Coming soon</Badge>
        <p className="text-text-muted text-xs">Reach parents on WhatsApp from here.</p>
      </div>
    </div>
  );
};
