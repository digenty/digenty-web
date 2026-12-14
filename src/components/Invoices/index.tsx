"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { AllInvoices } from "./AllInvoices";
import { PendingPayments } from "./PendingPayments";

const tabs = ["All Invoices", "Pending Payments"];

export const Invoices = () => {
  const router = useRouter();
  const params = useSearchParams();
  const activeTab = params.get("tab") ?? "All Invoices";

  return (
    <div className="space-y-4 px-4 pt-4 pb-8 md:px-8 md:pt-6 md:pb-12">
      <div className="bg-bg-default border-border-default flex w-fit items-center gap-1 rounded-full border p-1.5">
        {tabs.map(tab => {
          const isActive = activeTab === tab;
          return (
            <div
              role="button"
              onClick={() => router.push(`/staff/invoices?tab=${tab}`)}
              key={tab}
              className={cn("cursor-pointer rounded-full px-4 py-2 text-center transition-all duration-150", isActive && "bg-[#DCE8FF]")}
            >
              <span className={cn("text-sm font-medium", isActive ? "text-[#1c1b29]" : "text-text-muted")}>{tab}</span>
            </div>
          );
        })}
      </div>

      {activeTab === "All Invoices" && <AllInvoices />}
      {activeTab === "Pending Payments" && <PendingPayments />}
    </div>
  );
};
