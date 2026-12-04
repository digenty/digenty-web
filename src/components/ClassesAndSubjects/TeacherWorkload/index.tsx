"use client";

import { TeacherWorkload } from "@/api/teacher-workload";
import { Avatar } from "@/components/Avatar";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { SearchInput } from "@/components/SearchInput";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetTeacherWorkload } from "@/hooks/queryHooks/useTeacherWorkload";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { getErrorStateProps } from "@/lib/apiError";
import { cn } from "@/lib/utils";
import { BranchWithClassLevels } from "@/api/types";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type LoadLevel = "none" | "light" | "balanced" | "heavy";

const LOAD_STYLES: Record<LoadLevel, { label: string; badge: string; bar: string }> = {
  none: { label: "Nothing assigned", badge: "bg-bg-badge-red text-bg-basic-red-strong", bar: "bg-bg-state-soft" },
  light: { label: "Light", badge: "bg-bg-badge-lime text-bg-basic-lime-strong", bar: "bg-bg-basic-lime-strong" },
  balanced: { label: "Balanced", badge: "bg-bg-badge-green text-bg-basic-green-strong", bar: "bg-bg-basic-green-strong" },
  heavy: { label: "Heavy", badge: "bg-bg-badge-orange text-bg-basic-orange-strong", bar: "bg-bg-basic-orange-strong" },
};

const subjectCount = (teacher: TeacherWorkload) => teacher.totalSubjects ?? teacher.subjects.length;
const classCount = (teacher: TeacherWorkload) =>
  teacher.totalClasses ?? new Set(teacher.subjects.map(s => s.armId).concat(teacher.classTeacherOf.map(c => c.armId))).size;

/** Compares each teacher with the school average, so "heavy" always means "more than most of your colleagues". */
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

