"use client";

import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { Skeleton } from "../ui/skeleton";

// Keyed by the part of the address after /staff.
const TITLES: Record<string, string> = {
  "": "Dashboard",
  "student-and-parent-record": "Student & Parent Record",
  "classes-and-subjects": "Classes & Subjects",
  attendance: "Attendance",
  "daily-diary": "Daily Diary",
  "admission-management": "Admission Management",
  invoices: "Invoices",
  fees: "Fees",
  expense: "Expenses",
  stock: "Stock",
  "fee-collection": "Fee Collection",
  communications: "Communications",
  announcements: "Announcements",
  domain: "Domain",
  "website-customization": "Website Customization",
  profile: "Profile",
  settings: "Settings",
};

/** What a page shows until it knows who is signed in or has its saved filters back: its title and the outline of its content. */
export const PageSkeleton = ({ embedded }: { /** Inside a page that already shows its own title and padding. */ embedded?: boolean }) => {
  const title = TITLES[usePathname()?.split("/")[2] ?? ""];

  return (
    <div role="status" aria-label="Loading" className={cn("w-full space-y-6", !embedded && "px-4 py-6 md:px-8")}>
      {!embedded &&
        (title ? (
          <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        ) : (
          <Skeleton className="bg-bg-input-soft h-9 w-56" />
        ))}
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="bg-bg-input-soft h-32 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="bg-bg-input-soft h-96 w-full rounded-2xl" />
    </div>
  );
};
