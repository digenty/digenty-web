"use client";

import { PageTrail } from "@/components/PageTrail";
import { ReactNode } from "react";
import { SettingsSideNav } from "../SettingsSideNav";
import { SubscriptionBackLink } from "./SubscriptionBackLink";

/** Page frame for the Plan & billing sub-pages: trail, title, side nav and a back link. */
export const SubscriptionPage = ({
  title,
  subtitle,
  backHref,
  children,
}: {
  title: string;
  subtitle: string;
  backHref: string;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
    <div className="flex flex-col gap-1">
      <PageTrail
        items={[{ label: "Settings", href: "/staff/settings" }, { label: "Plan & billing", href: "/staff/settings/subscription" }, { label: title }]}
      />
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
      <p className="text-text-muted max-w-xl text-sm">{subtitle}</p>
    </div>

    <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
      <SettingsSideNav />
      <div className="flex min-w-0 flex-col gap-4">
        <SubscriptionBackLink href={backHref} />
        {children}
      </div>
    </div>
  </div>
);
