"use client";
import { PageSkeleton } from "@/components/PageSkeleton";
import { DeleteBin, Import, Mail, ShareBox, WarningIcon } from "@digenty/icons";
import { Arm, Branch, BranchWithClassLevels, ClassType, Department, Parent } from "@/api/types";
import { DataTable } from "@/components/DataTable";
import { useHasActiveSubscription } from "@/hooks/queryHooks/useSubscription";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { getErrorStateProps, getApiErrorReason } from "@/lib/apiError";

import { MobileDrawer } from "@/components/MobileDrawer";
import { Modal } from "@/components/Modal";
import { SearchInput } from "@/components/SearchInput";
import { StudentsStatus } from "@/components/StudentAndParent/types";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DialogDescription } from "@/components/ui/dialog";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetClasses } from "@/hooks/queryHooks/useClass";
import { useDeleteParents, useExportParents, useGetParents, useParentInviteStatus, useParentInviteStatusTotals } from "@/hooks/queryHooks/useParent";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import useDebounce from "@/hooks/useDebounce";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { useParentStore } from "@/store/useParentStore";
import { Clock, Link2, MoreHorizontal, PlusIcon, Send, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { usePersistedLoad, usePersistValue } from "@/hooks/usePersistedState";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { PastelCard, PastelCards } from "@/components/PastelCard";
import { RECORD_FILTERS_SLOT_ID } from "../constants";
import { RecordPagination } from "../RecordPagination";
import { RecordFilters, RecordHeader } from "../RecordHeader";
import { ActiveSearch } from "../ActiveSearch";
import { TableExportFilter } from "../TableExportFilter";
import { parentColumns } from "./ParentColumns";
import { ParentsMobileCard } from "./ParentMobileCard";
import { describeChildrenAfterParentDelete, describePeople } from "../deleteCopy";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageStudentParentRecords } from "@/lib/permissions/students-and-parents";
import { SendLoginDetailsModal } from "./SendLoginDetailsModal";
import { SignupLinkDialog } from "../SignupLink";

const outlineButton = "bg-bg-state-secondary border-border-darker text-text-default h-10 gap-2 rounded-xl border px-3.5! text-sm font-medium";

type SavedView<F> = { page: number; searchQuery: string; filter: F };

type ViewFilter = {
  branchSelected?: Branch;
  classSelected?: ClassType;
};

const STORAGE_KEY = "student-parent-record:parents-view";

// Wait for the saved view to be read before mounting, so the first fetch already uses the restored filters.
export const ParentsTable = () => {
  const { loaded, value } = usePersistedLoad<SavedView<ViewFilter>>(STORAGE_KEY);
  if (!loaded) return <PageSkeleton embedded />;
  return <ParentsView saved={value} />;
};

