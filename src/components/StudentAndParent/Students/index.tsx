"use client";
import { PageSkeleton } from "@/components/PageSkeleton";
import { FileCopy, Import, ShareBox, WarningIcon } from "@digenty/icons";
import { Arm, Branch, BranchWithClassLevels, ClassType, Student } from "@/api/types";
import { DataTable } from "@/components/DataTable";
import { useHasActiveSubscription } from "@/hooks/queryHooks/useSubscription";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { getErrorStateProps, getApiErrorReason } from "@/lib/apiError";

import { MobileDrawer } from "@/components/MobileDrawer";
import { Modal } from "@/components/Modal";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { PastelCard, PastelCards } from "@/components/PastelCard";
import { PillTabs } from "@/components/PillTabs";
import { SearchInput } from "@/components/SearchInput";
import { StudentsStatus } from "@/components/StudentAndParent/types";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DialogDescription } from "@/components/ui/dialog";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useGetArmsByClass } from "@/hooks/queryHooks/useArm";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetClasses } from "@/hooks/queryHooks/useClass";
import { useDeleteStudents, useExportStudents, useGetStudents, useGetStudentsDistribution, useWithdrawStudents } from "@/hooks/queryHooks/useStudent";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import useDebounce from "@/hooks/useDebounce";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { POSSIBLE_DUPLICATES_PATH } from "@/lib/studentDuplicates";
import { canManageStudentParentRecords } from "@/lib/permissions/students-and-parents";
import { useStudentStore } from "@/store/student";
import { GraduationCap, MoreHorizontal, PlusIcon, UserCheck, UserMinus, Users } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePersistedLoad, usePersistValue } from "@/hooks/usePersistedState";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { RECORD_FILTERS_SLOT_ID, studentsStatus } from "../constants";
import { createPortal } from "react-dom";
import { describePeople } from "../deleteCopy";
import { RecordFilters, RecordHeader } from "../RecordHeader";
import { ActiveSearch } from "../ActiveSearch";
import { RecordPagination } from "../RecordPagination";
import { TableExportFilter } from "../TableExportFilter";
import { columns } from "./Columns";
import { MobileCard } from "./MobileCard";

const ALL_STATUSES = "ALL";
const outlineButton =
  "bg-bg-state-secondary border-border-darker text-text-default h-10 gap-2 rounded-xl border px-3.5! text-sm font-medium max-lg:px-2.5!";

type SavedView<F> = { page: number; searchQuery: string; filter: F };

type ViewFilter = {
  branchSelected?: Branch;
  classSelected?: ClassType;
  armSelected?: Arm;
  statusSelected?: { value: StudentsStatus; label: string };
};

const STORAGE_KEY = "student-parent-record:students-view";

// Wait for the saved view to be read before mounting, so the first fetch already uses the restored filters.
export const StudentsTable = () => {
  const { loaded, value } = usePersistedLoad<SavedView<ViewFilter>>(STORAGE_KEY);
  // Arriving from a "View students" link pre-selects its own filters, so a remembered view must not fight them.
  const searchParams = useSearchParams();
  const fromLink = Boolean(searchParams.get("branchId") || searchParams.get("classId") || searchParams.get("armId"));
  if (!loaded) return <PageSkeleton embedded />;
  return <StudentsView saved={fromLink ? undefined : value} />;
};

