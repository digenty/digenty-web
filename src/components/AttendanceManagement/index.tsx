"use client";

import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { PageSkeleton } from "@/components/PageSkeleton";
import { AttendanceLevel, Branch, Term } from "@/api/types";
import { ChartColumn, ClipboardCheck, GraduationCap, Users } from "lucide-react";
import { useGetAllAttendance } from "@/hooks/queryHooks/useAttendance";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useMemo, useState } from "react";
import { usePersistedLoad, usePersistValue } from "@/hooks/usePersistedState";
import { ErrorComponent } from "../Error/ErrorComponent";

import { PastelCard, PastelCards } from "../PastelCard";
import { SearchInput } from "../SearchInput";
import { Skeleton } from "../ui/skeleton";
import { AttendanceCards } from "./AttendanceCards";
import { AttendanceHeader } from "./AttendanceHeader";
import useDebounce from "@/hooks/useDebounce";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { AttendanceMgtWrapper } from "./AttendanceMgtWrapper";
import { canViewAttendance } from "@/lib/permissions/attendance";

type SavedView = { branchSelected: Branch | null; termSelected: Term | null; activeSession: string | null; searchQuery: string };

const STORAGE_KEY = "attendance:overview-view";

// Wait for the saved view to be read before mounting, so the first fetch already uses the restored filters.
export const AttendanceManagement = () => {
  const { loaded, value } = usePersistedLoad<SavedView>(STORAGE_KEY);
  if (!loaded) return <PageSkeleton />;
  return <AttendanceManagementView saved={value} />;
};

const AttendanceManagementView = ({ saved }: { saved?: SavedView }) => {
  useBreadcrumb([{ label: "Attendance Management", url: "/staff/attendance" }]);

  const [branchSelected, setBranchSelected] = useState<Branch | null>(saved?.branchSelected ?? null);
  const [termSelected, setTermSelected] = useState<Term | null>(saved?.termSelected ?? null);
  const [activeSession, setActiveSession] = useState<string | null>(saved?.activeSession ?? null);
  const [searchQuery, setSearchQuery] = useState<string>(saved?.searchQuery ?? "");
  const view = useMemo(
    () => ({ branchSelected, termSelected, activeSession, searchQuery }),
    [branchSelected, termSelected, activeSession, searchQuery],
  );
  usePersistValue(STORAGE_KEY, view);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const user = useLoggedInUser();

  // Non-admins with the view permission see every class, but only in the branch they belong to.
  const isBranchScoped = !user.isAdmin && !user.isMain && !(user.adminBranchIds?.length ?? 0) && canViewAttendance(user.permissions);
  const scopedBranchId = isBranchScoped ? user.branchIds?.[0] : undefined;

  const { isError: termsFailed } = useGetTerms(user.schoolId);

  const {
    data,
    isPending: waiting,
    isError: attendanceFailed,
    isLoading,
  } = useGetAllAttendance(branchSelected?.id ?? scopedBranchId, termSelected?.termId, debouncedSearchQuery);

  // Attendance is only requested for a term, so without the terms it would wait forever.
  const isError = attendanceFailed || (termsFailed && !termSelected);
  const isPending = waiting && !isError;

  const levels: AttendanceLevel[] = data?.data.levels ?? [];
  const hasNoClasses = levels.every(level => level.classArms.length === 0);

  const attendanceStats = {
    totalClasses: data?.data.totalClasses ?? 0,
    attendanceTken: data?.data.numberOfClassAttendanceTaken ?? 0,
    totalStudents: data?.data.totalStudents ?? 0,
    overallAttendance: data?.data.overallAttendancePercentage ?? 0,
  };

  return (
    <AttendanceMgtWrapper isLoading={isLoading}>
      <div className="flex flex-col">
        <AttendanceHeader
          setBranchSelected={setBranchSelected}
          branchSelected={branchSelected}
          termSelected={termSelected}
          setTermSelected={setTermSelected}
          activeSession={activeSession}
          setActiveSession={setActiveSession}
          isAdmin={user.isAdmin || user.isMain}
        />

        <div className="space-y-6 px-4 pt-4 pb-8 md:space-y-7.5 md:px-8 md:pt-6 md:pb-12">
          {(user.isAdmin || user.isMain) && (
            <PastelCards>
              <PastelCard
                tone="pink"
                title="Total Classes"
                icon={<GraduationCap />}
                value={`${attendanceStats.totalClasses}`}
                loading={isPending}
                error={isError}
                footer={isPending ? undefined : `Across ${levels.length} school level${levels.length === 1 ? "" : "s"}`}
              />
              <PastelCard
                tone="yellow"
                title="Attendance Taken"
                icon={<ClipboardCheck />}
                value={`${attendanceStats.attendanceTken}`}
                loading={isPending}
                error={isError}
                footer={isPending ? undefined : `of ${attendanceStats.totalClasses} classes`}
              />
              <PastelCard
                tone="blue"
                title="Total Students"
                icon={<Users />}
                value={`${attendanceStats.totalStudents}`}
                loading={isPending}
                error={isError}
                footer="Enrolled"
              />
              <PastelCard
                tone="lilac"
                title="Overall Attendance"
                icon={<ChartColumn />}
                value={`${attendanceStats.overallAttendance.toFixed(0)}%`}
                loading={isPending}
                error={isError}
                footer="This term"
              />
            </PastelCards>
          )}

          <SearchInput
            className="bg-bg-default! border-border-default w-full rounded-xl border md:w-96"
            value={searchQuery}
            onChange={evt => {
              setSearchQuery(evt.target.value);
            }}
          />

          {isError && (
            <div className="flex h-80 items-center justify-center">
              <ErrorComponent
                title="Couldn't load attendance data"
                description="This is our problem, we are looking into it so as to serve you better"
                buttonText="Retry"
                retryFailed
              />
            </div>
          )}

          {isPending && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="bg-bg-input-soft h-60 w-full rounded-2xl" />
              ))}
            </div>
          )}

          {!isPending && !isError && hasNoClasses && (
            <div className="flex h-80 items-center justify-center">
              <ErrorComponent title="No Attendance data found" description="No attendance has been taken yet." buttonText="Create Attendance" />
            </div>
          )}

          {!isPending && !isError && !hasNoClasses && <AttendanceCards levels={levels} />}
        </div>
      </div>
    </AttendanceMgtWrapper>
  );
};
