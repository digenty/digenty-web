"use client";

import { BookOpen, GraduationCap, Group, School } from "@digenty/icons";
import { Arm, Branch, BranchWithClassLevels, ClassType } from "@/api/types";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";

import { canManageStudentParentRecords } from "@/lib/permissions/students-and-parents";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import Image from "next/image";
import { useMemo, useState } from "react";

import { MobileDrawer } from "../MobileDrawer";
import { PermissionCheck } from "../ModulePermissionsWrapper/PermissionCheck";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Skeleton } from "../ui/skeleton";
import { studentsStatus } from "./constants";
import { StudentsStatus } from "./types";
import { ListFilter } from "lucide-react";
import { cn } from "@/lib/utils";

/** Branches and classes the logged-in user may filter by: everything for admins, only their assigned branches otherwise. */
const useVisibleRecordOptions = (branches?: { data: BranchWithClassLevels[] }, classes?: { data: { content: ClassType[] } }) => {
  const { branchIds: assignedBranchIds, isMain, isAdmin, adminBranchIds } = useLoggedInUser();
  const hasFullAccess = isMain || isAdmin || (adminBranchIds?.length ?? 0) > 0;
  const userBranchIds = useMemo(() => assignedBranchIds ?? [], [assignedBranchIds]);
  const restrictToAssignedBranches = !hasFullAccess && userBranchIds.length > 0;

  const visibleBranches = useMemo(() => {
    if (!branches || !restrictToAssignedBranches) return branches;
    return { data: branches.data.filter((branch: BranchWithClassLevels) => userBranchIds.includes(branch.branch.id)) };
  }, [branches, restrictToAssignedBranches, userBranchIds]);

  const visibleClasses = useMemo(() => {
    if (!classes || !restrictToAssignedBranches) return classes;
    return { data: { content: classes.data.content.filter((cls: ClassType) => userBranchIds.includes(cls.branchId)) } };
  }, [classes, restrictToAssignedBranches, userBranchIds]);

  return { visibleBranches, visibleClasses };
};

/** Shown in place of a dropdown whose options failed to load, so it doesn't look like it is still loading. */
export const UnavailableFilter = ({ label }: { label: string }) => <span className="text-text-muted text-sm">{label} couldn&apos;t load</span>;

type RecordFilterValue = Branch | ClassType | Arm | { value: StudentsStatus; label: string } | undefined;

