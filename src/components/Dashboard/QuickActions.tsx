import { useRouter } from "next/navigation";

import { useGetCurrentSubscription } from "@/hooks/queryHooks/useSubscription";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { Skeleton } from "../ui/skeleton";

type Action = { label: string; href: string };

const ACTIONS: Action[] = [
  { label: "Add Student", href: "/staff/student-and-parent-record/add-student" },
  { label: "Add Parent", href: "/staff/student-and-parent-record/add-parent" },
  { label: "Add Roles", href: "/staff/settings/permissions/add-role" },
  { label: "Add Staff", href: "/staff/settings/permissions/add-staff" },
  { label: "View Attendance", href: "/staff/attendance" },
];

export const QuickActions = () => {
  const router = useRouter();
  const { data: subscription, isLoading } = useGetCurrentSubscription();
  // Without an active subscription these actions are unavailable, so show placeholders instead.
  const showSkeleton = isLoading || subscription?.data?.status !== "ACTIVE";

  return (
    <section className="border-border-default bg-bg-default shadow-light rounded-2xl border p-3">
      <div className="grid grid-cols-2 gap-3">
        {showSkeleton
          ? ACTIONS.map((a, i) => <Skeleton key={a.href} className={cn("bg-bg-input-soft h-12 rounded-xl", i === 0 && "col-span-2")} />)
          : ACTIONS.map((action, i) => (
              <button
                key={action.href}
                type="button"
                onClick={() => router.push(action.href)}
                className={cn(
                  "flex h-12 cursor-pointer items-center justify-between gap-2 rounded-xl border px-4 text-sm font-medium transition-colors",
                  i === 0
                    ? "border-[#FFB8E8] bg-[#FFB8E8] text-[#1c1b29] hover:bg-[#ffa6e2]"
                    : "border-border-default bg-bg-default text-text-default hover:bg-bg-input-soft",
                  // Last item spans the row when the count is odd, like the mockup's "Send Invite" button.
                  i === ACTIONS.length - 1 && ACTIONS.length % 2 === 1 && "col-span-2 justify-center",
                )}
              >
                <span className="truncate">{action.label}</span>
                {!(i === ACTIONS.length - 1 && ACTIONS.length % 2 === 1) && <Plus className="size-4 shrink-0" />}
              </button>
            ))}
      </div>
    </section>
  );
};
