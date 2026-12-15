"use client";

import { ArrowRightCircleFill, ViewTimelineT } from "@digenty/icons";
import { AcademicSession } from "@/api/types";

import { Button } from "@/components/ui/button";
import { useGetActiveSession } from "@/hooks/queryHooks/useAcademic";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useScrollEdges } from "@/hooks/useScrollEdges";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AcademicDoneClassAndArms } from "./ClassesAndArms";
import { SchoolSectionAndTerm } from "./SchoolSectionTerm";
import { Skeleton } from "@/components/ui/skeleton";
import { PageTrail } from "@/components/PageTrail";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageSettings } from "@/lib/permissions/settings";
import { SettingsSideNav } from "../../SettingsSideNav";
const tabs = ["Branches & Levels", "Classes & Arms"] as const;
type Tab = (typeof tabs)[number];

export const AcademicSetupView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const view = searchParams.get("view");
  const isStructure = view === "more";
  const { ref: tabsScrollRef, atStart: tabsAtStart, atEnd: tabsAtEnd } = useScrollEdges<HTMLDivElement>();
  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Academic", url: "/staff/settings/academic" },
  ]);
  const [activeTab, setActiveTab] = useState<Tab>("Branches & Levels");

  const { data: academicResponse, isLoading: isLoadingSession } = useGetActiveSession();
  const session: AcademicSession | undefined = academicResponse?.data;

  return (
    <div className="">
      <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
        <div className="flex flex-col gap-1">
          <PageTrail
            items={[{ label: "Settings", href: "/staff/settings" }, { label: isStructure ? "More academic setup" : "School year & terms" }]}
          />
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{isStructure ? "More academic setup" : "School year & terms"}</h1>
          <p className="text-text-muted max-w-xl text-sm">
            {isStructure
              ? "Branches, levels and classes."
              : "When each term starts and ends, when teachers can enter scores, and how often registers are taken."}
          </p>
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
          <SettingsSideNav />

          {!session ? (
            isLoadingSession ? (
              <div className="flex min-w-0 flex-col gap-4">
                <Skeleton className="h-40 w-full rounded-2xl" />
                <Skeleton className="h-64 w-full rounded-2xl" />
              </div>
            ) : (
              <div className="border-border-default bg-bg-default shadow-light flex min-w-0 flex-col items-center gap-4 rounded-2xl border px-4 py-14 text-center md:px-6">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-[#FFD166]">
                  <ViewTimelineT fill="#1c1b29" className="size-7" />
                </div>
                <div className="max-w-md">
                  <div className="text-text-default text-lg font-semibold md:text-xl">Let&apos;s set up your school year</div>
                  <p className="text-text-muted mt-1 text-sm">
                    You haven&apos;t set up your academic structure yet. Set up your levels, classes and terms to get started.
                  </p>
                </div>
                <PermissionCheck permissionUtility={canManageSettings}>
                  <Button
                    onClick={() => router.push("/staff/settings/academic/academic-setup?step=school-structure")}
                    className="h-11 rounded-xl bg-[#FFB8E8]! px-5 text-sm font-medium whitespace-nowrap text-[#1c1b29]! hover:bg-[#ffa6e2]!"
                  >
                    Set up <ArrowRightCircleFill fill="#1c1b29" />
                  </Button>
                </PermissionCheck>
              </div>
            )
          ) : !isStructure ? (
            <div className="flex min-w-0 flex-col gap-4">
              <SchoolSectionAndTerm session={session} isLoadingSession={isLoadingSession} mode="terms" />
            </div>
          ) : (
            <div className="flex min-w-0 flex-col gap-4">
              <div className="relative">
                <div
                  ref={tabsScrollRef}
                  role="tablist"
                  className="hide-scrollbar flex w-full items-center gap-2 overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]"
                  style={{ scrollbarWidth: "none" }}
                >
                  {tabs.map(tab => {
                    const isActive = activeTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveTab(tab)}
                        className={cn(
                          "h-10 shrink-0 cursor-pointer rounded-xl border px-4 text-sm font-medium whitespace-nowrap transition-colors",
                          isActive
                            ? "border-[#DCE8FF] bg-[#DCE8FF] text-[#1c1b29]"
                            : "border-border-default bg-bg-default text-text-muted hover:text-text-default",
                        )}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>
                {!tabsAtStart && (
                  <div className="from-bg-default pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r to-transparent" />
                )}
                {!tabsAtEnd && <div className="from-bg-default pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l to-transparent" />}
              </div>

              <div className="min-w-0">
                {activeTab === "Branches & Levels" && <SchoolSectionAndTerm session={session} isLoadingSession={isLoadingSession} mode="branches" />}
                {activeTab !== "Branches & Levels" && (
                  <div className="border-border-default bg-bg-default shadow-light min-w-0 overflow-x-hidden rounded-2xl border p-4 md:p-6">
                    {activeTab === "Classes & Arms" && <AcademicDoneClassAndArms />}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
