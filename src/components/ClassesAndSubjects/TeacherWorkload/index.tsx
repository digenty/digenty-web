"use client";

import { TeacherWorkload } from "@/api/teacher-workload";
import { BranchWithClassLevels } from "@/api/types";
import { Avatar } from "@/components/Avatar";
import { BackLink } from "@/components/BackLink";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { SearchInput } from "@/components/SearchInput";
import { Skeleton } from "@/components/ui/skeleton";
import { PageTrail } from "@/components/PageTrail";
import { PastelCard, PastelCards } from "@/components/PastelCard";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetTeacherWorkload } from "@/hooks/queryHooks/useTeacherWorkload";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { getErrorStateProps } from "@/lib/apiError";
import { cn } from "@/lib/utils";
import { BookOpen, ChartColumn, ChevronDown, CircleAlert, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type LoadLevel = "none" | "light" | "balanced" | "heavy";

// Plain words, and every label says what it means for the school.
const LOAD_STYLES: Record<LoadLevel, { label: string; hint: string; badge: string; bar: string }> = {
  heavy: {
    label: "Has a lot to teach",
    hint: "More than most teachers. Consider moving a subject to someone else.",
    badge: "bg-bg-badge-orange text-bg-basic-orange-strong",
    bar: "bg-bg-basic-orange-strong",
  },
  balanced: {
    label: "Well balanced",
    hint: "About the same as most teachers.",
    badge: "bg-bg-badge-green text-bg-basic-green-strong",
    bar: "bg-bg-basic-green-strong",
  },
  light: {
    label: "Has room for more",
    hint: "Less than most teachers. Could take on another subject.",
    badge: "bg-bg-badge-lime text-bg-basic-lime-strong",
    bar: "bg-bg-basic-lime-strong",
  },
  none: {
    label: "Nothing assigned yet",
    hint: "Not teaching any subject and not a class teacher.",
    badge: "bg-bg-badge-red text-bg-basic-red-strong",
    bar: "bg-bg-state-soft",
  },
};

const FILTERS: { value: LoadLevel | "all"; label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "heavy", label: "Has a lot to teach" },
  { value: "balanced", label: "Well balanced" },
  { value: "light", label: "Has room for more" },
  { value: "none", label: "Nothing assigned" },
];

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const subjectCount = (teacher: TeacherWorkload) => teacher.totalSubjects ?? teacher.subjects.length;
const classCount = (teacher: TeacherWorkload) =>
  teacher.totalClasses ?? new Set(teacher.subjects.map(s => s.armId).concat(teacher.classTeacherOf.map(c => c.armId))).size;

/** Compares each teacher with the school average, so "a lot to teach" always means "more than most of your colleagues". */
const getLoadLevel = (teacher: TeacherWorkload, average: number): LoadLevel => {
  const load = subjectCount(teacher);
  if (load === 0 && teacher.classTeacherOf.length === 0) return "none";
  if (average === 0) return "balanced";
  if (load > average * 1.4) return "heavy";
  if (load < average * 0.6) return "light";
  return "balanced";
};

const classLink = (classId: number | undefined, armId: number) =>
  classId ? `/staff/classes-and-subjects/all-classes/${classId}/arm/${armId}` : `/staff/classes-and-subjects/classes/overview/${armId}`;

/** "JSS 1 A: Maths, English" instead of a flat list of subject + class chips. */
const groupByClass = (teacher: TeacherWorkload) => {
  const groups = new Map<number, { classId?: number; classArmName: string; subjects: string[] }>();
  teacher.subjects.forEach(s => {
    const group = groups.get(s.armId) ?? { classId: s.classId, classArmName: s.classArmName, subjects: [] };
    group.subjects.push(s.subjectName);
    groups.set(s.armId, group);
  });
  return [...groups.entries()].map(([armId, group]) => ({ armId, ...group }));
};