export const TeacherWorkloadPage = () => {
  useBreadcrumb([
    { label: "Classes and Subjects", url: "/staff/classes-and-subjects" },
    { label: "Teacher Workload", url: "" },
  ]);

  const [branchId, setBranchId] = useState<number | undefined>();
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [attentionOpen, setAttentionOpen] = useState(true);

  const { data: branchesData } = useGetBranches();
  const branches: BranchWithClassLevels[] = branchesData?.data ?? [];
  const { data, isPending, isError, error } = useGetTeacherWorkload(branchId);

  const teachers = useMemo(() => data?.teachers ?? [], [data]);
  const average = useMemo(() => (teachers.length ? teachers.reduce((sum, t) => sum + subjectCount(t), 0) / teachers.length : 0), [teachers]);
  const maxLoad = useMemo(() => Math.max(1, ...teachers.map(subjectCount)), [teachers]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return teachers
      .filter(t => !term || t.name.toLowerCase().includes(term))
      .sort((a, b) => subjectCount(b) - subjectCount(a) || a.name.localeCompare(b.name));
  }, [teachers, search]);

  const unassignedClasses = data?.unassigned?.classes ?? [];
  const unassignedSubjects = data?.unassigned?.subjects ?? [];
  const attentionCount = unassignedClasses.length + unassignedSubjects.length;

  const stats = [
    { label: "Teachers", value: data?.summary?.totalTeachers ?? teachers.length },
    { label: "Classes with no class teacher", value: data?.summary?.classesWithoutTeacher ?? unassignedClasses.length, warn: true },
    { label: "Subjects with no teacher", value: data?.summary?.subjectsWithoutTeacher ?? unassignedSubjects.length, warn: true },
  ];

  return (
    <div className="flex flex-col gap-5 px-4 py-6 md:px-8">
      <div className="space-y-1">
        <h1 className="text-text-default text-xl font-semibold tracking-tight md:text-2xl">Teacher Workload</h1>
        <p className="text-text-muted text-xs md:text-sm">See what each teacher teaches, who is overloaded, and what still has no teacher.</p>
      </div>

      {isPending && (
        <div className="flex flex-col gap-3">
          <Skeleton className="bg-bg-input-soft h-20 w-full" />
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {stats.map(stat => (
              <div key={stat.label} className="border-border-default bg-bg-subtle flex flex-col gap-1 rounded-md border px-4 py-3">
                <span className="text-text-muted text-xs font-medium">{stat.label}</span>
                <span className={cn("text-2xl font-semibold", stat.warn && stat.value > 0 ? "text-bg-basic-orange-strong" : "text-text-default")}>
                  {stat.value}
                </span>
              </div>
            ))}
          </div>

          {attentionCount > 0 && (
            <div className="border-border-default rounded-md border">
              <button
                type="button"
                onClick={() => setAttentionOpen(open => !open)}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <span className="text-text-default text-sm font-semibold">Needs attention ({attentionCount})</span>
                <ChevronDown className={cn("text-icon-default-muted size-4 transition-transform", attentionOpen && "rotate-180")} />
              </button>

              {attentionOpen && (
                <div className="border-border-default flex flex-col gap-4 border-t px-4 py-3">
                  {unassignedClasses.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="text-text-muted text-xs font-medium">Classes with no class teacher</span>
                      <div className="flex flex-wrap gap-2">
                        {unassignedClasses.map(c => (
                          <Link
                            key={c.armId}
                            href={classLink(c.classId, c.armId)}
                            className="bg-bg-badge-red text-bg-basic-red-strong rounded-md px-2 py-1 text-xs font-medium"
                          >
                            {c.classArmName}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  {unassignedSubjects.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="text-text-muted text-xs font-medium">Subjects with no teacher</span>
                      <div className="flex flex-wrap gap-2">
                        {unassignedSubjects.map(s => (
                          <Link
                            key={`${s.armId}-${s.subjectId}`}
                            href={classLink(s.classId, s.armId)}
                            className="bg-bg-badge-orange text-bg-basic-orange-strong rounded-md px-2 py-1 text-xs font-medium"
                          >
                            {s.subjectName} · {s.classArmName}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <SearchInput
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search teacher"
              className="bg-bg-input-soft w-full rounded-md border-none md:w-71"
            />
            {branches.length > 1 && (
              <select
                value={branchId ?? ""}
                onChange={e => setBranchId(e.target.value ? Number(e.target.value) : undefined)}
                className="border-border-darker text-text-default bg-bg-card h-8 rounded-md border px-2 text-sm"
              >
                <option value="">All branches</option>
                {branches.map(b => (
                  <option key={b.branch.id} value={b.branch.id}>
                    {b.branch.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {visible.length === 0 ? (
            <div className="text-text-muted border-border-default rounded-md border border-dashed py-12 text-center text-sm">
              {teachers.length === 0 ? "No teachers to show yet." : "No teacher matches your search."}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {visible.map(teacher => {
                const level = getLoadLevel(teacher, average);
                const style = LOAD_STYLES[level];
                const isOpen = openId === teacher.staffId;
                const subjects = subjectCount(teacher);

                return (
                  <div key={teacher.staffId} className="border-border-default bg-bg-subtle rounded-md border">
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : teacher.staffId)}
                      className="flex w-full flex-col gap-3 px-4 py-3 text-left md:flex-row md:items-center md:gap-6"
                    >
                      <div className="flex min-w-0 items-center gap-3 md:w-64">
                        <Avatar url={teacher.avatar ?? undefined} className="size-8" />
                        <div className="flex min-w-0 flex-col">
                          <span className="text-text-default truncate text-sm font-semibold">{teacher.name}</span>
                          {teacher.branchName && <span className="text-text-muted truncate text-xs">{teacher.branchName}</span>}
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col gap-1.5">
                        <div className="bg-bg-state-soft h-1.5 w-full overflow-hidden rounded-full">
                          <div className={cn("h-full rounded-full", style.bar)} style={{ width: `${(subjects / maxLoad) * 100}%` }} />
                        </div>
                        <span className="text-text-muted text-xs">
                          {subjects} {subjects === 1 ? "subject" : "subjects"} in {classCount(teacher)}{" "}
                          {classCount(teacher) === 1 ? "class" : "classes"}
                          {teacher.classTeacherOf.length > 0 && ` · class teacher of ${teacher.classTeacherOf.map(c => c.classArmName).join(", ")}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={cn("rounded-md px-2 py-1 text-xs font-medium", style.badge)}>{style.label}</span>
                        <ChevronDown className={cn("text-icon-default-muted size-4 transition-transform", isOpen && "rotate-180")} />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-border-default flex flex-col gap-3 border-t px-4 py-3">
                        {teacher.classTeacherOf.length > 0 && (
                          <div className="flex flex-col gap-1.5">
                            <span className="text-text-muted text-xs font-medium">Class teacher of</span>
                            <div className="flex flex-wrap gap-2">
                              {teacher.classTeacherOf.map(c => (
                                <Link
                                  key={c.armId}
                                  href={classLink(c.classId, c.armId)}
                                  className="bg-bg-state-soft text-text-default rounded-md px-2 py-1 text-xs font-medium"
                                >
                                  {c.classArmName}
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="flex flex-col gap-1.5">
                          <span className="text-text-muted text-xs font-medium">Teaches</span>
                          {teacher.subjects.length === 0 ? (
                            <span className="text-text-muted text-sm">No subjects assigned.</span>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {teacher.subjects.map(s => (
                                <Link
                                  key={`${s.armId}-${s.subjectId}`}
                                  href={classLink(s.classId, s.armId)}
                                  className="bg-bg-state-soft text-text-default rounded-md px-2 py-1 text-xs font-medium"
                                >
                                  {s.subjectName} · {s.classArmName}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
