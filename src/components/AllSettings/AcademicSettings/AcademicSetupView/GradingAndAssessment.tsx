"use client";

import { BookOpen, Information, School } from "@digenty/icons";
import React, { useEffect, useState } from "react";

import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { Button } from "@/components/ui/button";
import { canManageSettings } from "@/lib/permissions/settings";
import { cn, extractUniqueLevelsByType } from "@/lib/utils";

import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useIsMobile } from "@/hooks/useIsMobile";
import { Label } from "@/components/ui/label";

import { AssessmentType, Branch, BranchWithClassLevels, ClassLevel, SchoolGrading } from "@/api/types";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetLevels, useGetAssessmentsByLevel, useGetGradingsByLevel } from "@/hooks/queryHooks/useLevel";
import { Skeleton } from "@/components/ui/skeleton";
import { GradingAndAssessment } from "../AcademicSetup/GradingAndAssessment";

function LevelTabSwitch({
  levels,
  activeLevel,
  setActiveLevel,
}: {
  levels: ClassLevel[];
  activeLevel: ClassLevel | null;
  setActiveLevel: (l: ClassLevel) => void;
}) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div className="w-full">
        <Select
          value={activeLevel?.levelName || ""}
          onValueChange={value => {
            const level = levels.find(l => l.levelName === value);
            if (level) setActiveLevel(level);
          }}
        >
          <Label className="text-text-default mb-2 text-sm font-medium">
            {" "}
            <BookOpen fill="var(--color-icon-default-muted)" /> Select Level
          </Label>
          <SelectTrigger className="bg-bg-default! border-border-default text-text-default h-10 w-full rounded-xl border px-3 py-2 text-left text-sm font-normal">
            <SelectValue>
              <span className="text-text-default text-sm capitalize">{activeLevel?.levelName?.replaceAll("_", " ").toLowerCase()}</span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="bg-bg-default border-border-default">
            {levels.map(level => (
              <SelectItem key={level.levelName} value={level.levelName} className="text-text-default text-sm capitalize">
                {level.levelName.replaceAll("_", " ").toLowerCase()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div role="tablist" aria-label="Levels" className="hide-scrollbar flex max-w-full flex-wrap gap-1 rounded-2xl bg-[#F3F4F8] p-1.5 dark:bg-white/5">
      {levels.map(level => {
        const isActive = activeLevel?.levelName === level.levelName;

        return (
          <button
            key={level.levelName}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => setActiveLevel(level)}
            className={cn(
              "h-10 shrink-0 cursor-pointer rounded-xl px-4 text-sm font-medium whitespace-nowrap capitalize transition-all",
              isActive ? "bg-bg-default text-text-default shadow-light" : "text-text-muted hover:text-text-default",
            )}
          >
            {level.levelName.replaceAll("_", " ").toLowerCase()}
          </button>
        );
      })}
    </div>
  );
}

function BranchTabSwitch({ activeBranch, setActiveBranch }: { activeBranch: Branch | null; setActiveBranch: (t: Branch | null) => void }) {
  const { data: branchesData, isFetching: isLoadingBranches } = useGetBranches();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (branchesData?.data?.length > 0 && !activeBranch) {
      setActiveBranch(branchesData.data[0].branch);
    }
  }, [branchesData]);

  if (isMobile) {
    return (
      <div className="w-full">
        <Select
          value={activeBranch?.name || ""}
          onValueChange={value => {
            const branch = branchesData?.data?.find((b: BranchWithClassLevels) => b.branch.name === value);
            if (branch) setActiveBranch(branch.branch);
          }}
        >
          <Label className="text-text-default mb-2 text-sm font-medium">
            {" "}
            <School fill="var(--color-icon-default-muted)" /> Select Branch
          </Label>
          <SelectTrigger className="bg-bg-default! border-border-default text-text-default h-10 w-full rounded-xl border px-3 py-2 text-left text-sm font-normal">
            <SelectValue>
              <span className="text-text-default text-sm">{activeBranch?.name}</span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="bg-bg-default border-border-default">
            {branchesData?.data?.map((branchItem: BranchWithClassLevels) => (
              <SelectItem key={branchItem.branch.id} value={branchItem.branch.name || ""} className="text-text-default text-sm">
                {branchItem.branch.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div role="tablist" aria-label="Branches" className="hide-scrollbar flex w-full items-center gap-2 overflow-x-auto">
      {isLoadingBranches && <Skeleton className="h-10 w-32 shrink-0 rounded-xl" />}
      {branchesData?.data?.map((branchItem: BranchWithClassLevels) => {
        const branch = branchItem.branch;
        const isActive = activeBranch?.id === branch.id;

        return (
          <button
            key={branch.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => setActiveBranch(branch)}
            className={cn(
              "h-10 shrink-0 cursor-pointer rounded-xl border px-4 text-sm font-medium whitespace-nowrap transition-colors",
              isActive
                ? "border-[#DCE8FF] bg-[#DCE8FF] text-[#1c1b29]"
                : "border-border-default bg-bg-default text-text-muted hover:text-text-default",
            )}
          >
            {branch.name}
          </button>
        );
      })}
    </div>
  );
}

function ClassesResponsiveTabs({ levels, activeLevel }: { levels: ClassLevel[]; activeLevel: ClassLevel | null }) {
  const isMobile = useIsMobile();

  if (!activeLevel) return null;

  return (
    <div className="w-full">
      <div className="mt-4 w-full">
        <ClassAssessmentSetup levelId={activeLevel.id} />
      </div>
    </div>
  );
}

export const AcademicAssAndGradeSetupDone = () => {
  const [activeBranch, setActiveBranch] = useState<Branch | null>(null);
  const [activeLevel, setActiveLevel] = useState<ClassLevel | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const { data: branchLevelsData } = useGetLevels(activeBranch?.id);
  const levels = extractUniqueLevelsByType(branchLevelsData?.data || []);

  useEffect(() => {
    if (levels.length > 0 && !activeLevel) {
      setActiveLevel(levels[0]);
    }
  }, [levels]);

  return (
    <div>
      {isEditing ? (
        <div className="pb-20">
          <GradingAndAssessment isEditing={isEditing} setIsEditing={setIsEditing} />
        </div>
      ) : (
        <div className="flex w-full flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold md:text-2xl">Assessment &amp; grading</h1>
              <p className="text-text-muted text-sm">How scores add up and which grade a total gets, per level.</p>
            </div>
            <PermissionCheck permissionUtility={canManageSettings}>
              <Button
                onClick={() => setIsEditing(true)}
                className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 shrink-0 rounded-xl border px-4 text-sm font-medium"
              >
                Edit
              </Button>
            </PermissionCheck>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-[#F3F7FF] p-4 dark:bg-[#1c2740]">
            <Information fill="var(--color-icon-default-muted)" className="mt-0.5 size-4 shrink-0" />
            <div className="text-text-default text-sm">
              These weights and grade bands decide how every student&apos;s report card looks for this level — assessment weights determine how CA and
              Exam scores combine into each subject&apos;s total, and the grading bands decide which grade and remark that total gets.
            </div>
          </div>

          <BranchTabSwitch
            activeBranch={activeBranch}
            setActiveBranch={branch => {
              setActiveBranch(branch);
              setActiveLevel(null);
            }}
          />

          <LevelTabSwitch levels={levels} activeLevel={activeLevel} setActiveLevel={setActiveLevel} />

          <ClassesTabSetup levels={levels} activeLevel={activeLevel} />
        </div>
      )}
    </div>
  );
};

export const ClassesTabSetup = ({ levels, activeLevel }: { levels: ClassLevel[]; activeLevel: ClassLevel | null }) => {
  return (
    <div>
      <div className="w-full">
        <ClassesResponsiveTabs levels={levels} activeLevel={activeLevel} />
      </div>
    </div>
  );
};

const PART_COLORS = ["#C7DCFF", "#D6C2FF", "#FFB8E8", "#FFD166", "#A8EBC8"];
const SECTION_CARD = "border-border-default bg-bg-default shadow-light flex flex-col gap-4 rounded-2xl border p-4 md:p-6";

export const ClassAssessmentSetup = ({ levelId }: { levelId?: number }) => {
  const { data: assessmentsData, isPending: isLoadingAssessments } = useGetAssessmentsByLevel(levelId);
  const { data: gradingsData, isPending: isLoadingGradings } = useGetGradingsByLevel(levelId);

  const assessments: AssessmentType[] = assessmentsData?.data?.assessments || [];
  const gradings: SchoolGrading[] = [...(gradingsData?.data || [])].sort((a, b) => a.lowerLimit - b.lowerLimit);
  const totalWeight = assessments.reduce((acc, curr) => acc + (curr.weight || 0), 0);

  if (isLoadingAssessments || isLoadingGradings) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const gradeTone = (index: number) => {
    if (gradings.length < 2) return { bg: "#E3F6EA", fg: "#1B7A4B" };
    if (index === 0) return { bg: "#FFE3E1", fg: "#B42318" };
    if (index === gradings.length - 1) return { bg: "#E3F6EA", fg: "#1B7A4B" };
    return { bg: "#FFF1CC", fg: "#9A6700" };
  };

  return (
    <div className="flex flex-col gap-4">
      <section className={SECTION_CARD}>
        <div>
          <h2 className="text-lg font-semibold">How a subject score adds up</h2>
          <p className="text-text-muted text-sm">
            Each part counts for a share of the final 100. Parts ticked for mid-term show on the mid-term report.
          </p>
        </div>

        {assessments.length === 0 ? (
          <p className="text-text-muted rounded-xl bg-[#F6F8FC] p-4 text-sm dark:bg-white/5">No assessments configured for this level.</p>
        ) : (
          <>
            <div className="flex h-11 overflow-hidden rounded-xl">
              {assessments.map((a, i) => (
                <div
                  key={a.id}
                  className="flex min-w-0 items-center justify-center px-2 text-sm font-semibold text-[#1c1b29]"
                  style={{ flexGrow: Math.max(a.weight, 1), flexBasis: 0, background: PART_COLORS[i % PART_COLORS.length] }}
                >
                  <span className="truncate">
                    {a.name} {a.weight}%
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col">
              {assessments.map((asst, i) => (
                <div key={asst.id} className={cn("flex flex-col gap-3 py-4", i > 0 && "border-border-default border-t")}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="size-3 shrink-0 rounded-sm" style={{ background: PART_COLORS[i % PART_COLORS.length] }} />
                      <span className="truncate font-medium">{asst.name}</span>
                    </div>
                    <div className="text-text-muted flex shrink-0 items-center gap-2 text-sm">
                      counts for
                      <span className="border-border-default text-text-default flex h-10 min-w-14 items-center justify-center rounded-xl border px-3 font-medium">
                        {asst.weight}
                      </span>
                      %
                    </div>
                  </div>
                  <span
                    className={cn(
                      "w-fit rounded-full border px-3 py-1 text-xs font-medium",
                      asst.includeInMidterm ? "border-[#BFE6CF] bg-[#EAF8EF] text-[#1B7A4B]" : "border-border-default text-text-muted bg-bg-default",
                    )}
                  >
                    {asst.includeInMidterm ? "✓ On mid-term report" : "Not on mid-term"}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium",
                  totalWeight === 100 ? "bg-[#EAF8EF] text-[#1B7A4B]" : "bg-[#FFF1CC] text-[#9A6700]",
                )}
              >
                {totalWeight === 100 ? "✓ Adds up to 100%" : `Adds up to ${totalWeight}% — should be 100%`}
              </span>
            </div>
          </>
        )}
      </section>

      <section className={SECTION_CARD}>
        <div>
          <h2 className="text-lg font-semibold">Grades</h2>
          <p className="text-text-muted text-sm">Which grade and remark a final score gets.</p>
        </div>

        {gradings.length === 0 ? (
          <p className="text-text-muted rounded-xl bg-[#F6F8FC] p-4 text-sm dark:bg-white/5">No gradings configured for this level.</p>
        ) : (
          <>
            <div className="flex h-11 overflow-hidden rounded-xl">
              {gradings.map((g, i) => (
                <div
                  key={g.id}
                  className="flex min-w-0 items-center justify-center px-2 text-sm font-semibold"
                  style={{
                    flexGrow: Math.max(g.upperLimit - g.lowerLimit + 1, 1),
                    flexBasis: 0,
                    background: gradeTone(i).bg,
                    color: gradeTone(i).fg,
                  }}
                >
                  <span className="truncate">
                    {g.grade} · {g.lowerLimit}–{g.upperLimit}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-border-default overflow-hidden rounded-xl border">
              <div className="text-text-muted grid grid-cols-[64px_1fr_1fr] bg-[#F6F8FC] px-4 py-2.5 text-xs font-medium dark:bg-white/5">
                <span>Grade</span>
                <span>Score from – to</span>
                <span>Remark parents see</span>
              </div>
              {[...gradings].reverse().map(g => {
                const tone = gradeTone(gradings.indexOf(g));
                return (
                  <div key={g.id} className="border-border-default grid grid-cols-[64px_1fr_1fr] items-center border-t px-4 py-3 text-sm">
                    <span
                      className="flex size-7 items-center justify-center rounded-full text-xs font-bold"
                      style={{ background: tone.bg, color: tone.fg }}
                    >
                      {g.grade}
                    </span>
                    <span>
                      {g.lowerLimit} – {g.upperLimit}
                    </span>
                    <span className="truncate">{g.remark}</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
