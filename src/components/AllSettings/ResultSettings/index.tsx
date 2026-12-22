"use client";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { PrincipalComment } from "./PrincipalsComment";
import { ResultSubNav } from "./ResultSubNav";
import { Submission } from "./Submission";
import { ResultCalculations } from "./ResultCalculations";

const tabs = [
  { label: "Result Calculation", value: "result-calculation" },
  { label: "Submission Deadline", value: "submission-deadline" },
  { label: "Report Comment", value: "report-comment" },
];

export const SettingsResult = () => {
  const router = useRouter();
  const params = useSearchParams();
  const activeTab = params.get("tab") ?? "result-calculation";

  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Result Settings", url: "/staff/settings/result" },
  ]);
  return (
    <div className="p-4 md:p-6">
      <div
        role="tablist"
        className="hide-scrollbar mb-2 flex w-full items-center gap-2 overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]"
      >
        <ResultSubNav />
        {tabs.map(tab => {
          const isActive = activeTab === tab.value;
          return (
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => router.push(`/staff/settings/result?tab=${tab.value}`)}
              key={tab.value}
              className={cn(
                "h-10 shrink-0 cursor-pointer rounded-xl border px-4 text-sm font-medium whitespace-nowrap transition-colors",
                isActive
                  ? "border-[#DCE8FF] bg-[#DCE8FF] text-[#1c1b29]"
                  : "border-border-default bg-bg-default text-text-muted hover:text-text-default",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {activeTab === "result-calculation" && <ResultCalculations />}
      {activeTab === "submission-deadline" && <Submission />}
      {activeTab === "report-comment" && <PrincipalComment />}
    </div>
  );
};