export const TeacherWorkloadPage = () => {
  useBreadcrumb([
    { label: "Classes and Subjects", url: "/staff/classes-and-subjects" },
    { label: "Teacher Workload", url: "" },
  ]);

  const [branchId, setBranchId] = useState<number | undefined>();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<LoadLevel | "all">("all");
  const [openId, setOpenId] = useState<number | null>(null);

  const { data: branchesData } = useGetBranches();
  const branches: BranchWithClassLevels[] = branchesData?.data ?? [];
  const { data, isPending, isError, error } = useGetTeacherWorkload(branchId);

  const teachers = useMemo(() => data?.teachers ?? [], [data]);
  const average = useMemo(() => (teachers.length ? teachers.reduce((sum, t) => sum + subjectCount(t), 0) / teachers.length : 0), [teachers]);
  const maxLoad = useMemo(() => Math.max(1, ...teachers.map(subjectCount)), [teachers]);

  const levelCounts = useMemo(() => {
    const counts: Record<LoadLevel | "all", number> = { all: teachers.length, heavy: 0, balanced: 0, light: 0, none: 0 };
    teachers.forEach(t => (counts[getLoadLevel(t, average)] += 1));
    return counts;
  }, [teachers, average]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return teachers
      .filter(t => !term || t.name.toLowerCase().includes(term))
      .filter(t => filter === "all" || getLoadLevel(t, average) === filter)
      .sort((a, b) => subjectCount(b) - subjectCount(a) || a.name.localeCompare(b.name));
  }, [teachers, search, filter, average]);

  const unassignedClasses = data?.unassigned?.classes ?? [];
  const unassignedSubjects = data?.unassigned?.subjects ?? [];
  const unassignedByClass = useMemo(() => {
    const groups = new Map<number, { classId?: number; classArmName: string; subjects: string[] }>();
    unassignedSubjects.forEach(sub => {
      const group = groups.get(sub.armId) ?? { classId: sub.classId, classArmName: sub.classArmName, subjects: [] };
      group.subjects.push(sub.subjectName);
      groups.set(sub.armId, group);
    });
    return [...groups.entries()].map(([armId, group]) => ({ armId, ...group }));
  }, [unassignedSubjects]);
  const allCovered = unassignedClasses.length === 0 && unassignedSubjects.length === 0;

  return (
    <div className="flex flex-col gap-6 px-4 py-6 md:px-8">
      <div className="space-y-2">
        <div className="md:hidden">
          <BackLink href="/staff/classes-and-subjects" />
        </div>
        <PageTrail
          items={[{ label: "Classes & Subjects", href: "/staff/classes-and-subjects" }, { label: "Teacher Workload" }]}
          className="hidden md:flex"
        />
        <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">Teacher Workload</h1>
        <p className="text-text-muted text-sm">
          See how many subjects and classes each teacher has, so the work is shared fairly. Anything that still has no teacher is shown first.
        </p>
      </div>

      {isPending && (
        <div className="flex flex-col gap-3">
          <Skeleton className="bg-bg-input-soft h-24 w-full" />
          <Skeleton className="bg-bg-input-soft h-80 w-full" />
        </div>
      )}

      {isError && (
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent title="Could not load teacher workload" {...getErrorStateProps(error)} />
        </div>
      )}

      {data && (
        <>
          <PastelCards>
            <PastelCard tone="pink" title="Teachers" icon={<Users />} value={teachers.length} footer="With assignments" />
            <PastelCard
              tone="yellow"
              title="Average load"
              icon={<ChartColumn />}
              value={average.toFixed(1).replace(/\.0$/, "")}
              footer="Subjects per teacher"
            />
            <PastelCard tone="blue" title="No class teacher" icon={<CircleAlert />} value={unassignedClasses.length} footer="Classes" />
            <PastelCard tone="lilac" title="No subject teacher" icon={<BookOpen />} value={unassignedSubjects.length} footer="Subjects" />
          </PastelCards>

          {/* 1. What needs doing, in plain sentences */}
          {allCovered ? (
            <div className="bg-bg-badge-green border-border-default rounded-2xl border px-4 py-3">
              <p className="text-text-default text-sm font-semibold">Everything has a teacher</p>
              <p className="text-text-subtle text-xs">Every class has a class teacher and every subject is being taught.</p>
            </div>
          ) : (
            <section className="flex flex-col gap-3">
              <div>
                <h2 className="text-text-default text-base font-semibold">Needs your attention</h2>
                <p className="text-text-muted text-xs">These still have no teacher. Tap “Assign” to go to the permissions settings.</p>
              </div>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {unassignedClasses.length > 0 && (
                  <div className="border-border-default bg-bg-default shadow-light flex flex-col rounded-2xl border">
                    <div className="border-border-default flex items-center justify-between gap-2 border-b px-4 py-3">
                      <div>
                        <p className="text-text-default text-sm font-semibold">Classes without a class teacher</p>
                        <p className="text-text-muted text-xs">Every class needs one teacher in charge.</p>
                      </div>
                      <span className="bg-bg-badge-red text-bg-basic-red-strong rounded-full px-2.5 py-0.5 text-xs font-semibold">
                        {unassignedClasses.length}
                      </span>
                    </div>
                    <ul className="divide-border-default max-h-64 divide-y overflow-y-auto">
                      {unassignedClasses.map(c => (
                        <li key={c.armId} className="flex items-center justify-between gap-3 px-4 py-2.5">
                          <span className="text-text-default text-sm font-medium">{c.classArmName}</span>
                          <Link href="/staff/settings/permissions" className="text-text-informative shrink-0 text-xs font-medium underline">
                            Assign
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {unassignedSubjects.length > 0 && (
                  <div className="border-border-default bg-bg-default shadow-light flex flex-col rounded-2xl border">
                    <div className="border-border-default flex items-center justify-between gap-2 border-b px-4 py-3">
                      <div>
                        <p className="text-text-default text-sm font-semibold">Subjects nobody is teaching</p>
                        <p className="text-text-muted text-xs">Grouped by class.</p>
                      </div>
                      <span className="bg-bg-badge-orange text-bg-basic-orange-strong rounded-full px-2.5 py-0.5 text-xs font-semibold">
                        {unassignedSubjects.length}
                      </span>
                    </div>
                    <ul className="divide-border-default max-h-64 divide-y overflow-y-auto">
                      {unassignedByClass.map(g => (
                        <li key={g.armId} className="flex items-center justify-between gap-3 px-4 py-2.5">
                          <div className="min-w-0">
                            <p className="text-text-default text-sm font-medium">{g.classArmName}</p>
                            <p className="text-text-subtle text-xs">{g.subjects.join(", ")}</p>
                          </div>
                          <Link href="/staff/settings/permissions" className="text-text-informative shrink-0 text-xs font-medium underline">
                            Assign
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 2. The teachers */}
          <div className="border-border-default bg-bg-default shadow-light flex flex-col gap-4 rounded-2xl border p-3 md:p-5">
            <div className="flex flex-col gap-1">
              <h2 className="text-text-default text-base font-semibold">Your teachers ({teachers.length})</h2>
              <p className="text-text-muted text-xs">
                Each teacher is compared with the school average of {average.toFixed(1).replace(/\.0$/, "")} subjects per teacher. Tap a teacher to
                see exactly what they teach.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <SearchInput
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search for a teacher by name"
                className="bg-bg-default! border-border-default w-full rounded-xl border md:w-96"
              />
              {branches.length > 1 && (
                <label className="text-text-subtle flex items-center gap-2 text-sm">
                  Branch
                  <select
                    value={branchId ?? ""}
                    onChange={e => setBranchId(e.target.value ? Number(e.target.value) : undefined)}
                    className="border-border-darker text-text-default bg-bg-card h-10 rounded-xl border px-3 text-sm"
                  >
                    <option value="">All branches</option>
                    {branches.map(b => (
                      <option key={b.branch.id} value={b.branch.id}>
                        {b.branch.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {FILTERS.map(f => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  className={cn(
                    "h-9 rounded-full px-4 text-xs font-medium",
                    filter === f.value ? "bg-[#FFB8E8] text-[#1c1b29]" : "bg-bg-state-soft text-text-subtle",
                  )}
                >
                  {f.label} ({levelCounts[f.value]})
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <div className="text-text-muted border-border-default rounded-2xl border border-dashed py-12 text-center text-sm">
                {teachers.length === 0 ? "No teachers to show yet." : "No teacher matches what you picked. Try another filter or name."}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {visible.map(teacher => {
                  const level = getLoadLevel(teacher, average);
                  const style = LOAD_STYLES[level];
                  const isOpen = openId === teacher.staffId;
                  const subjects = subjectCount(teacher);
                  const classes = classCount(teacher);
                  const groups = groupByClass(teacher);

                  return (
                    <div key={teacher.staffId} className="border-border-default bg-bg-default rounded-2xl border">
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? null : teacher.staffId)}
                        aria-expanded={isOpen}
                        className="flex w-full flex-col gap-3 px-4 py-3 text-left md:flex-row md:items-center md:gap-6"
                      >
                        <div className="flex min-w-0 items-center gap-3 md:w-64">
                          <Avatar url={teacher.avatar ?? undefined} className="size-9" />
                          <div className="flex min-w-0 flex-col">
                            <span className="text-text-default truncate text-sm font-semibold">{teacher.name}</span>
                            {teacher.branchName && <span className="text-text-muted truncate text-xs">{teacher.branchName}</span>}
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col gap-1.5">
                          <span className="text-text-default text-sm">
                            {subjects === 0
                              ? "Not teaching any subject"
                              : `Teaches ${plural(subjects, "subject", "subjects")} in ${plural(classes, "class", "classes")}`}
                          </span>
                          <div className="bg-bg-state-soft h-1.5 w-full overflow-hidden rounded-full">
                            <div className={cn("h-full rounded-full", style.bar)} style={{ width: `${(subjects / maxLoad) * 100}%` }} />
                          </div>
                          {teacher.classTeacherOf.length > 0 && (
                            <span className="text-text-muted text-xs">
                              Class teacher of {teacher.classTeacherOf.map(c => c.classArmName).join(", ")}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-3 md:justify-end">
                          <span className={cn("rounded-md px-2 py-1 text-xs font-medium", style.badge)}>{style.label}</span>
                          <span className="text-text-informative flex items-center gap-1 text-xs font-medium">
                            {isOpen ? "Hide details" : "Show details"}
                            <ChevronDown className={cn("size-4 transition-transform", isOpen && "rotate-180")} />
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="border-border-default flex flex-col gap-4 border-t px-4 py-3">
                          <p className="text-text-subtle text-xs">{style.hint}</p>

                          {teacher.classTeacherOf.length > 0 && (
                            <div className="flex flex-col gap-1.5">
                              <span className="text-text-default text-sm font-medium">Class teacher of</span>
                              <div className="flex flex-wrap gap-2">
                                {teacher.classTeacherOf.map(c => (
                                  <Link
                                    key={c.armId}
                                    href={classLink(c.classId, c.armId)}
                                    className="bg-bg-state-soft text-text-default rounded-md px-2.5 py-1.5 text-xs font-medium"
                                  >
                                    {c.classArmName}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex flex-col gap-2">
                            <span className="text-text-default text-sm font-medium">Subjects taught, by class</span>
                            {groups.length === 0 ? (
                              <span className="text-text-muted text-sm">No subjects assigned yet.</span>
                            ) : (
                              <ul className="divide-border-default divide-y">
                                {groups.map(g => (
                                  <li key={g.armId} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                                    <div>
                                      <Link href={classLink(g.classId, g.armId)} className="text-text-informative text-sm font-medium underline">
                                        {g.classArmName}
                                      </Link>
                                      <p className="text-text-subtle text-xs">{g.subjects.join(", ")}</p>
                                    </div>
                                    <span className="text-text-muted text-xs">{plural(g.subjects.length, "subject", "subjects")}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
