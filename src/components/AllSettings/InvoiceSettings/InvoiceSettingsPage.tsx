"use client";

import { PageTrail } from "@/components/PageTrail";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AdmissionNumberSetupDone } from "../AcademicSettings/AcademicSetupView/AdmissionNumber";
import { SettingsSideNav } from "../SettingsSideNav";
import { InvoiceSetting } from ".";

const TABS = [
  { value: "admission", label: "Admission numbers" },
  { value: "invoice", label: "Invoice numbers" },
];

/** ID & invoice numbers: admission numbers and invoice numbering on separate tabs. */
export const InvoiceSettingsPage = () => {
  const params = useSearchParams();
  const activeTab = params.get("tab") === "invoice" ? "invoice" : "admission";

  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "ID & invoice numbers", url: "/staff/settings/invoice" },
  ]);

  return (
    <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
      <div className="flex flex-col gap-1">
        <PageTrail items={[{ label: "Settings", href: "/staff/settings" }, { label: "ID & invoice numbers" }]} />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">ID &amp; invoice numbers</h1>
        <p className="text-text-muted max-w-xl text-sm">
          How admission numbers and invoice numbers are made, and when parents get payment reminders.
        </p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
        <SettingsSideNav />
        <div className="flex min-w-0 flex-col gap-4">
          <div role="tablist" className="hide-scrollbar flex w-full items-center gap-2 overflow-x-auto">
            {TABS.map(tab => {
              const isActive = activeTab === tab.value;
              return (
                <Link
                  key={tab.value}
                  href={`/staff/settings/invoice?tab=${tab.value}`}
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
          {activeTab === "admission" ? <AdmissionNumberSetupDone /> : <InvoiceSetting />}
        </div>
      </div>
    </div>
  );
};
