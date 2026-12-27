"use client";

import { PageSkeleton } from "@/components/PageSkeleton";
import { BranchArmReport, BranchWithClassLevels, ClassLevel, Term } from "@/api/types";
import { CircleCheck, Clock, GraduationCap } from "lucide-react";

import { BackButton } from "@/components/BackButton";
import { PastelCard, PastelCards } from "@/components/PastelCard";
import { useGetBranchDetails, useGetBranches } from "@/hooks/queryHooks/useBranch";
import useDebounce from "@/hooks/useDebounce";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";
import { usePersistedLoad, usePersistValue } from "@/hooks/usePersistedState";
import { AllClassesMainTableProps } from "../types";
import { AllClassesHeader } from "./AllClassesHeader";
import { AllClassesMainTable } from "./AllClassesMainTable";
import { useParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type SavedView = {
  activeBranchId: number | null;
  termSelected: Term | null;
  activeSession: string | null;
  levelSelected: ClassLevel | null;
  searchQuery: string;
};

// Wait for the saved view to be read before mounting, so the first fetch already uses the restored filters.
export const AllClassesMain = () => {
  const params = useParams<{ branchId?: string }>();
  // The per-branch route (/all-branches/[branchId]) and the plain one keep separate views.
  const storageKey = `classes-subjects:all-classes-view:${params?.branchId ?? "own"}`;
  const { loaded, value } = usePersistedLoad<SavedView>(storageKey);
  if (!loaded) return <PageSkeleton />;
  return <AllClassesMainView saved={value} storageKey={storageKey} />;
};

const AllClassesMainView = ({ saved, storageKey }: { saved?: SavedView; storageKey: string }) => {
  const user = useLoggedInUser();

  const { data: branchesData, isPending: loadingBranches, isError: branchesFailed, error: branchesError } = useGetBranches();
  const params = useParams<{ branchId?: string }>();
  const branchId = params?.branchId;

  const [activeBranchId, setActiveBranchId] = useState<number | null>(branchId ? Number(branchId) : (saved?.activeBranchId ?? null));

  useBreadcrumb(
    branchId
      ? [
          { label: "Classes and Subjects", url: "/staff/classes-and-subjects" },
          { label: "All Branches", url: "/staff/classes-and-subjects/all-branches" },
          { label: "All Classes", url: "" },
        ]
      : [
          { label: "Classes and Subjects", url: "/staff/classes-and-subjects" },
          { label: "All Classes", url: "" },
        ],
  );

  // Branch admins are limited to their admin branches; plain permission holders (not admin, not main)
  // are limited to the branches they belong to. Main users and admins without a branch list see all.
  const hasAdminBranches = (user?.adminBranchIds?.length ?? 0) > 0;
  const isPlainStaff = !user?.isMain && !user?.isAdmin && (user?.branchIds?.length ?? 0) > 0;
  const userBranchIds = useMemo(() => {
    if (hasAdminBranches) return user!.adminBranchIds as number[];
    if (isPlainStaff) return user!.branchIds as number[];
    return branchesData?.data?.map((b: BranchWithClassLevels) => b.branch.id) ?? [];
  }, [hasAdminBranches, isPlainStaff, user, branchesData]);
  const userBranches = branchesData?.data?.filter((b: BranchWithClassLevels) => userBranchIds.includes(b.branch.id)) || [];

  // Sync from the URL only when the URL's branchId itself changes (e.g. navigation) —
  // not on every render, so selecting a branch tab isn't immediately overwritten.
  useEffect(() => {
    if (branchId) {
      setActiveBranchId(Number(branchId));
    }
  }, [branchId]);

  useEffect(() => {
    // Also replaces a remembered branch this user can no longer see.
    if (!branchId && userBranchIds.length > 0 && (!activeBranchId || !userBranchIds.includes(activeBranchId))) {
      setActiveBranchId(userBranchIds[0]);
    }
  }, [branchId, activeBranchId, userBranchIds]);

  const [termSelected, setTermSelected] = useState<Term | null>(saved?.termSelected ?? null);
  const [activeSession, setActiveSession] = useState<string | null>(saved?.activeSession ?? null);
  const [levelSelected, setLevelSelected] = useState<ClassLevel | null>(saved?.levelSelected ?? null);
  const [searchQuery, setSearchQuery] = useState<string>(saved?.searchQuery ?? "");
  const view = useMemo(
    () => ({ activeBranchId, termSelected, activeSession, levelSelected, searchQuery }),
    [activeBranchId, termSelected, activeSession, levelSelected, searchQuery],
  );
  usePersistValue(storageKey, view);

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const {
    data,
    isPending: waitingForBranch,
    isError: detailsFailed,
    error: detailsError,
  } = useGetBranchDetails(activeBranchId!, termSelected?.termId, debouncedSearchQuery, levelSelected?.id); // Add leveId to this query levelSelected?.ids[0]
  // Without a branch the classes are never requested, so failing to load the branches is what the page has to report.
  const noBranch = branchesFailed && !activeBranchId;
  const isError = detailsFailed || noBranch;
  const error = noBranch ? branchesError : detailsError;
  const isFetchingBranch = waitingForBranch && !isError;
  const branchDetail = data?.data?.data;

  const tableData: AllClassesMainTableProps[] =
    branchDetail?.branchArmReportResponseDtos?.content?.map((arm: BranchArmReport) => ({
      armId: arm.armId,
      classId: arm.classId,
      classArmName: arm.classArmName,
      classTeacherName: arm.classTeacherName,
      classTeacherId: arm.classTeacherId,
      numberOfSubjects: arm.numberOfSubjects,
      numberOfSubmittedSubjects: arm.numberOfSubmittedSubjects,
      classArmReportId: arm?.classArmReportId,
      numberOfEditRequest: arm.numberOfEditRequest > 0 ? `${arm.numberOfEditRequest} Pending` : "-",
      status: arm.status,
    })) ?? [];

  // The server's count can be 0 while the classes it lists are still "Not Submitted".
  const listedPending = tableData.filter(arm => !arm.status || arm.status === "NOT_SUBMITTED").length;
  const pendingSubmissions = Math.max(branchDetail?.totalPendingSubmissions ?? 0, listedPending);

  return (
    <div className="flex flex-col">
      <div className="px-4 pt-3 md:hidden">
        <BackButton />
      </div>

      <AllClassesHeader
        termSelected={termSelected}
        setTermSelected={setTermSelected}
        activeSession={activeSession}
        setActiveSession={setActiveSession}
      />

      {userBranchIds.length > 1 && (
        <>
          <div className="mt-6 ml-4 md:hidden">
            <Select value={activeBranchId ? String(activeBranchId) : undefined} onValueChange={value => setActiveBranchId(Number(value))}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select branch" />
              </SelectTrigger>
              <SelectContent>
                {userBranches.map((branchWrapper: BranchWithClassLevels) => {
                  const branch = branchWrapper.branch;
                  return (
                    <SelectItem key={branch.id} value={String(branch.id)} className="bg-bg-card!">
                      {branch.name}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="bg-bg-state-soft mt-6 ml-4 hidden w-fit items-center gap-1.5 rounded-full p-1 md:ml-8 md:flex">
            {userBranches.map((branchWrapper: BranchWithClassLevels) => {
              const branch = branchWrapper.branch;
              const isActive = activeBranchId === branch.id;
              return (
                <div
                  key={branch.id}
                  onClick={() => setActiveBranchId(branch.id)}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-bg-state-secondary text-text-default shadow-sm"
                      : "text-text-muted hover:text-text-default hover:bg-bg-state-ghost-hover/50",
                  )}
                >
                  {branch.name}
                </div>
              );
            })}
          </div>
        </>
      )}

      <PastelCards className="mt-4 px-4 md:px-8 lg:grid-cols-3">
        <PastelCard
          tone="pink"
          title="Total Classes"
          icon={<GraduationCap />}
          value={branchDetail?.totalArms ?? 0}
          loading={isFetchingBranch}
          error={isError}
          footer="In this branch"
        />
        <PastelCard
          tone="yellow"
          title="Pending Submission"
          icon={<Clock />}
          value={pendingSubmissions}
          loading={isFetchingBranch}
          error={isError}
          footer="Reports outstanding"
        />
        <PastelCard
          tone="blue"
          className="col-span-2 lg:col-auto"
          title="Completed Submission"
          icon={<CircleCheck />}
          value={branchDetail?.totalCompletedSubmissions ?? 0}
          loading={isFetchingBranch}
          error={isError}
          footer="Reports submitted"
        />
      </PastelCards>

      <AllClassesMainTable
        data={tableData}
        isFetchingBranch={isFetchingBranch}
        isError={isError}
        error={error}
        levelSelected={levelSelected}
        setLevelSelected={setLevelSelected}
        branchId={activeBranchId!}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
    </div>
  );
};
