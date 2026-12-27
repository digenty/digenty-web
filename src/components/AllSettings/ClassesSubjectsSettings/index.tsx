"use client";

import { Branch, BranchWithClassLevels, ClassInLevelDetails, ClassLevel, ClassType } from "@/api/types";
import { getClasses, getClassesByLevel } from "@/api/class";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { PageTrail } from "@/components/PageTrail";
import { PastelCard } from "@/components/PastelCard";
import { Toggle } from "@/components/Toggle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetLevels } from "@/hooks/queryHooks/useLevel";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { canManageSettings } from "@/lib/permissions/settings";
import { classKeys } from "@/queries/class";
import { cn, extractUniqueLevelsByType, toTitleCase } from "@/lib/utils";
import { DeleteBin } from "@digenty/icons";
import { useQueries } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AddClassModal } from "../AcademicSettings/AcademicSetup/ClassesAndArms/AddClassModal";
import { ClassEditSheet } from "../AcademicSettings/AcademicSetup/ClassesAndArms/ClassEditSheet";
import { ClassQuickSetupSheet } from "../AcademicSettings/AcademicSetup/ClassesAndArms/ClassQuickSetupSheet";
import { DeleteClass } from "../AcademicSettings/AcademicSetup/ClassesAndArms/ClassesAndArmsModals";
import { SettingsSideNav } from "../SettingsSideNav";

const AGE_RANGE: Partial<Record<ClassLevel["levelType"], string>> = {
  CRECHE: "0–2",
  NURSERY: "2–4",
  KINDERGARTEN: "4–6",
};

const NO_CLASSES: ClassInLevelDetails[] = [];
const OUTLINE_BTN =
  "bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 rounded-xl border px-4 text-sm font-medium";
const PINK_BTN = "h-10 rounded-xl bg-[#FFB8E8]! px-4 text-sm font-medium text-[#1c1b29]! hover:bg-[#ffa6e2]!";
const CARD = "border-border-default bg-bg-default shadow-light rounded-2xl border p-4 md:p-6";

/** Makes two branches comparable whatever order or letter case their levels and classes come in. */
const signature = (values: string[]) => [...new Set(values.map(v => v.trim().toLowerCase()))].sort().join("|");

/** Every subject a class takes, including the ones that come through its departments (senior/junior secondary). */
const subjectsOf = (c: ClassInLevelDetails) => {
  const names = new Map<string, string>();
  [...c.subjects, ...c.departments.flatMap(d => d.subjects)].forEach(s => names.set(s.name.trim().toLowerCase(), s.name));
  return names;
};

const Chips = ({ items, tone }: { items: string[]; tone: "lilac" | "blue" }) => (
  <div className="flex flex-wrap gap-1.5">
    {items.map(item => (
      <span
        key={item}
        className={cn(
          "rounded-full px-2.5 py-1 text-xs font-medium",
          tone === "lilac" ? "bg-[#EDE4FF] text-[#4A2FA0]" : "bg-[#E4ECFF] text-[#2A3FB5]",
        )}
      >
        {item}
      </span>
    ))}
  </div>
);

