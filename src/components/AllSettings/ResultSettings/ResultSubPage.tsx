"use client";

import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import Link from "next/link";
import { ReactNode } from "react";
import { SettingsSideNav } from "../SettingsSideNav";
import { ResultSubNav } from "./ResultSubNav";

/** Shell for a Report cards sub-page on its own route: back link, side nav, pill links and a white card. */
export const ResultSubPage = ({ label, url, children }: { label: string; url: string; children: ReactNode }) => {
  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Report cards", url: "/staff/settings/result" },
    { label: label, url },
  ]);

  return (
    <div className="flex flex-col gap-4 px-4 py-5 md:px-8 md:py-8">
      <Link href="/staff/settings/result" className="text-text-muted hover:text-text-default w-fit text-sm font-medium">
        ← Report cards
      </Link>
      <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
        <SettingsSideNav />
        <div className="flex min-w-0 flex-col gap-4">
          <div className="hide-scrollbar flex w-full items-center gap-2 overflow-x-auto">
            <ResultSubNav withTabs />
          </div>
          <div className="border-border-default bg-bg-default shadow-light min-w-0 rounded-2xl border p-4 md:p-6">{children}</div>
        </div>
      </div>
    </div>
  );
};
