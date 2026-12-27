"use client";
import { PageSkeleton } from "@/components/PageSkeleton";
import { Branch, Term } from "@/api/types";
import { CircleAlert, Users, Wallet } from "lucide-react";
import { useGetDashboard } from "@/hooks/queryHooks/useDashboard";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { getFirstAccessibleStaffRoute } from "@/lib/permissions/navigation";
import { canViewDashboard } from "@/lib/permissions/dashboard";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alerts } from "../Alert";

import { Chart } from "./Chart";
import { PastelCard } from "../PastelCard";
import { FeesBreakdown } from "./FeesBreakdown";
import { RecentStudents } from "./RecentStudents";
import DashboardHeader from "./DashboardHeader";
import { QuickActions } from "./QuickActions";

export default function Dashboard() {
  const router = useRouter();
  const { isUserLoading, ...user } = useLoggedInUser();
  const hasAccess = canViewDashboard(user.permissions);

  // The dashboard is the "/" landing route, so it can't point a locked-out user back to "/staff/"
  // like other modules do — send them to the first module they actually have access to instead.
  useEffect(() => {
    if (!isUserLoading && user.permissions && !hasAccess) {
      router.replace(getFirstAccessibleStaffRoute(user.permissions));
    }
  }, [isUserLoading, user.permissions, hasAccess, router]);

  const [branchSelected, setBranchSelected] = useState<Branch | null>(null);
  const [termSelected, setTermSelected] = useState<Term | null>(null);

  const { data, isLoading, isError } = useGetDashboard(termSelected?.termId ?? null, branchSelected?.id ?? null);
  const dashboardInfo = data?.data;

  if (isUserLoading || !user.permissions || !hasAccess) {
    return <PageSkeleton />;
  }

  const money = (v?: number) => `₦${v?.toLocaleString() || 0}`;

  return (
    <div className="mx-auto w-full max-w-350 space-y-6 px-4 py-6 md:px-8">
      <DashboardHeader
        userName={user.name}
        branchSelected={branchSelected}
        setBranchSelected={setBranchSelected}
        termSelected={termSelected}
        setTermSelected={setTermSelected}
      />

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0 space-y-4 max-lg:contents">
          <div className="order-1 grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-4">
            <PastelCard
              title="Fees collected"
              icon={<Wallet />}
              value={money(dashboardInfo?.totalFeesCollected)}
              footer="This term"
              loading={isLoading}
              error={isError}
              tone="pink"
            />
            <PastelCard
              title="Outstanding fees"
              icon={<CircleAlert />}
              value={money(dashboardInfo?.outstandingFees)}
              footer="This term"
              loading={isLoading}
              error={isError}
              tone="yellow"
            />
            <PastelCard
              title="Students"
              icon={<Users />}
              value={dashboardInfo?.totalStudents?.toLocaleString() || 0}
              footer="Enrolled"
              loading={isLoading}
              error={isError}
              tone="blue"
            />
          </div>

          <div className="border-border-default bg-bg-default shadow-light order-3 min-w-0 rounded-2xl border text-sm lg:order-none">
            <Chart branchSelected={branchSelected} mainTerm={termSelected} />
          </div>

          <div className="order-4 hidden md:block lg:order-none">
            <RecentStudents branchId={branchSelected?.id ?? null} />
          </div>
        </div>

        <aside className="min-w-0 space-y-4 max-lg:contents">
          <div className="order-2 lg:order-none">
            <QuickActions />
          </div>

          <div className="border-border-default bg-bg-default shadow-light order-5 flex max-h-120 min-w-0 flex-col overflow-hidden rounded-2xl border text-sm lg:order-none">
            <Alerts termId={termSelected?.termId ?? null} branchId={branchSelected?.id ?? null} />
          </div>

          <div className="order-6 lg:order-none">
            <FeesBreakdown
              loading={isLoading}
              error={isError}
              collected={dashboardInfo?.totalFeesCollected ?? 0}
              outstanding={dashboardInfo?.outstandingFees ?? 0}
              expenses={dashboardInfo?.totalExpenses ?? 0}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