const StudentsView = ({ saved }: { saved?: SavedView<ViewFilter> }) => {
  const hasActiveSubscription = useHasActiveSubscription();
  const router = useRouter();
  const isMobile = useIsMobile();
  const { permissions, branchIds, isMain, isAdmin, adminBranchIds } = useLoggedInUser();
  const canManage = canManageStudentParentRecords(permissions);
  const tableColumns = canManage ? columns : columns.filter(column => column.id !== "actions");
  const userBranchIds = useMemo(() => branchIds ?? [], [branchIds]);
  const hasFullAccess = isMain || isAdmin || (adminBranchIds?.length ?? 0) > 0;
  const isBranchRestricted = !hasFullAccess && userBranchIds.length > 0;
  const restrictedBranchId = isBranchRestricted ? userBranchIds[0] : undefined;
  const {
    openWithdraw,
    setOpenWithdraw,
    openDelete,
    setOpenDelete,
    studentIdsToDelete,
    studentIdsToWithdraw,
    setStudentIdsToDelete,
    setStudentIdsToWithdraw,
  } = useStudentStore();

  useBreadcrumb([
    { label: "Student & Parent Record", url: "/staff/student-and-parent-record" },
    { label: "Students", url: `/staff/student-and-parent-record?tab=Students` },
  ]);

  const [page, setPage] = useState(saved?.page ?? 1);
  // The branch / class filters render in the page's top row (next to the signup link), outside this component.
  const [filtersSlot, setFiltersSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setFiltersSlot(document.getElementById(RECORD_FILTERS_SLOT_ID)), []);
  const [openExportFilter, setOpenExportFilter] = useState(false);
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [rowSelection, setRowSelection] = useState({});
  const [selectedRows, setSelectedRows] = useState<Student[]>([]);
  const [isChecked, setIsChecked] = useState(false);
  const [studentDistribution, setStudentDistribution] = useState({
    total: 0,
    active: 0,
    graduated: 0,
    withdrawn: 0,
  });
  const pageSize = 30;

  const [searchQuery, setSearchQuery] = useState<string>(saved?.searchQuery ?? "");
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const [filter, setFilter] = useState<ViewFilter>(saved?.filter ?? {});

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    // Page numbers belong to the previous result set.
    setPage(1);
  };

  const view = useMemo(() => ({ page, searchQuery, filter }), [page, searchQuery, filter]);
  usePersistValue(STORAGE_KEY, view);

  const effectiveBranchId = filter?.branchSelected?.id ?? restrictedBranchId;

  const {
    data,
    isPending: loadingStudents,
    isError,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useGetStudents({
    limit: pageSize,
    branchId: effectiveBranchId,
    classId: filter?.classSelected?.id,
    armId: filter?.armSelected?.id,
    status: filter?.statusSelected?.value,
    search: debouncedSearchQuery,
  });
  const students: Student[] = (data?.pages.flatMap(page => page.content) ?? []).filter(Boolean);

  const { data: distribution, isError: distributionFailed } = useGetStudentsDistribution(effectiveBranchId);
  const { data: branches, isPending: loadingBranches } = useGetBranches();
  const { data: classes, isPending: loadingClasses } = useGetClasses();
  const { data: arms, isPending: loadingArms } = useGetArmsByClass(filter?.classSelected?.id || null);

  const { mutate, isPending: exporting } = useExportStudents({
    armId: filter.armSelected?.id,
    branchId: effectiveBranchId,
    classId: filter.classSelected?.id,
    status: filter.statusSelected?.value,
  });

  const { mutate: withdrawStudents, isPending: withdrawing } = useWithdrawStudents(studentIdsToWithdraw);
  const { mutate: deleteStudents, isPending: deleting } = useDeleteStudents(studentIdsToDelete);

  const exportStudents = async () => {
    await mutate(undefined, {
      onSuccess: () => {
        toast({
          title: "Exporting Students...",
          type: "success",
        });
        setOpenExportFilter(false);
      },
      onError: error => {
        setOpenExportFilter(false);
        toast({
          title: "Could not export students",
          description: getApiErrorReason(error),
          type: "error",
        });
      },
    });
  };

  const toggleDelete = (isOpen: boolean) => {
    setOpenDelete(isOpen);
    if (!isOpen) setIsChecked(false);
  };
  const studentsToDelete = students.filter(student => studentIdsToDelete.includes(student.id));
  const studentsToWithdraw = students.filter(student => studentIdsToWithdraw.includes(student.id));

  const handleWithdrawal = () => {
    withdrawStudents(undefined, {
      onSuccess: data => {
        toast({
          title: "Successfully withdrawn students",
          description: data.data.message,
          type: "success",
        });
        setOpenWithdraw(false);
        setStudentIdsToWithdraw([]);
      },
      onError: error => {
        toast({
          title: "Could not withdraw selected students",
          description: getApiErrorReason(error),
          type: "error",
        });
        setOpenWithdraw(false);
        setStudentIdsToWithdraw([]);
      },
    });
  };

  const handleDeletion = () => {
    deleteStudents(undefined, {
      onSuccess: data => {
        // { requested, deleted, failed: [{ studentId, reason }], message } - possibly inside the usual envelope.
        const result = (data?.data ?? data) as { message?: string; failed?: { studentId: number; reason: string }[] };
        const failed = result?.failed ?? [];
        toast({
          title: failed.length ? "Some students could not be deleted" : "Successfully deleted students",
          description: [result?.message, ...failed.map(f => `Student ${f.studentId}: ${f.reason}`)].filter(Boolean).join(" "),
          type: failed.length ? "warning" : "success",
        });
        toggleDelete(false);
        setStudentIdsToDelete([]);
      },
      onError: error => {
        toast({
          title: "Could not delete selected students",
          description: getApiErrorReason(error),
          type: "error",
        });
        toggleDelete(false);
        setStudentIdsToDelete([]);
      },
    });
  };

  const handleFilterChange = (key: string, value: Branch | ClassType | Arm | { value: StudentsStatus; label: string } | undefined) => {
    setFilter(prev => {
      const next: ViewFilter = { ...prev, [key]: value };
      // A class belongs to one branch and an arm to one class: a leftover pick from before would match no students.
      if (key === "branchSelected" && next.classSelected && next.branchSelected && next.classSelected.branchId !== next.branchSelected.id) {
        next.classSelected = undefined;
        next.armSelected = undefined;
      }
      if (key === "classSelected") next.armSelected = undefined;
      return next;
    });
    // Page numbers belong to the previous result set.
    setPage(1);
  };

  useEffect(() => {
    if (restrictedBranchId && !filter.branchSelected && branches?.data) {
      const assignedBranch = branches.data.find((b: BranchWithClassLevels) => b.branch.id === restrictedBranchId)?.branch;
      if (assignedBranch) {
        setFilter(prev => ({ ...prev, branchSelected: assignedBranch }));
      }
    }
  }, [restrictedBranchId, filter.branchSelected, branches]);

  // ?branchId=&classId=&armId= pre-select the filters — used by "View students" when a branch, level, class or arm can't be
  // deleted because students are still placed in it (see studentListHref). Each one is applied once, so clearing it sticks.
  const searchParams = useSearchParams();
  const linkedBranchId = Number(searchParams.get("branchId")) || undefined;
  const linkedClassId = Number(searchParams.get("classId")) || undefined;
  const linkedArmId = Number(searchParams.get("armId")) || undefined;
  const appliedLinkFilters = useRef(new Set<string>());

  useEffect(() => {
    const applied = appliedLinkFilters.current;
    const linkedClass = linkedClassId ? classes?.data?.content?.find((c: ClassType) => c.id === linkedClassId) : undefined;
    const branchId = linkedBranchId ?? linkedClass?.branchId;

    if (branchId && !applied.has("branch") && branches?.data) {
      const branch = branches.data.find((b: BranchWithClassLevels) => b.branch.id === branchId)?.branch;
      if (branch) {
        applied.add("branch");
        setFilter(prev => ({ ...prev, branchSelected: branch }));
      }
    }
    if (linkedClass && !applied.has("class")) {
      applied.add("class");
      setFilter(prev => ({ ...prev, classSelected: linkedClass }));
    }
    if (linkedArmId && !applied.has("arm") && applied.has("class") && arms?.data) {
      const arm = arms.data.find((a: Arm) => a.id === linkedArmId);
      if (arm) {
        applied.add("arm");
        setFilter(prev => ({ ...prev, armSelected: arm }));
      }
    }
  }, [linkedBranchId, linkedClassId, linkedArmId, branches, classes, arms]);

  useEffect(() => {
    if (distribution) {
      const studentDistr = {
        total: distribution.data?.find((distr: { status: StudentsStatus; count: number }) => distr.status === StudentsStatus.Total)?.count ?? 0,
        active: distribution.data?.find((distr: { status: StudentsStatus; count: number }) => distr.status === StudentsStatus.Active)?.count ?? 0,
        graduated:
          distribution.data?.find((distr: { status: StudentsStatus; count: number }) => distr.status === StudentsStatus.Graduated)?.count ?? 0,
        withdrawn:
          distribution.data?.find((distr: { status: StudentsStatus; count: number }) => distr.status === StudentsStatus.Withdrawn)?.count ?? 0,
      };
      setStudentDistribution(studentDistr);
    }
  }, [distribution]);

  useEffect(() => {
    // Make sure that page is fetched
    if (page > (data?.pages.length ?? 0)) {
      fetchNextPage();
    }
  }, [page, data?.pages.length, fetchNextPage]);

  const dataForDesktop = (data?.pages[page - 1]?.content ?? []).filter(Boolean);

  const exportBranches = useMemo(() => {
    if (!branches || !isBranchRestricted) return branches;
    return { data: branches.data.filter((b: BranchWithClassLevels) => userBranchIds.includes(b.branch.id)) };
  }, [branches, isBranchRestricted, userBranchIds]);

  const exportClasses = useMemo(() => {
    if (!classes || !isBranchRestricted) return classes;
    return { data: { content: classes.data.content.filter((c: ClassType) => userBranchIds.includes(c.branchId)) } };
  }, [classes, isBranchRestricted, userBranchIds]);

  // Share of all students, shown as the card badge.
  const share = (count: number) =>
    studentDistribution.total > 0 ? { label: `${((count / studentDistribution.total) * 100).toFixed(1)}%` } : undefined;

  const statusTabs = [
    { id: ALL_STATUSES, label: `All ${studentDistribution.total ? studentDistribution.total.toLocaleString() : ""}`.trim() },
    { id: StudentsStatus.Active, label: "Active" },
    { id: StudentsStatus.Inactive, label: "Inactive" },
    { id: StudentsStatus.Graduated, label: "Graduated" },
    { id: StudentsStatus.Withdrawn, label: "Withdrawn" },
    { id: StudentsStatus.Suspended, label: "Suspended" },
  ];

  return (
    <div className="space-y-4.5 px-4 py-6 md:space-y-6 md:px-8">
      {openExportFilter && (
        <Modal
          open={openExportFilter}
          setOpen={setOpenExportFilter}
          title={
            <span className="flex items-center gap-2">
              <span className="bg-bg-state-soft flex size-8 items-center justify-center rounded-full">
                <ShareBox fill="var(--color-icon-default-subtle)" className="size-4" />
              </span>
              <span>Export Students</span>
            </span>
          }
          ActionButton={
            <Button
              onClick={() => exportStudents()}
              className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default h-7 px-2 py-1"
            >
              {exporting ? <Spinner className="text-text-white-default" /> : <ShareBox fill="var(--color-icon-white-default)" className="size-4" />}
              <span className="text-sm font-medium">Export Students</span>
            </Button>
          }
        >
          <TableExportFilter
            tab="Students"
            filter={filter}
            onFilterChange={handleFilterChange}
            branches={exportBranches}
            loadingBranches={loadingBranches}
            classes={exportClasses}
            loadingClasses={loadingClasses}
            arms={arms}
            loadingArms={loadingArms}
            filteredCount={data?.pages[0].totalElements}
          />
        </Modal>
      )}

      {/* Withdraw open modal  */}

      <Modal
        open={openWithdraw}
        className="block"
        setOpen={setOpenWithdraw}
        title="Withdraw Student?"
        ActionButton={
          <Button
            onClick={() => handleWithdrawal()}
            className={"bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover! h-7 rounded-md text-sm font-medium"}
          >
            {withdrawing && <Spinner className="text-text-white-default" />}
            Withdraw Student
          </Button>
        }
      >
        <div className="space-y-5 px-6 py-5">
          <DialogDescription className="text-text-subtle text-sm font-normal">
            Are you sure you want to withdraw{" "}
            <span className="text-text-default font-medium">{describePeople(studentsToWithdraw, studentIdsToWithdraw.length, "student")}</span>?
          </DialogDescription>
          <div className="bg-bg-basic-orange-subtle shadow-light border-border-default text-text-subtle rounded-sm border px-2.5 py-2.5 text-sm font-normal">
            <p>
              Once withdrawn, the profile will remain in the system, but the student will no longer appear in active classes or reports. You can
              re-enroll the student later if needed.
            </p>
          </div>
        </div>
      </Modal>

      {/* Delete open modal */}
      <Modal
        open={openDelete}
        setOpen={toggleDelete}
        title={studentIdsToDelete.length > 1 ? "Delete Students?" : "Delete Student?"}
        className="block"
        ActionButton={
          <Button
            disabled={!isChecked || deleting}
            onClick={() => handleDeletion()}
            className={`h-7 rounded-md text-sm font-medium ${
              isChecked ? "bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover!" : "bg-bg-state-soft text-text-subtle"
            }`}
          >
            {deleting && <Spinner className="text-text-white-default" />}
            Delete Student
          </Button>
        }
      >
        <div className="space-y-5 px-6 py-5">
          <DialogDescription className="text-text-subtle text-sm font-normal">
            Are you sure you want to permanently delete{" "}
            <span className="text-text-default font-medium">{describePeople(studentsToDelete, studentIdsToDelete.length, "student")}</span>? This
            action cannot be undone.
          </DialogDescription>

          <div className="bg-bg-basic-orange-subtle border-border-default text-text-subtle shadow-light flex items-center gap-3 rounded-sm border px-2.5 py-2.5 text-sm font-normal">
            <WarningIcon />
            <p>The student will be removed from every list and their class. Their scores, report cards and invoices are kept in your records.</p>
          </div>

          <p className="text-text-subtle text-xs font-normal">
            Delete is for students added by mistake, such as duplicates. To keep the student in your lists with the status Withdrawn, use Withdraw
            instead.
          </p>

          <div className="flex items-center gap-3">
            <Checkbox id="terms" checked={isChecked} onCheckedChange={(checked: boolean) => setIsChecked(checked)} />
            <label htmlFor="terms" className="text-text-subtle text-sm font-normal">
              I understand that this is permanent and cannot be undone.
            </label>
          </div>
        </div>
      </Modal>

      {isMobile && (
        <MobileDrawer open={openExportFilter} setIsOpen={setOpenExportFilter} title="Export Students">
          <TableExportFilter
            tab="Students"
            filter={filter}
            onFilterChange={handleFilterChange}
            branches={exportBranches}
            loadingBranches={loadingBranches}
            classes={exportClasses}
            loadingClasses={loadingClasses}
            arms={arms}
            loadingArms={loadingArms}
            filteredCount={data?.pages[0].totalElements}
          />
          <DrawerFooter className="border-border-default border-t">
            <div className="flex justify-between">
              <DrawerClose asChild>
                <Button className="bg-bg-state-soft text-text-subtle h-8 rounded-md! px-4 text-sm font-medium">Cancel</Button>
              </DrawerClose>

              <Button
                onClick={() => exportStudents()}
                className="bg-bg-state-primary text-text-white-default h-8 rounded-md! px-4 text-sm tracking-[0.1rem]"
              >
                {exporting ? <Spinner className="text-text-white-default" /> : <ShareBox fill="var(--color-icon-white-default)" className="size-4" />}
                <span className="text-sm font-medium">Export Students</span>
              </Button>
            </div>
          </DrawerFooter>
        </MobileDrawer>
      )}

      {filtersSlot &&
        createPortal(
          <RecordFilters
            tab="Students"
            showStatus={false}
            filter={filter}
            onFilterChange={handleFilterChange}
            branches={branches}
            loadingBranches={loadingBranches}
            classes={classes}
            loadingClasses={loadingClasses}
          />,
          filtersSlot,
        )}

      {/* Title */}
      <RecordHeader
        tab="Students"
        title="Student Records"
        breadcrumb="Records / Students"
        showDesktopFilters={false}
        filter={filter}
        onFilterChange={handleFilterChange}
        branches={branches}
        loadingBranches={loadingBranches}
        classes={classes}
        loadingClasses={loadingClasses}
        arms={arms}
        loadingArms={loadingArms}
      />

      <PermissionCheck permissionUtility={canManageStudentParentRecords}>
        <PastelCards>
          <PastelCard
            tone="pink"
            title="Total Students"
            icon={<Users />}
            value={studentDistribution.total.toLocaleString()}
            loading={!distribution && !distributionFailed}
            error={distributionFailed && !distribution}
            footer="All records"
          />
          <PastelCard
            tone="yellow"
            title="Active"
            icon={<UserCheck />}
            value={studentDistribution.active.toLocaleString()}
            loading={!distribution && !distributionFailed}
            error={distributionFailed && !distribution}
            footer="Enrolled now"
            badge={share(studentDistribution.active)}
          />
          <PastelCard
            tone="blue"
            title="Graduated"
            icon={<GraduationCap />}
            value={studentDistribution.graduated.toLocaleString()}
            loading={!distribution && !distributionFailed}
            error={distributionFailed && !distribution}
            footer="Of all students"
            badge={share(studentDistribution.graduated)}
          />
          <PastelCard
            tone="lilac"
            title="Withdrawn"
            icon={<UserMinus />}
            value={studentDistribution.withdrawn.toLocaleString()}
            loading={!distribution && !distributionFailed}
            error={distributionFailed && !distribution}
            footer="Of all students"
            badge={share(studentDistribution.withdrawn)}
          />
        </PastelCards>
      </PermissionCheck>

      <div className="border-border-default bg-bg-default shadow-light space-y-4 rounded-2xl border p-3 md:p-5">
        {/* Status tabs and actions */}
        <div className="flex flex-col justify-between gap-3 md:flex-row md:flex-wrap md:items-center">
          {/* Never squeezed: when the buttons don't fit beside the tabs they move to the next row. */}
          <div className="hidden max-w-full shrink-0 overflow-x-auto md:block">
            <PillTabs
              tabs={statusTabs}
              activeId={filter.statusSelected?.value ?? ALL_STATUSES}
              onChange={id =>
                handleFilterChange(
                  "statusSelected",
                  studentsStatus.find(status => status.value === id),
                )
              }
              className="w-max max-w-none gap-1.5 rounded-full p-1.5"
              tabClassName="rounded-full px-4 whitespace-nowrap max-lg:px-2.5"
            />
          </div>

          <div className="flex w-full items-center justify-between gap-2 md:w-auto">
            {/* Cleanup, not creation: available on every screen size and without an active subscription. */}
            <PermissionCheck permissionUtility={canManageStudentParentRecords}>
              <Button onClick={() => router.push(POSSIBLE_DUPLICATES_PATH)} className={cn(outlineButton, "hidden md:flex")}>
                <FileCopy fill="var(--color-icon-default-muted)" className="size-4" />
                Duplicate students
              </Button>
            </PermissionCheck>

            <PermissionCheck permissionUtility={canManageStudentParentRecords}>
              {hasActiveSubscription && (
                <Button onClick={() => router.push(`student-and-parent-record/upload-students`)} className={cn(outlineButton, "hidden md:flex")}>
                  <Import fill="var(--color-icon-default-muted)" className="size-4" />
                  Import
                </Button>
              )}
              <Button onClick={() => setOpenExportFilter(true)} className={cn(outlineButton, "hidden md:flex")}>
                <ShareBox fill="var(--color-icon-default-muted)" className="size-4" />
                Export
              </Button>
              {hasActiveSubscription && (
                <Button
                  onClick={() => router.push("student-and-parent-record/add-student")}
                  className="h-10 gap-2 rounded-xl bg-[#FFB8E8] px-4 text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]!"
                >
                  Add Student
                  <PlusIcon className="size-4" />
                </Button>
              )}
            </PermissionCheck>

            <Button onClick={() => setIsActionsOpen(true)} className="bg-bg-state-soft ml-auto flex h-10 rounded-xl px-2! md:hidden">
              <MoreHorizontal className="text-icon-default-subtle size-4" />
            </Button>
          </div>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <SearchInput
            className="bg-bg-default! border-border-default w-full rounded-xl border md:max-w-md md:flex-1"
            placeholder="Search by name, admission no. or parent"
            value={searchQuery}
            onChange={evt => {
              handleSearch(evt.target.value);
            }}
          />
        </div>

        {isActionsOpen && (
          <MobileDrawer open={isActionsOpen} setIsOpen={setIsActionsOpen} title="Actions">
            <div className="flex flex-col gap-2 px-3 py-4">
              <PermissionCheck permissionUtility={canManageStudentParentRecords}>
                <Button
                  onClick={() => router.push(POSSIBLE_DUPLICATES_PATH)}
                  className="bg-bg-state-secondary border-border-darker text-text-default h-8 justify-start gap-2 text-sm font-medium"
                >
                  <FileCopy fill="var(--color-icon-default-muted)" className="size-4" />
                  <span>Duplicate students</span>
                </Button>
                <Button
                  onClick={() => setOpenExportFilter(true)}
                  className="bg-bg-state-secondary border-border-darker text-text-default h-8 justify-start gap-2 text-sm font-medium"
                >
                  <ShareBox fill="var(--color-icon-default-muted)" className="size-4" />
                  <span>Export</span>
                </Button>
              </PermissionCheck>
              {hasActiveSubscription && (
                <PermissionCheck permissionUtility={canManageStudentParentRecords}>
                  <Button
                    onClick={() => router.push(`student-and-parent-record/upload-students`)}
                    className="bg-bg-state-secondary border-border-darker text-text-default h-8 justify-start gap-2 text-sm font-medium"
                  >
                    <Import fill="var(--color-icon-default-muted)" className="size-4" />
                    <span>Import</span>
                  </Button>
                </PermissionCheck>
              )}
            </div>
          </MobileDrawer>
        )}

        <ActiveSearch search={searchQuery} onClear={() => handleSearch("")} />

        {/* Row manipulation */}
        {selectedRows.length > 0 && (
          <div className="mb-4 hidden items-center gap-1 md:flex">
            <div className="bg-bg-state-soft text-text-default flex h-7 items-center justify-center gap-1 rounded-md px-2.5 text-sm font-medium">
              <span> {selectedRows.length}</span>
              <span>Selected Item{selectedRows.length !== 1 && "s"}</span>
            </div>

            <PermissionCheck permissionUtility={canManageStudentParentRecords}>
              <Button
                onClick={() => {
                  setOpenWithdraw(true);
                  setStudentIdsToWithdraw(selectedRows.map(row => row.id));
                }}
                className="bg-bg-state-secondary border-border-darker text-text-default h-7 border px-2.5 text-sm font-medium"
              >
                <span>Withdraw student{selectedRows.length !== 1 && "s"}</span>
              </Button>

              <Button
                onClick={() => {
                  setOpenDelete(true);
                  setStudentIdsToDelete(selectedRows.map(row => row.id));
                }}
                className="bg-bg-state-secondary border-border-darker text-text-default h-7 border px-2.5 text-sm font-medium"
              >
                <span>Delete Student{selectedRows.length !== 1 && "s"}</span>
              </Button>
            </PermissionCheck>
          </div>
        )}

        {isError && (
          <div className="flex h-80 items-center justify-center">
            <ErrorComponent title="Couldn't load students" {...getErrorStateProps(error)} />
          </div>
        )}
        {loadingStudents && <Skeleton className="bg-bg-input-soft h-100 w-full" />}

        {!loadingStudents && !isError && students.length === 0 && (
          <div className="flex h-80 items-center justify-center">
            {debouncedSearchQuery.trim() ? (
              <ErrorComponent
                title="No student found"
                description={`No student matches “${debouncedSearchQuery.trim()}”. Check the spelling or clear the search.`}
                buttonText="Clear search"
                onClick={() => handleSearch("")}
              />
            ) : Object.values(filter).some(Boolean) ? (
              <ErrorComponent title="No student found" description="No student matches the filters you picked." />
            ) : (
              <ErrorComponent
                title="No Students"
                description="No student has been added yet"
                {...(hasActiveSubscription && { buttonText: "Add a student", url: "/staff/student-and-parent-record/add-student" })}
              />
            )}
          </div>
        )}

        {!loadingStudents && !isError && students.length > 0 && (
          <div>
            <div className="hidden md:block">
              <DataTable
                columns={tableColumns}
                data={dataForDesktop}
                totalCount={data?.pages[0].totalElements}
                page={page}
                setCurrentPage={setPage}
                pageSize={pageSize}
                clickHandler={row => {
                  router.push(`/staff/student-and-parent-record/students/${row.original.id}`);
                }}
                rowSelection={rowSelection}
                setRowSelection={setRowSelection}
                onSelectRows={setSelectedRows}
                loadingContent={isFetchingNextPage}
                showPagination={false}
                headerBg
                classNames={{ tableWrapper: "rounded-xl", tableHeadCell: "h-11", tableBodyCell: "py-3" }}
              />
              <RecordPagination
                page={page}
                pageSize={pageSize}
                totalCount={data?.pages[0].totalElements ?? 0}
                pageCount={dataForDesktop.length}
                onPageChange={setPage}
                noun="students"
              />
            </div>

            <div className="flex flex-col justify-center gap-4 md:hidden">
              <div className="flex flex-col gap-4">
                {students.map((student: Student) => (
                  <MobileCard key={student.id} student={student} />
                ))}

                {hasNextPage && (
                  <Button onClick={() => fetchNextPage()} className="bg-bg-state-soft text-text-subtle w-fit self-center px-10">
                    Load More
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
