"use client";

import { PageTrail } from "@/components/PageTrail";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SettingsSideNav } from "../SettingsSideNav";
import { RolesAndPermissions } from "./RolesAndPermissions";
import { Staffs } from "./Staffs";

const tabs = [
  { label: "Staff", value: "staff" },
  { label: "What each role can do", value: "roles-and-permissions" },
];

export const PermissonsSettings = () => {
  const params = useSearchParams();
  const activeTab = params.get("tab") === "roles-and-permissions" ? "roles-and-permissions" : "staff";

  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Staff & access", url: "/staff/settings/permissions" },
    { label: tabs.find(tab => tab.value === activeTab)?.label || "Staff", url: "" },
  ]);

  return (
    <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
      <div className="flex flex-col gap-1">
        <PageTrail items={[{ label: "Settings", href: "/staff/settings" }, { label: "Staff & access" }]} />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Staff &amp; access</h1>
        <p className="text-text-muted max-w-xl text-sm">Invite staff and decide, in plain terms, what each role can see and change.</p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
        <SettingsSideNav />
        <div className="flex min-w-0 flex-col gap-4">
          <div role="tablist" className="hide-scrollbar flex w-full items-center gap-2 overflow-x-auto">
            {tabs.map(tab => {
              const isActive = activeTab === tab.value;
              return (
                <Link
                  key={tab.value}
                  href={`/staff/settings/permissions?tab=${tab.value}`}
                  role="tab"
                  aria-selected={isActive}
                  className={cn(
                    "h-10 shrink-0 rounded-xl border px-4 text-sm leading-10 font-medium whitespace-nowrap transition-colors",
                    isActive
                      ? "border-[#DCE8FF] bg-[#DCE8FF] text-[#1c1b29]"
                      : "border-border-default bg-bg-default text-text-muted hover:text-text-default",
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>

          {activeTab === "staff" && <Staffs />}
          {activeTab === "roles-and-permissions" && <RolesAndPermissions />}
        </div>
      </div>
    </div>
  );
};
