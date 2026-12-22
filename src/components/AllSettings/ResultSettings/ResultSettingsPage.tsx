"use client";

import { PageTrail } from "@/components/PageTrail";
import { SettingsSideNav } from "../SettingsSideNav";
import { SettingsResult } from ".";

/** Report cards settings: the original Result editors (calculation, deadlines, comments) inside the new settings shell. */
export const ResultSettingsPage = () => (
  <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
    <div className="flex flex-col gap-1">
      <PageTrail items={[{ label: "Settings", href: "/staff/settings" }, { label: "Report cards" }]} />
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Report cards</h1>
      <p className="text-text-muted max-w-xl text-sm">Everything that decides what a report card says — set it once per level.</p>
    </div>

    <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
      <SettingsSideNav />
      <div className="border-border-default bg-bg-default shadow-light min-w-0 rounded-2xl border">
        <SettingsResult />
      </div>
    </div>
  </div>
);
