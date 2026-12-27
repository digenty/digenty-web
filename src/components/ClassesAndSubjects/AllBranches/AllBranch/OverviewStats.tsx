"use client";

import { AllBranchesReport } from "@/api/types";
import { Building2, CircleCheck, Clock, GraduationCap, Rocket } from "lucide-react";
import { PastelCard, PastelCards } from "@/components/PastelCard";

export const OverviewStats = ({ loadingStats, failed, stats }: { loadingStats: boolean; failed: boolean; stats: AllBranchesReport }) => {
  // The server's count can be 0 while the branches it lists still have classes that haven't submitted.
  const listedPending = (stats?.branchReports ?? []).reduce(
    (sum, branch) => sum + Math.max(0, (branch.numberOfClassArm ?? 0) - (branch.numberOfClassTeacherSubmitted ?? 0)),
    0,
  );
  const pendingSubmissions = Math.max(stats?.totalPendingArmSubmission ?? 0, listedPending);

  return (
    <PastelCards className="md:grid-cols-3 lg:grid-cols-5">
      <PastelCard
        tone="pink"
        title="Total Branches"
        icon={<Building2 />}
        value={`${stats?.totalBranchesInSchool || 0}`}
        loading={loadingStats}
        error={failed}
        footer="In your school"
      />
      <PastelCard
        tone="yellow"
        title="Total Classes"
        icon={<GraduationCap />}
        value={`${stats?.totalArmsInSchool || 0}`}
        loading={loadingStats}
        error={failed}
        footer="Across all branches"
      />
      <PastelCard
        tone="blue"
        title="Pending Submission"
        icon={<Clock />}
        value={`${pendingSubmissions}`}
        loading={loadingStats}
        error={failed}
        footer="Reports outstanding"
      />
      <PastelCard
        tone="lilac"
        title="Completed Submission"
        icon={<CircleCheck />}
        value={`${stats?.totalArmSubmitted || 0}`}
        loading={loadingStats}
        error={failed}
        footer="Reports submitted"
      />
      <PastelCard
        tone="pink"
        className="col-span-2 md:col-span-1"
        title="Published Reports"
        icon={<Rocket />}
        value={`${stats?.totalPublishedReport || 0}`}
        loading={loadingStats}
        error={failed}
        footer="Live to parents"
      />
    </PastelCards>
  );
};