const ParentsView = ({ saved }: { saved?: SavedView<ViewFilter> }) => {
  const hasActiveSubscription = useHasActiveSubscription();
  const router = useRouter();
  const isMobile = useIsMobile();
  const { permissions, branchIds, isMain, isAdmin, adminBranchIds } = useLoggedInUser();
  const canManage = canManageStudentParentRecords(permissions);
  const tableColumns = canManage ? parentColumns : parentColumns.filter(column => column.id !== "actions");
  const userBranchIds = useMemo(() => branchIds ?? [], [branchIds]);
  const hasFullAccess = isMain || isAdmin || (adminBranchIds?.length ?? 0) > 0;
  const isBranchRestricted = !hasFullAccess && userBranchIds.length > 0;
  const restrictedBranchId = isBranchRestricted ? userBranchIds[0] : undefined;
  const { openDelete, setOpenDelete, parentIds, setParentIds } = useParentStore();
  useBreadcrumb([
    { label: "Student & Parent Record", url: "/staff/student-and-parent-record" },
    { label: "Parents", url: `/staff/student-and-parent-record?tab=Parents` },
  ]);

  const [page, setPage] = useState(saved?.page ?? 1);
  // The branch / class filters render in the page's top row (next to the signup link), outside this component.
  const [filtersSlot, setFiltersSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setFiltersSlot(document.getElementById(RECORD_FILTERS_SLOT_ID)), []);
  const [isChecked, setIsChecked] = useState(false);
  const [openExportFilter, setOpenExportFilter] = useState(false);
  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [openSendLoginDetails, setOpenSendLoginDetails] = useState(false);
  const [openSignupLink, setOpenSignupLink] = useState(false);
  const [rowSelection, setRowSelection] = useState({});
  const [selectedRows, setSelectedRows] = useState<Parent[]>([]);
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
    isPending: loadingParents,
    isError,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useGetParents({
    limit: pageSize,
    branchId: effectiveBranchId,
    search: debouncedSearchQuery,
  });
  const { data: branches, isPending: loadingBranches } = useGetBranches();

  // The list endpoint can leave out the branch name that the profile has, so look it up (or use the branch the list is filtered by).
  const withBranchName = (parent: Parent): Parent => ({
    ...parent,
    branch:
      parent.branch ||
      branches?.data?.find((b: BranchWithClassLevels) => b.branch.id === parent.branchId)?.branch.name ||
      filter.branchSelected?.name ||
      "",
  });
  const parents: Parent[] = (data?.pages.flatMap(page => page.content) ?? []).map(withBranchName);

  // The card counts every parent, so a search must not change it. Same query (and cache entry) as the list when nothing is searched.
  const {
    data: allParents,
    isPending: loadingTotal,
    isError: totalFailed,
  } = useGetParents({ limit: pageSize, branchId: effectiveBranchId, search: "" });
  const totalParents = allParents?.pages[0]?.totalElements;

  const parentsToDelete = parents.filter(parent => parentIds.includes(parent.id));

  const branchInvites = useParentInviteStatus({ branchId: effectiveBranchId, enabled: canManage });
  const allBranchInvites = useParentInviteStatusTotals({
    branchIds: branches?.data?.map((b: BranchWithClassLevels) => b.branch.id) ?? [],
    enabled: canManage && !effectiveBranchId,
  });
  const { data: inviteStatus, isError: invitesFailed } = effectiveBranchId ? branchInvites : allBranchInvites;
  const loadingInvites = effectiveBranchId ? branchInvites.isPending : loadingBranches || allBranchInvites.isPending;
  const { data: classes, isPending: loadingClasses } = useGetClasses();

  const exportBranches = useMemo(() => {
    if (!branches || !isBranchRestricted) return branches;
    return { data: branches.data.filter((b: BranchWithClassLevels) => userBranchIds.includes(b.branch.id)) };
  }, [branches, isBranchRestricted, userBranchIds]);

  const { mutate, isPending: exporting } = useExportParents({
    branchId: effectiveBranchId,
  });

  const { mutate: deleteParents, isPending: deleting } = useDeleteParents(parentIds);

  const exportStudents = async () => {
    await mutate(undefined, {
      onSuccess: () => {
        toast({
          title: "Exporting Parents...",
          type: "success",
        });
        setOpenExportFilter(false);
      },
      onError: error => {
        setOpenExportFilter(false);
        toast({
          title: "Could not export parents",
          description: getApiErrorReason(error),
          type: "error",
        });
      },
    });
  };

  const handleDeletion = () => {
    deleteParents(undefined, {
      onSuccess: data => {
        toast({
          title: "Successfully deleted parents",
          description: data.data.message,
          type: "success",
        });
        toggleDelete(false);
        setParentIds([]);
      },
      onError: error => {
        toast({
          title: "Could not delete selected parents",
          description: getApiErrorReason(error),
          type: "error",
        });
        toggleDelete(false);
        setParentIds([]);
      },
    });
  };

  const handleFilterChange = (
    filter: string,
    value: Branch | ClassType | Department | Arm | { value: StudentsStatus; label: string } | undefined,
  ) => {
    setFilter(prev => ({ ...prev, [filter]: value }));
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

  useEffect(() => {
    // Make sure that page is fetched
    if (page > (data?.pages.length ?? 0)) {
      fetchNextPage();
    }
  }, [page, data?.pages.length, fetchNextPage]);

  const dataForDesktop: Parent[] = (data?.pages[page - 1]?.content ?? []).map(withBranchName);

  const toggleDelete = (isOpen: boolean) => {
    setOpenDelete(isOpen);
    if (!isOpen) setIsChecked(false);
  };

  return (
    <div className="space-y-4.5 px-4 py-6 md:space-y-6 md:px-8">
      {openExportFilter && (
        <Modal
          open={openExportFilter}
          setOpen={setOpenExportFilter}
          title={
            <span className="flex items-center gap-2">
              <span className="bg-bg-state-soft flex size-8 items-center justify-center rounded-full">
                {exporting ? <Spinner /> : <ShareBox fill="var(--color-icon-default-subtle)" className="size-4" />}
              </span>
              <span>Export Parents</span>
            </span>
          }
          ActionButton={
            <Button
              onClick={() => exportStudents()}
              className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default h-7 px-2 py-1"
            >
              {exporting ? <Spinner className="text-text-white-default" /> : <ShareBox fill="var(--color-icon-white-default)" className="size-4" />}
              <span className="text-sm font-medium">Export Parents</span>
            </Button>
          }
        >
          <TableExportFilter
            tab="Parents"
            filter={filter}
            onFilterChange={handleFilterChange}
            branches={exportBranches}
            loadingBranches={loadingBranches}
            filteredCount={data?.pages[0].totalElements}
          />
        </Modal>
      )}

      <SignupLinkDialog open={openSignupLink} setOpen={setOpenSignupLink} />

      {openSendLoginDetails && (
        <SendLoginDetailsModal
          open={openSendLoginDetails}
          setOpen={setOpenSendLoginDetails}
          branchId={effectiveBranchId}
          requireConfirmation
          laterLabel="Cancel"
          description="Parents do not receive their login details automatically. Send them to every parent in this branch who has not received theirs yet."
        />
      )}

      {/* Delete open modal */}
      <Modal
        open={openDelete}
        setOpen={toggleDelete}
        title={parentIds.length > 1 ? "Delete Parents?" : "Delete Parent?"}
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
            {parentIds.length > 1 ? "Delete Parents" : "Delete Parent"}
          </Button>
        }
      >
        <div className="space-y-5 px-6 py-5">
          <DialogDescription className="text-text-subtle text-sm font-normal">
            Are you sure you want to permanently delete{" "}
            <span className="text-text-default font-medium">{describePeople(parentsToDelete, parentIds.length, "parent")}</span>?
          </DialogDescription>

          <div className="bg-bg-basic-orange-subtle border-border-default text-text-subtle shadow-light flex items-center gap-3 rounded-sm border px-2.5 py-2.5 text-sm font-normal">
            <WarningIcon />
            <p>{describeChildrenAfterParentDelete(parentsToDelete.flatMap(parent => parent.linkedStudents ?? []))}</p>
          </div>

          <div className="flex items-center gap-3">
            <Checkbox id="terms" checked={isChecked} onCheckedChange={(checked: boolean) => setIsChecked(checked)} />
            <label htmlFor="terms" className="text-text-subtle text-sm font-normal">
              I understand that this is permanent and cannot be undone.
            </label>
          </div>
        </div>
      </Modal>

      {isMobile && (
        <MobileDrawer open={openExportFilter} setIsOpen={setOpenExportFilter} title="Export Parents">
          <TableExportFilter
            tab="Parents"
            filter={filter}
            onFilterChange={handleFilterChange}
            branches={exportBranches}
            loadingBranches={loadingBranches}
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
                <span className="text-sm font-medium">Export Parents</span>
              </Button>
            </div>
          </DrawerFooter>
        </MobileDrawer>
      )}

      {filtersSlot &&
        createPortal(
          <RecordFilters
            tab="Parents"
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
        tab="Parents"
        title="Parent Records"
        breadcrumb="Records / Parents"
        showDesktopFilters={false}
        filter={filter}
        onFilterChange={handleFilterChange}
        branches={branches}
        loadingBranches={loadingBranches}
        classes={classes}
        loadingClasses={loadingClasses}
        totalParents={totalParents}
      />

      <PermissionCheck permissionUtility={canManageStudentParentRecords}>
        <PastelCards className="lg:grid-cols-3">
          <PastelCard
            tone="pink"
            title="Total Parents"
            icon={<Users />}
            value={(totalParents ?? 0).toLocaleString()}
            loading={loadingTotal}
            error={totalFailed && !allParents}
            footer="All records"
          />
          <PastelCard
            tone="yellow"
            title="Login details sent"
            icon={<Send />}
            value={inviteStatus ? inviteStatus.invited.toLocaleString() : "—"}
            loading={loadingInvites}
            error={invitesFailed && !inviteStatus}
            footer={effectiveBranchId ? "Active parents in this branch" : "Active parents in all branches"}
            badge={
              inviteStatus && inviteStatus.totalActive > 0
                ? { label: `${((inviteStatus.invited / inviteStatus.totalActive) * 100).toFixed(1)}%` }
                : undefined
            }
          />
          <PastelCard
            tone="blue"
            title="Awaiting login details"
            icon={<Clock />}
            className="col-span-2 lg:col-span-1"
            value={inviteStatus ? inviteStatus.pending.toLocaleString() : "—"}
            loading={loadingInvites}
            error={invitesFailed && !inviteStatus}
            footer={effectiveBranchId ? "Not yet invited" : "Not yet invited, all branches"}
          />
        </PastelCards>
      </PermissionCheck>

      <div className="border-border-default bg-bg-default shadow-light space-y-4 rounded-2xl border p-3 md:p-5">
        {/* Search and actions */}
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <SearchInput
            className="bg-bg-default! border-border-default w-full rounded-xl border md:max-w-md md:flex-1"
            placeholder="Search by name, email or phone"
            value={searchQuery}
            onChange={evt => {
              handleSearch(evt.target.value);
            }}
          />

          <div className="flex items-center justify-between gap-2">
            <PermissionCheck permissionUtility={canManageStudentParentRecords}>
              <Button onClick={() => setOpenSendLoginDetails(true)} className={cn(outlineButton, "hidden md:flex")}>
                <Mail fill="var(--color-icon-default-muted)" className="size-4" />
                Send Login Details
              </Button>
              {hasActiveSubscription && (
                <Button onClick={() => router.push(`student-and-parent-record/upload-parents`)} className={cn(outlineButton, "hidden md:flex")}>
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
                  onClick={() => router.push("student-and-parent-record/add-parent")}
                  className="h-10 gap-2 rounded-xl bg-[#FFB8E8] px-4 text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]!"
                >
                  Add Parent
                  <PlusIcon className="size-4" />
                </Button>
              )}
            </PermissionCheck>

            <Button onClick={() => setIsActionsOpen(true)} className="bg-bg-state-soft flex h-10 rounded-xl px-2! md:hidden">
              <MoreHorizontal className="text-icon-default-subtle size-4" />
            </Button>
          </div>
        </div>

        {isActionsOpen && (
          <MobileDrawer open={isActionsOpen} setIsOpen={setIsActionsOpen} title="Actions">
            <div className="flex flex-col gap-2 px-3 py-4">
              <PermissionCheck permissionUtility={canManageStudentParentRecords}>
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
                    onClick={() => router.push(`student-and-parent-record/upload-parents`)}
                    className="bg-bg-state-secondary border-border-darker text-text-default h-8 justify-start gap-2 text-sm font-medium"
                  >
                    <Import fill="var(--color-icon-default-muted)" className="size-4" />
                    <span>Import</span>
                  </Button>
                </PermissionCheck>
              )}
              <PermissionCheck permissionUtility={canManageStudentParentRecords}>
                <Button
                  onClick={() => {
                    setIsActionsOpen(false);
                    setOpenSendLoginDetails(true);
                  }}
                  className="bg-bg-state-secondary border-border-darker text-text-default h-8 justify-start gap-2 text-sm font-medium"
                >
                  <Mail fill="var(--color-icon-default-muted)" className="size-4" />
                  <span>Send Login Details</span>
                </Button>
                {hasFullAccess && (
                  <Button
                    onClick={() => {
                      setIsActionsOpen(false);
                      setOpenSignupLink(true);
                    }}
                    className="bg-bg-state-secondary border-border-darker text-text-default h-8 justify-start gap-2 text-sm font-medium"
                  >
                    <Link2 className="size-4" />
                    <span>Parent signup link</span>
                  </Button>
                )}
              </PermissionCheck>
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
                  setOpenDelete(true);
                  setParentIds(selectedRows.map(row => row.id));
                }}
                className="bg-bg-state-secondary border-border-darker text-text-default h-7 border px-2.5 text-sm font-medium"
              >
                <DeleteBin fill="var(--color-bg-basic-red-accent)" className="size-4" />
                <span>Delete Parent{selectedRows.length !== 1 && "s"}</span>
              </Button>
            </PermissionCheck>
          </div>
        )}

        {isError && (
          <div className="flex h-80 items-center justify-center">
            <ErrorComponent title="Couldn't load parents" {...getErrorStateProps(error)} />
          </div>
        )}

        {loadingParents && !isError && <Skeleton className="bg-bg-input-soft hidden h-100 w-full md:block" />}

        {parents.length === 0 && !loadingParents && !isError && (
          <div className="flex h-80 items-center justify-center">
            {debouncedSearchQuery.trim() ? (
              <ErrorComponent
                title="No parent found"
                description={`No parent matches “${debouncedSearchQuery.trim()}”. Check the spelling or clear the search.`}
                buttonText="Clear search"
                onClick={() => handleSearch("")}
              />
            ) : filter.branchSelected ? (
              <ErrorComponent title="No parent found" description="No parent is in the branch you picked." />
            ) : (
              <ErrorComponent
                title="No Parents"
                description="No parent has been added yet"
                {...(hasActiveSubscription && { buttonText: "Add a parent", url: "/staff/student-and-parent-record/add-parent" })}
              />
            )}
          </div>
        )}

        {!loadingParents && !isError && parents.length > 0 && (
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
                  router.push(`/staff/student-and-parent-record/parents/${row.original.id}`);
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
                noun="parents"
              />
            </div>

            <div className="flex flex-col justify-center gap-4 md:hidden">
              <div className="flex flex-col gap-4">
                {parents.map((parent: Parent) => (
                  <ParentsMobileCard key={parent.id} parent={parent} />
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
