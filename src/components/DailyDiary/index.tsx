"use client";

import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { BarChartIcon, GraduationCapFill, SearchIcon, SendPlaneFill, TimeFill } from "@digenty/icons";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ClassDiarySummary, WeeklyClassDiarySummary } from "@/api/diary";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetDiaryClasses, useGetDiaryOverview, useGetWeeklyDiaryClasses } from "@/hooks/queryHooks/useDiary";
import useDebounce from "@/hooks/useDebounce";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { canManageDailyDiary, canManageDiarySettings } from "@/lib/permissions/daily-diary";

import { ClassCard, WeeklyClassCard } from "./ClassCard";
import { DiaryFilters } from "./DiaryFilters";
import { PastelCards } from "@/components/PastelCard";
import { StatCard, startOfWeek, toISODate } from "./shared";

const TABS = ["Daily reports", "Weekly reports"] as const;
type Tab = (typeof TABS)[number];

// What the summary cards are called when their figures can't be loaded.
const DIARY_CARDS = [
  { label: "Classes", swatch: "blue" },
  { label: "Reports published today", swatch: "green" },
  { label: "Awaiting parent sign-off", swatch: "amber" },
  { label: "Parent response rate · 7d", swatch: "pink" },
] as const;

const GridSkeleton = () => (
  <div className="grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
    {Array.from({ length: 6 }).map((_, index) => (
      <Skeleton key={index} className="bg-bg-input-soft h-56 w-full rounded-2xl" />
    ))}
  </div>
);

export const DailyDiary = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>(TABS[0]);
  const [branchId, setBranchId] = useState<number | undefined>();
  const [termId, setTermId] = useState<number | undefined>();
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search, 400);
  const today = toISODate(new Date());
  const weekStart = toISODate(startOfWeek(new Date()));

  useBreadcrumb([{ label: "Daily Diary", url: "/staff/daily-diary" }]);

  const isDaily = activeTab === "Daily reports";
  const filtersReady = !!branchId && !!termId;

  const {
    data: overview,
    isPending: loadingOverview,
    isError: overviewFailed,
  } = useGetDiaryOverview({ branchId, termId, date: today }, filtersReady);

  const dailyQuery = useGetDiaryClasses({ branchId, termId, date: today, search: debouncedSearch }, filtersReady && isDaily);
  const weeklyQuery = useGetWeeklyDiaryClasses({ branchId, termId, weekStart, search: debouncedSearch }, filtersReady && !isDaily);

  // The reports are only requested once a branch and term are known, so failing to load those has to be reported here.
  const { schoolId, branchIds } = useLoggedInUser();
  const { isError: branchesFailed } = useGetBranches();
  const { isError: termsFailed } = useGetTerms(schoolId);
  const filtersFailed = (!termId && termsFailed) || (!branchId && branchesFailed && !branchIds?.length);

  const activeQuery = isDaily ? dailyQuery : weeklyQuery;
  const classes = (activeQuery.data?.content ?? []) as (ClassDiarySummary & Partial<WeeklyClassDiarySummary>)[];

  return (
    <div className="flex flex-col gap-6 px-4 pt-4 pb-10 md:px-8 md:pt-6 md:pb-12">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-text-muted text-xs">Academics / Daily Diary</p>
          <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">Daily Diary</h1>
        </div>
        <DiaryFilters branchId={branchId} onBranchChange={setBranchId} termId={termId} onTermChange={setTermId} />
      </div>

      <PastelCards>
        {filtersFailed || overviewFailed ? (
          DIARY_CARDS.map(card => <StatCard key={card.label} label={card.label} swatch={card.swatch} value="" error />)
        ) : loadingOverview || !overview ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="bg-bg-input-soft h-36 w-full rounded-2xl" />)
        ) : (
          <>
            <StatCard
              label="Classes"
              value={String(overview.classCount)}
              swatch="blue"
              Icon={() => <GraduationCapFill fill="var(--color-icon-default)" />}
            />
            <StatCard
              label="Reports published today"
              value={`${overview.publishedToday} / ${overview.classCount}`}
              swatch="green"
              progress={{ value: overview.publishedToday, total: overview.classCount }}
              Icon={() => <SendPlaneFill fill="var(--color-icon-default)" />}
            />
            <StatCard
              label="Awaiting parent sign-off"
              value={String(overview.awaitingSignature)}
              swatch="amber"
              Icon={() => <TimeFill fill="var(--color-icon-default)" />}
            />
            <StatCard
              label="Parent response rate · 7d"
              value={`${overview.parentResponseRate}%`}
              swatch="pink"
              Icon={() => <BarChartIcon fill="var(--color-icon-default)" />}
            />
          </>
        )}
      </PastelCards>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="bg-bg-default border-border-default flex w-fit shrink-0 items-center gap-1 rounded-full border p-1.5">
          {TABS.map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`h-9 cursor-pointer rounded-full px-4 text-sm font-medium transition-colors ${
                activeTab === tab ? "bg-[#DCE8FF] text-[#1c1b29]" : "text-text-muted hover:text-text-default"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="bg-bg-default! border-border-default relative w-full rounded-xl border lg:max-w-80">
          <SearchIcon fill="var(--color-icon-default-muted)" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search class or teacher"
            aria-label="Search class or teacher"
            className="h-10 rounded-xl border-none bg-transparent pl-9 text-sm"
          />
        </div>

        <div className="flex-1" />

        <div className="flex flex-wrap items-center gap-2">
          <PermissionCheck permissionUtility={canManageDiarySettings}>
            <Button
              onClick={() => router.push("/staff/daily-diary/settings")}
              className="border-border-default text-text-default bg-bg-state-secondary! hover:bg-bg-state-secondary! h-10 rounded-xl border px-4 py-1"
            >
              Report settings
            </Button>
          </PermissionCheck>
          <PermissionCheck permissionUtility={canManageDailyDiary}>
            <Button
              onClick={() => router.push("/staff/daily-diary/new")}
              className="h-10 rounded-xl bg-[#FFB8E8] px-4 text-[#1c1b29] hover:bg-[#ffa6e2]!"
            >
              New daily report +
            </Button>
          </PermissionCheck>
        </div>
      </div>

      {filtersFailed ? (
        <ErrorComponent
          title="We could not load Daily Diary"
          description="Something went wrong while loading your branches and terms. Check your connection and try again."
          buttonText="Retry"
          retryFailed
        />
      ) : !filtersReady || activeQuery.isPending ? (
        <GridSkeleton />
      ) : activeQuery.isError ? (
        <ErrorComponent
          title="We could not load your classes"
          description="Something went wrong while fetching the diary. Check your connection and try again."
          buttonText="Retry"
          retryFailed
        />
      ) : classes.length === 0 ? (
        <ErrorComponent
          title={debouncedSearch ? "No classes match your search" : "No classes to show yet"}
          description={
            debouncedSearch
              ? "Try a different class name or teacher."
              : "Daily Diary covers early years and primary classes. Once those classes exist for this branch and term, they will appear here."
          }
          {...(debouncedSearch ? { buttonText: "Clear search", onClick: () => setSearch("") } : {})}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {classes.map(item =>
            isDaily ? <ClassCard key={item.armId} item={item} /> : <WeeklyClassCard key={item.armId} item={item as WeeklyClassDiarySummary} />,
          )}
        </div>
      )}
    </div>
  );
};