export const ClassesSubjectsSettings = () => {
  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Classes & subjects", url: "/staff/settings/academic?view=structure" },
  ]);

  // What the user picked with the toggle; until then it follows what the branches really have.
  const [branchChoice, setBranchChoice] = useState<boolean | null>(null);
  const [activeBranch, setActiveBranch] = useState<Branch | null>(null);
  const [activeLevelId, setActiveLevelId] = useState<number | null>(null);
  const [editClassId, setEditClassId] = useState<number | null>(null);
  const [deleteClassId, setDeleteClassId] = useState<number | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);

  const { data: branchesData, isPending: loadingBranches } = useGetBranches();
  const branchCount = branchesData?.data?.length ?? 0;
  const defaultBranchId = branchesData?.data?.[0]?.branch?.id;

  // Same key as useGetClasses, so the cache is shared.
  const branchClassQueries = useQueries({
    queries: (branchCount > 1 ? (branchesData.data as BranchWithClassLevels[]) : []).map(b => ({
      queryKey: [classKeys.classes, b.branch.id],
      queryFn: () => getClasses(b.branch.id),
    })),
  });
  const comparingBranches = branchClassQueries.some(q => q.isPending);
  const branchesDiffer =
    branchCount > 1 &&
    (new Set((branchesData.data as BranchWithClassLevels[]).map(b => signature(b.classLevels.map(l => l.levelType)))).size > 1 ||
      new Set(branchClassQueries.filter(q => q.data).map(q => signature(((q.data?.data?.content ?? []) as ClassType[]).map(c => c.name)))).size > 1);
  const branchSpecific = branchChoice ?? branchesDiffer;
  const { data: branchLevels, isPending: loadingLevels } = useGetLevels(branchSpecific ? activeBranch?.id : defaultBranchId);
  const levels = useMemo(() => extractUniqueLevelsByType(branchLevels?.data || []), [branchLevels?.data]);

  // One query per level (same keys as the per-level hook, so the cache is shared) gives the stat cards and the tab counts.
  const levelQueries = useQueries({
    queries: levels.map(level => ({
      queryKey: [classKeys.classesByLevel, level.id],
      queryFn: () => getClassesByLevel(level.id),
    })),
  });
  const classesByLevel = new Map<number, ClassInLevelDetails[]>(levels.map((l, i) => [l.id, levelQueries[i]?.data?.data?.content ?? []]));
  const statsLoading = levelQueries.some(q => q.isPending);

  useEffect(() => {
    if (branchSpecific && !activeBranch && branchesData?.data?.length) setActiveBranch(branchesData.data[0].branch);
  }, [branchSpecific, activeBranch, branchesData]);

  useEffect(() => {
    if (!levels.length) return setActiveLevelId(null);
    setActiveLevelId(prev => (prev && levels.some(l => l.id === prev) ? prev : levels[0].id));
  }, [levels]);

  const activeLevel = levels.find(l => l.id === activeLevelId) ?? null;
  const classes = (activeLevel && classesByLevel.get(activeLevel.id)) || NO_CLASSES;
  const activeLoading = activeLevel ? !!levelQueries[levels.indexOf(activeLevel)]?.isPending : false;

  const allClasses = [...classesByLevel.values()].flat();
  const totalArms = allClasses.reduce((n, c) => n + c.arms.length, 0);
  const totalSubjects = new Set(allClasses.flatMap(c => [...subjectsOf(c).keys()])).size;

  // "Subjects in <level>": how many of the level's classes take each subject.
  const subjectSpread = useMemo(() => {
    const count = new Map<string, { name: string; n: number }>();
    classes.forEach(c => subjectsOf(c).forEach((name, key) => count.set(key, { name, n: (count.get(key)?.n ?? 0) + 1 })));
    return [...count.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  }, [classes]);

  const nextClassNumber = useMemo(() => {
    const max = classes.reduce((m, c) => {
      const num = parseInt(c.className?.split(" ").pop() ?? "0", 10);
      return isNaN(num) ? m : Math.max(m, num);
    }, 0);
    return max + 1;
  }, [classes]);

  const levelLabel = activeLevel ? toTitleCase(activeLevel.levelName.replaceAll("_", " ")) : "";
  const age = activeLevel ? AGE_RANGE[activeLevel.levelType] : undefined;
  const isLoading = loadingBranches || comparingBranches || loadingLevels;

  return (
    <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
      <div className="flex flex-col gap-1">
        <PageTrail items={[{ label: "Settings", href: "/staff/settings" }, { label: "Classes & subjects" }]} />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Classes &amp; subjects</h1>
        <p className="text-text-muted max-w-xl text-sm">
          The classes in each level, who teaches them, the subjects they take, and how big classes split into arms.
        </p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
        <SettingsSideNav />

        <div className="flex min-w-0 flex-col gap-4">
          <section className={cn(CARD, "flex items-center justify-between gap-4")}>
            <div>
              <h2 className="text-base font-semibold md:text-lg">Do your branches teach different classes?</h2>
              <p className="text-text-muted text-sm">
                {branchSpecific
                  ? "Yes — each branch has its own classes and subjects."
                  : branchesDiffer
                    ? `Your branches have different classes. This shows ${branchesData?.data?.[0]?.branch?.name} only.`
                    : `No — ${branchCount === 2 ? "both" : "all"} branches share the same classes and subjects.`}
              </p>
            </div>
            <Toggle
              withBorder={false}
              checked={branchSpecific}
              onChange={evt => {
                setBranchChoice(evt.target.checked);
                if (!evt.target.checked) setActiveBranch(null);
              }}
            />
          </section>

          {branchSpecific && (
            <div role="tablist" aria-label="Branches" className={cn(CARD, "flex flex-wrap gap-1 p-1.5 md:p-1.5")}>
              {(branchesData?.data ?? []).map((b: BranchWithClassLevels) => {
                const active = activeBranch?.id === b.branch.id;
                return (
                  <button
                    key={b.branch.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveBranch(b.branch)}
                    className={cn(
                      "h-10 cursor-pointer rounded-xl px-4 text-sm font-medium whitespace-nowrap transition-all",
                      active ? "bg-[#DCE8FF] text-[#1c1b29]" : "text-text-muted hover:text-text-default",
                    )}
                  >
                    {b.branch.name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <PastelCard title="Levels" value={levels.length} tone="blue" loading={isLoading} className="gap-4" />
            <PastelCard title="Classes" value={allClasses.length} tone="lilac" loading={isLoading || statsLoading} className="gap-4" />
            <PastelCard title="Arms" value={totalArms} tone="yellow" loading={isLoading || statsLoading} className="gap-4" />
            <PastelCard title="Different subjects" value={totalSubjects} tone="pink" loading={isLoading || statsLoading} className="gap-4" />
          </div>

          {isLoading ? (
            <Skeleton className="h-96 w-full rounded-2xl" />
          ) : levels.length === 0 ? (
            <section className={cn(CARD, "text-text-muted text-sm")}>No levels yet. Add levels under School year &amp; terms first.</section>
          ) : (
            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
              <section className={cn(CARD, "flex min-w-0 flex-col gap-5")}>
                <div role="tablist" className="flex flex-wrap gap-1 rounded-2xl bg-[#F3F4F8] p-1.5 dark:bg-white/5">
                  {levels.map(level => {
                    const active = level.id === activeLevelId;
                    const count = classesByLevel.get(level.id)?.length;
                    return (
                      <button
                        key={level.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveLevelId(level.id)}
                        className={cn(
                          "h-10 cursor-pointer rounded-xl px-4 text-sm font-medium whitespace-nowrap transition-all",
                          active ? "bg-bg-default text-text-default shadow-light" : "text-text-muted hover:text-text-default",
                        )}
                      >
                        {toTitleCase(level.levelName.replaceAll("_", " "))} <span className="text-text-muted ml-0.5">{count ?? ""}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="border-border-default flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">{levelLabel}</h2>
                    <p className="text-text-muted text-sm">
                      {age ? `Usually ages ${age}. ` : ""}
                      {activeLoading ? "Loading classes…" : `${classes.length} ${classes.length === 1 ? "class" : "classes"}.`}
                    </p>
                  </div>
                  <PermissionCheck permissionUtility={canManageSettings}>
                    <Button onClick={() => (classes.length ? setAddOpen(true) : setSetupOpen(true))} className={cn(PINK_BTN, "w-fit")}>
                      <PlusIcon className="size-4" /> Add class
                    </Button>
                  </PermissionCheck>
                </div>

                {activeLoading ? (
                  <Skeleton className="h-56 w-full rounded-2xl" />
                ) : classes.length === 0 ? (
                  <p className="text-text-muted py-8 text-center text-sm">No classes in {levelLabel} yet. Use “Add class” to set them up.</p>
                ) : (
                  <div className="flex flex-col gap-4">
                    {classes.map(c => {
                      const subjectNames = [...subjectsOf(c).values()].map(toTitleCase);
                      const hasDepartments = c.departments.length > 0;
                      return (
                        <article key={c.classId} className="border-border-default flex flex-col gap-4 rounded-2xl border p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="text-lg font-semibold">{toTitleCase(c.className)}</h3>
                              <p className="text-text-muted text-sm">
                                {c.arms.length} {c.arms.length === 1 ? "arm" : "arms"}
                              </p>
                            </div>
                            <PermissionCheck permissionUtility={canManageSettings}>
                              <div className="flex shrink-0 items-center gap-2">
                                <Button onClick={() => setEditClassId(c.classId)} className={OUTLINE_BTN}>
                                  Edit
                                </Button>
                                <Button
                                  onClick={() => setDeleteClassId(c.classId)}
                                  aria-label={`Delete ${c.className}`}
                                  className="bg-bg-default! border-border-default hover:bg-bg-state-ghost-hover! size-10 rounded-xl border p-0"
                                >
                                  <DeleteBin fill="var(--color-icon-destructive)" />
                                </Button>
                              </div>
                            </PermissionCheck>
                          </div>

                          {hasDepartments && (
                            <div className="flex flex-col gap-2">
                              <p className="text-text-muted text-sm">Departments</p>
                              <Chips items={c.departments.map(d => toTitleCase(d.departmentName))} tone="blue" />
                            </div>
                          )}

                          <div className="flex flex-col gap-2">
                            <p className="text-text-muted text-sm">Subjects · {subjectNames.length}</p>
                            {subjectNames.length ? (
                              <Chips items={subjectNames} tone="lilac" />
                            ) : (
                              <p className="text-text-muted text-sm">No subjects added yet</p>
                            )}
                          </div>

                          <div className="flex flex-col gap-2 rounded-xl bg-[#F6F8FC] p-4 dark:bg-white/5">
                            <p className="text-text-muted text-sm">Arms (groups)</p>
                            {c.arms.length ? (
                              <Chips items={c.arms.map(a => toTitleCase(a.name))} tone="blue" />
                            ) : (
                              <p className="text-text-muted text-sm">No arms added yet</p>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <aside className={cn(CARD, "flex flex-col gap-4 xl:sticky xl:top-4")}>
                <div>
                  <h2 className="text-lg font-semibold">Subjects in {levelLabel}</h2>
                  <p className="text-text-muted text-sm">Every subject taught at this level and how many classes take it.</p>
                </div>
                {subjectSpread.length === 0 ? (
                  <p className="text-text-muted text-sm">No subjects yet.</p>
                ) : (
                  <ul className="flex flex-col">
                    {subjectSpread.map(s => {
                      const all = s.n === classes.length;
                      return (
                        <li key={s.name} className="border-border-default flex items-center justify-between gap-2 border-b py-3 last:border-b-0">
                          <span className="min-w-0 truncate font-medium">{toTitleCase(s.name)}</span>
                          <span
                            className={cn(
                              "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
                              all ? "bg-[#E3F6EA] text-[#1B7A4B]" : "bg-bg-state-soft text-text-default",
                            )}
                          >
                            {all ? "All classes" : `${s.n} of ${classes.length}`}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <p className="rounded-xl bg-[#F6F8FC] p-4 text-sm text-[#3d3c52] dark:bg-white/5 dark:text-inherit">
                  <strong>Tip:</strong> subjects with the same name share one score sheet across classes, so type them the same way each time.
                </p>
              </aside>
            </div>
          )}
        </div>
      </div>

      {deleteClassId !== null && <DeleteClass open setOpenDeleteModal={() => setDeleteClassId(null)} classId={deleteClassId} />}
      {editClassId !== null && (
        <ClassEditSheet
          sheetOpen
          setSheetOpen={() => setEditClassId(null)}
          level={activeLevel}
          branchId={activeBranch?.id}
          classId={editClassId}
          branchSpecific={branchSpecific}
        />
      )}
      {addOpen && activeLevel && <AddClassModal open setOpen={setAddOpen} level={activeLevel} nextClassNumber={nextClassNumber} />}
      {setupOpen && activeLevel && (
        <ClassQuickSetupSheet
          level={activeLevel}
          branchSpecific={branchSpecific}
          setActiveLevel={l => setActiveLevelId(l.id)}
          branchId={activeBranch?.id}
          sheetOpen
          setSheetOpen={setSetupOpen}
        />
      )}
    </div>
  );
};