/** The desktop branch / class / status dropdowns. Rendered by RecordHeader by default, or on their own inside a table card. */
export const RecordFilters = ({
  tab,
  filter,
  onFilterChange,
  branches,
  loadingBranches,
  classes,
  loadingClasses,
  showStatus = true,
  className,
}: {
  tab: string;
  filter: {
    branchSelected?: Branch;
    classSelected?: ClassType;
    armSelected?: Arm;
    statusSelected?: { value: StudentsStatus; label: string };
  };
  onFilterChange: (filter: string, value: RecordFilterValue) => void;
  branches?: { data: BranchWithClassLevels[] };
  loadingBranches?: boolean;
  classes?: { data: { content: ClassType[] } };
  loadingClasses?: boolean;
  /** Hide the status dropdown when status is picked elsewhere (e.g. tabs). */
  showStatus?: boolean;
  className?: string;
}) => {
  const { visibleBranches, visibleClasses } = useVisibleRecordOptions(branches, classes);

  return (
    <div className={cn("hidden items-center gap-2 md:flex", className)}>
      {loadingBranches ? (
        <Skeleton className="bg-bg-input-soft h-8 w-32" />
      ) : !visibleBranches ? (
        <UnavailableFilter label="Branches" />
      ) : (
        <Select
          onValueChange={value => {
            const branch = visibleBranches.data?.find((branch: BranchWithClassLevels) => branch.branch.uuid === value);
            onFilterChange("branchSelected", branch?.branch);
          }}
        >
          <SelectTrigger className="border-border-darker h-8! w-auto border">
            <Image src="/icons/school.svg" alt="branch" width={14} height={14} />
            <span className="text-text-default text-sm font-medium">{filter.branchSelected ? filter.branchSelected?.name : "All Branches"}</span>
          </SelectTrigger>
          <SelectContent className="bg-bg-card border-border-default">
            <SelectItem value="none" className="text-text-default text-sm font-medium">
              All Branches
            </SelectItem>
            {visibleBranches.data.map((branch: BranchWithClassLevels) => (
              <SelectItem key={branch.branch.id} value={branch.branch.uuid} className="text-text-default text-sm font-medium">
                {branch.branch.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {(tab === "Students" || tab === "Parents") && (
        <>
          {loadingClasses ? (
            <Skeleton className="bg-bg-input-soft h-8 w-32" />
          ) : !visibleClasses ? (
            <UnavailableFilter label="Classes" />
          ) : (
            <Select
              onValueChange={value => {
                const cls = visibleClasses.data.content?.find((cls: ClassType) => cls.uuid === value);
                onFilterChange("classSelected", cls);
              }}
            >
              <SelectTrigger className="border-border-darker h-8! w-auto border">
                <Image src="/icons/school.svg" alt="branch" width={14} height={14} />
                <span className="text-text-default text-sm font-medium">{filter.classSelected ? filter.classSelected?.name : "All Classes"}</span>
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-border-default">
                <SelectItem value="none" className="text-text-default text-sm font-medium">
                  All Classes
                </SelectItem>
                {visibleClasses.data.content.map((cls: ClassType) => (
                  <SelectItem key={cls.id} value={cls.uuid} className="text-text-default text-sm font-medium">
                    {cls.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </>
      )}

      {tab === "Students" && showStatus && (
        <Select
          onValueChange={value => {
            const status = studentsStatus.find((status: { value: StudentsStatus; label: string }) => status.value === value);
            onFilterChange("statusSelected", status);
          }}
        >
          <SelectTrigger className="border-border-darker h-8! w-auto border">
            <Group fill="var(--color-icon-black-muted )" className="size-4" />
            <span className="text-text-default text-sm font-medium">{filter.statusSelected ? filter.statusSelected.label : "All Students"}</span>
          </SelectTrigger>
          <SelectContent className="bg-bg-card border-border-default">
            <SelectItem value="none" className="text-text-default text-sm font-medium">
              All Students
            </SelectItem>
            {studentsStatus.map(status => (
              <SelectItem key={status.value} value={status.value} className="text-text-default text-sm font-medium">
                {status.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
};

export const RecordHeader = ({
  tab,
  filter,
  onFilterChange,
  branches,
  loadingBranches,
  classes,
  loadingClasses,
  arms,
  loadingArms,
  totalParents,
  showDesktopFilters = true,
  title,
  breadcrumb,
}: {
  tab: string;
  /** Render the branch / class / status dropdowns in the header. Turn off when they live in a table card instead. */
  showDesktopFilters?: boolean;
  /** Overrides the default "Students" / "Parents" heading. */
  title?: string;
  /** Small trail above the heading, e.g. "Records / Students". */
  breadcrumb?: string;
  totalParents?: number;
  filter: {
    branchSelected?: Branch;
    classSelected?: ClassType;
    armSelected?: Arm;
    statusSelected?: { value: StudentsStatus; label: string };
  };
  onFilterChange: (filter: string, value: Branch | ClassType | Arm | { value: StudentsStatus; label: string } | undefined) => void;
  branches?: { data: BranchWithClassLevels[] };
  loadingBranches?: boolean;
  classes?: { data: { content: ClassType[] } };
  loadingClasses?: boolean;
  arms?: { data: Arm[] };
  loadingArms?: boolean;
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  // Counted from what is actually applied, so it follows selections being cleared or reset.
  const filterCount = [filter.branchSelected, filter.classSelected, filter.armSelected, filter.statusSelected].filter(Boolean).length;

  const { permissions } = useLoggedInUser();
  const canManage = canManageStudentParentRecords(permissions);
  const subtitle =
    tab === "Parents"
      ? canManage
        ? "View and manage parent and guardian records."
        : "View parent and guardian records."
      : canManage
        ? "Browse, filter and manage student records."
        : "Browse and filter student records.";
  const { visibleBranches, visibleClasses } = useVisibleRecordOptions(branches, classes);

  return (
    <div>
      <div className="flex w-full items-center justify-between gap-4">
        <div className="min-w-0 space-y-1">
          {breadcrumb && <p className="text-text-muted text-xs">{breadcrumb}</p>}
          <div className="flex items-center gap-2">
            <h2 className="text-text-default text-xl font-semibold tracking-tight md:text-2xl">
              {title ?? (tab === "Parents" ? "Parents" : "Students")}
            </h2>
            {tab === "Parents" && (
              <div className="bg-bg-badge-cyan border-border-default text-bg-basic-cyan-strong flex h-5 min-w-7 items-center justify-center rounded-full border px-2 text-xs font-medium">
                {totalParents}
              </div>
            )}
          </div>
          <p className="text-text-muted text-xs md:text-sm">{subtitle}</p>
        </div>

        {showDesktopFilters && (
          <RecordFilters
            tab={tab}
            filter={filter}
            onFilterChange={onFilterChange}
            branches={branches}
            loadingBranches={loadingBranches}
            classes={classes}
            loadingClasses={loadingClasses}
          />
        )}

        <Button className="bg-bg-state-soft flex size-7 items-center justify-center rounded-md p-1.5 md:hidden" onClick={() => setIsFilterOpen(true)}>
          {/* <Image src="/icons/open-filter-modal.svg" alt="filter icon" width={20} height={20} /> */}
          <ListFilter className="text-text-default" />
        </Button>

        <MobileDrawer open={isFilterOpen} setIsOpen={setIsFilterOpen} title="Filter">
          <div className="flex w-full flex-col gap-4 px-3 py-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <School fill="var(--color-icon-black-muted)" className="size-4" />
                <Label className="text-text-default text-sm font-medium">Branch</Label>
              </div>
              {loadingBranches ? (
                <Skeleton className="bg-bg-input-soft h-9 w-full" />
              ) : !visibleBranches ? (
                <UnavailableFilter label="Branches" />
              ) : (
                <Select
                  onValueChange={value => {
                    const branch = visibleBranches.data?.find((branch: BranchWithClassLevels) => branch.branch.uuid === value);
                    onFilterChange("branchSelected", branch?.branch);
                  }}
                >
                  <SelectTrigger className="bg-bg-input-soft! text-text-default h-9 w-full rounded-md border-none px-3 py-2 text-left text-sm font-normal!">
                    <span className="text-text-default text-sm font-medium">
                      {filter.branchSelected ? filter.branchSelected?.name : "All Branches"}
                    </span>
                  </SelectTrigger>

                  <SelectContent className="bg-bg-card border-border-default">
                    <SelectItem value="none" className="text-text-default text-sm font-medium">
                      All Branches
                    </SelectItem>
                    {visibleBranches.data.map((branch: BranchWithClassLevels) => (
                      <SelectItem key={branch.branch.id} value={branch.branch.uuid} className="text-text-default text-sm font-medium">
                        {branch.branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {(tab === "Students" || tab === "Parents") && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <GraduationCap fill="var(--color-icon-black-muted)" className="size-4" />
                  <Label className="text-text-default text-sm font-medium">Class</Label>
                </div>
                {loadingClasses ? (
                  <Skeleton className="bg-bg-input-soft h-9 w-full" />
                ) : !visibleClasses ? (
                  <UnavailableFilter label="Classes" />
                ) : (
                  <Select
                    onValueChange={value => {
                      const cls = visibleClasses.data.content?.find((cls: ClassType) => cls.uuid === value);
                      onFilterChange("classSelected", cls);
                    }}
                  >
                    <SelectTrigger className="bg-bg-input-soft! text-text-default h-9 w-full rounded-md border-none px-3 py-2 text-left text-sm font-normal!">
                      <span className="text-text-default text-sm font-medium">
                        {filter.classSelected ? filter.classSelected?.name : "All Classes"}
                      </span>
                    </SelectTrigger>
                    <SelectContent className="bg-bg-card border-border-default">
                      <SelectItem value="none" className="text-text-default text-sm font-medium">
                        All Classes
                      </SelectItem>
                      {visibleClasses.data.content.map((cls: ClassType) => (
                        <SelectItem key={cls.id} value={cls.uuid} className="text-text-default text-sm font-medium">
                          {cls.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            {tab === "Students" && (
              <>
                {/* <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Group fill="var(--color-icon-black-muted)" className="size-4" />
                    <Label className="text-text-default text-sm font-medium">Department</Label>
                  </div>
                  {!departments || loadingDepartments ? (
                    <Skeleton className="bg-bg-input-soft h-9 w-full" />
                  ) : (
                    <Select
                      onValueChange={value => {
                        const department = departments.data.find((dept: Department) => dept.uuid === value);
                        onFilterChange("departmentSelected", department);
                        setFilterCount(prev => (!filter.departmentSelected ? prev + 1 : prev));
                      }}
                    >
                      <SelectTrigger className="bg-bg-input-soft! text-text-default h-9 w-full rounded-md border-none px-3 py-2 text-left text-sm font-normal!">
                        <span className="text-text-default text-sm">
                          {filter.departmentSelected ? filter.departmentSelected?.name : "All Departments"}
                        </span>
                      </SelectTrigger>
                      <SelectContent className="bg-bg-default border-border-default">
                        <SelectItem value="none" className="text-text-default text-sm font-medium">
                          All Departments
                        </SelectItem>
                        {departments.data.map((dept: Department) => (
                          <SelectItem key={dept.id} value={dept.uuid} className="text-text-default text-sm">
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div> */}

                <PermissionCheck permissionUtility={canManageStudentParentRecords}>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <BookOpen fill="var(--color-icon-black-muted)" className="size-4" />
                      <Label className="text-text-default text-sm font-medium">Arm</Label>
                    </div>
                    {!arms || loadingArms ? (
                      <Skeleton className="bg-bg-input-soft h-9 w-full" />
                    ) : (
                      <Select
                        onValueChange={value => {
                          const arm = arms.data?.find((arm: Arm) => arm.uuid === value);
                          onFilterChange("armSelected", arm);
                        }}
                      >
                        <SelectTrigger className="bg-bg-input-soft! text-text-default h-9 w-full rounded-md border-none px-3 py-2 text-left text-sm font-normal!">
                          <span className="text-text-default text-sm">{filter.armSelected ? filter.armSelected?.name : "Select Arm"}</span>
                        </SelectTrigger>
                        <SelectContent className="bg-bg-default border-border-default">
                          {arms.data?.length === 0 && <SelectItem value="none">No Arms for the selected class</SelectItem>}
                          {arms.data?.map((arm: Arm) => (
                            <SelectItem key={arm.id} value={arm.uuid} className="text-text-default text-sm">
                              {arm.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </PermissionCheck>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Group fill="var(--color-icon-black-muted)" className="size-4" />
                    <Label className="text-text-default text-sm font-medium">Student Status</Label>
                  </div>
                  <Select
                    onValueChange={value => {
                      const status = studentsStatus.find((status: { value: StudentsStatus; label: string }) => status.value === value);
                      onFilterChange("statusSelected", status);
                    }}
                  >
                    <SelectTrigger className="bg-bg-input-soft! text-text-default h-9 w-full rounded-md border-none px-3 py-2 text-left text-sm font-normal!">
                      <span className="text-text-default text-sm">{filter.statusSelected ? filter.statusSelected.label : "All Students"}</span>
                    </SelectTrigger>
                    <SelectContent className="bg-bg-default border-border-default">
                      <SelectItem value="none" className="text-text-default text-sm font-medium">
                        All Students
                      </SelectItem>
                      {studentsStatus.map(status => (
                        <SelectItem key={status.value} value={status.value} className="text-text-default text-sm">
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </div>

          <DrawerFooter className="border-border-default border-t">
            <div className="flex justify-between">
              <DrawerClose asChild>
                <Button className="bg-bg-state-soft text-text-subtle rounded-md! px-4 py-2 text-sm font-medium">Cancel</Button>
              </DrawerClose>

              <Button
                onClick={() => setIsFilterOpen(false)}
                className="bg-bg-state-primary text-text-white-default hover:bg-bg-state-primary-hover! flex items-center gap-2 rounded-md! px-4 py-2 text-sm font-medium tracking-[0.1rem]"
              >
                <span>Apply Filter</span>
                <span className="bg-bg-badge-white border-border-white rounded-sm px-1.5 py-0.5 text-xs">{filterCount}</span>
              </Button>
            </div>
          </DrawerFooter>
        </MobileDrawer>
      </div>
    </div>
  );
};
