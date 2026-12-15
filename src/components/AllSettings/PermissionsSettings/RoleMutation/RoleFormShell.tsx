"use client";

import { PageTrail } from "@/components/PageTrail";
import { ReactNode } from "react";
import { SettingsSideNav } from "../../SettingsSideNav";

/** Page frame for adding or editing a role: trail, title, side nav and a stack of cards. */
export const RoleFormShell = ({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) => (
  <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
    <div className="flex flex-col gap-1">
      <PageTrail
        items={[
          { label: "Settings", href: "/staff/settings" },
          { label: "Staff & access", href: "/staff/settings/permissions?tab=roles-and-permissions" },
          { label: title },
        ]}
      />
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
      <p className="text-text-muted max-w-xl text-sm">{subtitle}</p>
    </div>

    <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
      <SettingsSideNav />
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </div>
  </div>
);

export const ROLE_CARD = "border-border-default bg-bg-default shadow-light flex flex-col gap-5 rounded-2xl border p-4 md:p-6";
