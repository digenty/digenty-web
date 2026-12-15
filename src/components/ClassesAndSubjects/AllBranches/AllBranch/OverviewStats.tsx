"use client";

import { AllBranchesReport } from "@/api/types";
import { Building2, CircleCheck, Clock, GraduationCap, Rocket } from "lucide-react";
import { PastelCard, PastelCards } from "@/components/PastelCard";

export const OverviewStats = ({ loadingStats, stats }: { loadingStats: boolean; stats: AllBranchesReport }) => {
  return (
    <PastelCards className="md:grid-cols-3 lg:grid-cols-5">
      <PastelCard
        tone="pink"
        title="Total Branches"
        icon={<Building2 />}
        value={`${stats?.totalBranchesInSchool || 0}`}
        loading={loadingStats}
        footer="In your school"
      />
      <PastelCard
        tone="yellow"
        title="Total Classes"
        icon={<GraduationCap />}
        value={`${stats?.totalArmsInSchool || 0}`}
        loading={loadingStats}
        footer="Across all branches"
      />
      <PastelCard
        tone="blue"
        title="Pending Submission"
        icon={<Clock />}
        value={`${stats?.totalPendingArmSubmission || 0}`}
        loading={loadingStats}
        footer="Reports outstanding"
      />
      <PastelCard
        tone="lilac"
        title="Completed Submission"
        icon={<CircleCheck />}
        value={`${stats?.totalArmSubmitted || 0}`}
        loading={loadingStats}
        footer="Reports submitted"
      />
      <PastelCard
        tone="pink"
        className="col-span-2 md:col-span-1"
        title="Published Reports"
        icon={<Rocket />}
        value={`${stats?.totalPublishedReport || 0}`}
        loading={loadingStats}
        footer="Live to parents"
      />
    </PastelCards>
  );
};
