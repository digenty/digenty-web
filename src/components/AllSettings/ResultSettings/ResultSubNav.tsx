"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const RESULT_ROUTES = [
  { label: "Assessment & Grading", url: "/staff/settings/result/assessment-grading" },
  { label: "Development Skills", url: "/staff/settings/result/development-skills" },
  { label: "Mid-term Report", url: "/staff/settings/result/mid-term-report" },
];

export const RESULT_TABS = [
  { label: "Result Calculation", url: "/staff/settings/result?tab=result-calculation" },
  { label: "Submission Deadline", url: "/staff/settings/result?tab=submission-deadline" },
  { label: "Report Comment", url: "/staff/settings/result?tab=report-comment" },
];

/** Pill links to the Report cards sub-pages that live on their own routes. */
export const ResultSubNav = ({ withTabs = false }: { withTabs?: boolean }) => {
  const pathname = usePathname();

  return (
    <>
      {RESULT_ROUTES.map(route => (
        <Link
          key={route.url}
          href={route.url}
          aria-current={pathname === route.url ? "page" : undefined}
          className={cn(
            "h-10 shrink-0 rounded-xl border px-4 text-sm leading-10 font-medium whitespace-nowrap transition-colors",
            pathname === route.url
              ? "border-[#DCE8FF] bg-[#DCE8FF] text-[#1c1b29]"
              : "border-border-default bg-bg-default text-text-muted hover:text-text-default",
          )}
        >
          {route.label}
        </Link>
      ))}
      {withTabs &&
        RESULT_TABS.map(tab => (
          <Link
            key={tab.url}
            href={tab.url}
            className="border-border-default bg-bg-default text-text-muted hover:text-text-default h-10 shrink-0 rounded-xl border px-4 text-sm leading-10 font-medium whitespace-nowrap transition-colors"
          >
            {tab.label}
          </Link>
        ))}
    </>
  );
};
