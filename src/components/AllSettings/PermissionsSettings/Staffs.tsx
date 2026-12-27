import { Import, ShareBox } from "@digenty/icons";
import { Branch, BranchWithClassLevels, Staff } from "@/api/types";
import { DataTable } from "@/components/DataTable";
import { ErrorComponent } from "@/components/Error/ErrorComponent";

import { MobileDrawer } from "@/components/MobileDrawer";
import { SearchInput } from "@/components/SearchInput";
import { toast } from "@/components/Toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useDeactivateStaff, useGetStaffs } from "@/hooks/queryHooks/useStaff";
import useDebounce from "@/hooks/useDebounce";
import { useIsMobile } from "@/hooks/useIsMobile";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageSettings } from "@/lib/permissions/settings";
import { useStaffStore } from "@/store/staff";
import { Ellipsis, PlusIcon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { usePersistedLoad, usePersistValue } from "@/hooks/usePersistedState";
import { SettingPermissionModalExport } from "./SettingPermissionModalExport";
import { DeactivateStaffModal } from "./StaffDetails/DeactivateStaffModal";
import { MakeBranchAdminModal } from "./StaffMutation/MakeBranchAdminModal";
import { StaffMobileCard } from "./StaffMobileCard";
import { StaffColumns } from "./StaffTableColumns";
import { getApiErrorMessage } from "@/lib/apiError";

export type StaffProps = {
  id: number;
  staffName: string;
  role: string;
  email: string;
  status: string;
  branch: string;
  lastLogin: string;
};

type SavedView = { page: number; searchQuery: string; branchSelected?: Branch };

const STORAGE_KEY = "settings:staffs-view";

// Wait for the saved view to be read before mounting, so the first fetch already uses the restored filters.
export const Staffs = () => {
  const { loaded, value } = usePersistedLoad<SavedView>(STORAGE_KEY);
  if (!loaded) return <Skeleton className="h-96 w-full rounded-2xl" />;
  return <StaffsView saved={value} />;
};

const StaffsView = ({ saved }: { saved?: SavedView }) => {
  const [page, setPage] = useState(saved?.page ?? 1);
  const isMobile = useIsMobile();
  const router = useRouter();
  const [openExport, setOpenExport] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);
  const [openAddAdmin, setOpenAddAdmin] = useState(false);
  const [openActions, setOpenAction] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>(saved?.searchQuery ?? "");
  const [branchSelected, setBranchSelected] = useState<Branch | undefined>(saved?.branchSelected);
  const view = useMemo(() => ({ page, searchQuery, branchSelected }), [page, searchQuery, branchSelected]);
  usePersistValue(STORAGE_KEY, view);
  const [rowSelection, setRowSelection] = useState({});
  const [selectedRows, setSelectedRows] = useState<Staff[]>([]);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const pageSize = 15;

  const { openDeactivation, setOpenDeactivation, staffIdToDeactivate } = useStaffStore();

  const { data: branches, isPending: loadingBranches } = useGetBranches();
  const { mutate, isPending: deactivating } = useDeactivateStaff(staffIdToDeactivate);
  const { data, isPending, isError, hasNextPage, fetchNextPage } = useGetStaffs({
    limit: pageSize,
    branchId: branchSelected?.id,
    search: debouncedSearchQuery,
  });
  const staff = data?.pages.flatMap(page => page.content) ?? [];

  const deactivateStaff = () => {
    mutate(undefined, {
      onSuccess: () => {
        setOpenDeactivation(false);
        toast({
          title: "Operation successful",
          description: "Staff has been deactivated successfully",
          type: "success",
        });
      },
      onError: error => {
        toast({
          title: "Failed to deactivate staff",
          description: getApiErrorMessage(error, "Something went wrong in deactivating staff"),
          type: "error",
        });
      },
    });
  };

  useEffect(() => {
    // Make sure that page is fetched
    if (page > (data?.pages.length ?? 0)) {
      fetchNextPage();
    }
  }, [page, data?.pages.length, fetchNextPage]);

  const dataForDesktop = data?.pages[page - 1]?.content ?? [];

  return (
    <div className="border-border-default bg-bg-default shadow-light rounded-2xl border p-4 md:p-6">
      {openExport && branches && (
        <SettingPermissionModalExport
          open={openExport}
          setOpen={setOpenExport}
          branches={branches.data}
          branchSelected={branchSelected}
          setBranchSelected={setBranchSelected}
          loadingBranches={loadingBranches}
          filteredCount={data?.pages[0].totalElements}
        />
      )}

      {openDeactivation && (
        <DeactivateStaffModal open={openDeactivation} setOpen={setOpenDeactivation} deactivateStaff={deactivateStaff} deactivating={deactivating} />
      )}

      <MakeBranchAdminModal />

      <div className="mb-4">
        <h2 className="text-lg font-semibold md:text-xl">
          Staff {data?.pages[0]?.totalElements !== undefined && <span className="text-text-muted font-normal">{data.pages[0].totalElements}</span>}
        </h2>
        <p className="text-text-muted text-sm">People who can sign in to your school.</p>
      </div>

      <div className="flex flex-col gap-3 pb-4 md:flex-row md:items-center md:justify-between md:gap-3">
        <div className="flex items-center gap-2">
          <SearchInput
            className="bg-bg-default! border-border-default h-10 rounded-xl border md:w-72"
            value={searchQuery}
            onChange={evt => {
              setSearchQuery(evt.target.value);
            }}
          />

          {loadingBranches || !branches ? (
            <Skeleton className="h-10 w-24 rounded-xl" />
          ) : (
            <DropdownMenu open={openFilter} onOpenChange={setOpenFilter}>
              <DropdownMenuTrigger asChild>
                <Badge className="border-border-default bg-bg-default text-text-default hidden h-10 cursor-pointer items-center rounded-xl border px-3 text-sm font-medium md:flex">
                  <Image src="/icons/open-filter-modal.svg" alt="filter icon" width={20} height={20} className="size-7 p-1.5" />
                  {branchSelected?.name || "Branch"}
                </Badge>
              </DropdownMenuTrigger>

              <DropdownMenuContent className="bg-bg-card border-border-default text-text-default hidden w-48 py-1 shadow-sm md:block">
                <DropdownMenuItem
                  className="hover:bg-bg-state-ghost-hover! flex w-full cursor-pointer items-center gap-2 rounded-md p-2 text-sm"
                  onClick={() => setBranchSelected(undefined)}
                >
                  <span className="text-text-default font-normal">All</span>
                </DropdownMenuItem>
                {branches.data?.map((branch: BranchWithClassLevels) => (
                  <DropdownMenuItem
                    key={branch.branch.id}
                    className="hover:bg-bg-state-ghost-hover! flex w-full cursor-pointer items-center gap-2 rounded-md p-2 text-sm"
                    onClick={() => setBranchSelected(branch.branch)}
                  >
                    <span className="text-text-default font-normal">{branch.branch.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <div className="flex items-center justify-between gap-1">
          <Button onClick={() => setOpenFilter(true)} className="bg-bg-default border-border-default block size-10 rounded-xl border p-2.5 md:hidden">
            <Image src="/icons/open-filter-modal.svg" alt="filter icon" width={20} height={20} />
          </Button>

          <PermissionCheck permissionUtility={canManageSettings}>
            <Button
              onClick={() => setOpenExport(true)}
              className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! hidden h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium md:flex"
            >
              <ShareBox fill="var(--color-icon-default-muted)" /> Export
            </Button>
          </PermissionCheck>

          <PermissionCheck permissionUtility={canManageSettings}>
            <Button
              onClick={() => router.push("/staff/settings/permissions/upload-staff")}
              className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! hidden h-10 gap-2 rounded-xl border px-4 text-sm font-medium md:flex"
            >
              <Import fill="var(--color-icon-default-muted)" className="size-[15px]" />
              <span className="text-text-default font-medium">Import</span>
            </Button>
          </PermissionCheck>

          <div className="flex items-center gap-1">
            <PermissionCheck permissionUtility={canManageSettings}>
              <Button
                onClick={() => router.push("/staff/settings/permissions/add-staff")}
                className="flex h-10 items-center gap-1 rounded-xl bg-[#FFB8E8]! px-4 text-sm font-medium text-[#1c1b29]! hover:bg-[#ffa6e2]!"
              >
                <PlusIcon className="size-4" />
                Add Staff
              </Button>
            </PermissionCheck>

            <Button
              onClick={() => setOpenAction(true)}
              className="bg-bg-default border-border-default text-text-muted flex size-10 cursor-pointer rounded-xl border p-0! text-center focus-visible:ring-0! md:hidden"
            >
              <Ellipsis className="size-5" />
            </Button>
          </div>
        </div>

        {openActions && (
          <MobileDrawer open={openActions} setIsOpen={setOpenAction} title="Actions">
            <div className="flex w-full flex-col gap-4 px-3 py-4">
              <PermissionCheck permissionUtility={canManageSettings}>
                <div className="flex flex-col items-center gap-2" onClick={() => setOpenExport(true)}>
                  <div className="text-text-default hover:bg-bg-state-ghost-hover border-border-darker flex w-full items-center justify-center gap-2 rounded-md border p-2 text-sm">
                    <ShareBox className="size-4" fill="var(--color-icon-default-muted)" />
                    Export
                  </div>
                </div>
              </PermissionCheck>

              <PermissionCheck permissionUtility={canManageSettings}>
                <div className="flex flex-col items-center gap-2" onClick={() => router.push("/staff/settings/permissions/upload-staff")}>
                  <div className="text-text-default hover:bg-bg-state-ghost-hover border-border-darker flex w-full items-center justify-center gap-2 rounded-md border p-2 text-sm">
                    <Import className="size-4" fill="var(--color-icon-default-muted)" />
                    Import
                  </div>
                </div>
              </PermissionCheck>
            </div>
          </MobileDrawer>
        )}

        {isMobile && branches && (
          <MobileDrawer open={openFilter} setIsOpen={setOpenFilter} title="Select Branch">
            <div className="flex w-full flex-col gap-2 px-6 py-4">
              {branches.data?.map((branch: BranchWithClassLevels) => (
                <div key={branch.branch.id} className="flex flex-col items-center gap-2">
                  <div role="button" onClick={() => setBranchSelected(branch.branch)} className="flex w-full items-center gap-2 p-2 text-sm">
                    <span className="text-text-default font-normal">{branch.branch.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </MobileDrawer>
        )}
      </div>

      {isError && (
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent
            title="Couldn't load staff"
            description="This is our problem, we are looking into it so as to serve you better"
            buttonText="Retry"
            retryFailed
          />
        </div>
      )}
      {isPending && <Skeleton className="h-100 w-full rounded-2xl" />}

      {!isPending && !isError && staff.length === 0 && (
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent
            title="No Staff"
            description="No staff has been added yet"
            buttonText="Add a staff"
            url="/staff/settings/permissions/add-staff"
          />
        </div>
      )}

      {!isPending && !isError && staff.length > 0 && (
        <div>
          <div className="border-border-default bg-bg-default shadow-light hidden overflow-hidden rounded-2xl border p-3 md:block md:p-4">
            <DataTable
              columns={StaffColumns}
              data={dataForDesktop}
              totalCount={data?.pages[0].totalElements}
              page={page}
              setCurrentPage={setPage}
              pageSize={pageSize}
              clickHandler={() => {}}
              showPagination={true}
              rowSelection={rowSelection}
              setRowSelection={setRowSelection}
              onSelectRows={setSelectedRows}
            />
          </div>

          <div className="flex flex-col gap-4 md:hidden">
            {staff.map((staff: Staff) => {
              return <StaffMobileCard key={staff.staffId} staff={staff} />;
            })}

            {hasNextPage && (
              <Button
                onClick={() => fetchNextPage()}
                className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 w-fit self-center rounded-xl border px-4 px-10 text-sm font-medium"
              >
                Load More
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
