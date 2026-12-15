"use client";

import { DeleteBin, Edit, ShareBox } from "@digenty/icons";
import React, { useState } from "react";

import { Button } from "@/components/ui/button";
import { Ellipsis, PlusIcon } from "lucide-react";
import { MobileDrawer } from "@/components/MobileDrawer";

import { useRouter } from "next/navigation";

import { SearchInput } from "@/components/SearchInput";
import { Badge } from "@/components/ui/badge";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useIsMobile } from "@/hooks/useIsMobile";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageSettings } from "@/lib/permissions/settings";
import Image from "next/image";

import { StaffShell } from "../StaffShell";
import { StaffProps } from "../Staffs";

// import { StaffList } from "..";

export const SubjectTeachers = () => {
  const [page, setPage] = useState(1);
  const [rowSelection, setRowSelection] = useState({});
  const [isOpen, setIsOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);
  const [selectedRows, setSelectedRows] = useState<StaffProps[]>([]);
  const isMobile = useIsMobile();
  const router = useRouter();
  const [openExport, setOpenExport] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);
  const [openAction, setOpenAction] = useState(false);
  const filterBranch = [
    {
      branch: "Lawanson",
    },
    {
      branch: "Ilasamaja",
    },
  ];
  const pageSize = 7;

  return (
    <StaffShell title="Subject teachers" subtitle="Staff who teach subjects, and the classes they teach them in.">
      {/* {openExport && <SettingPermissionModalExport open={openExport} setOpen={setOpenExport} />} */}

      <section className="border-border-default bg-bg-default shadow-light flex flex-col gap-4 rounded-2xl border p-4 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h2 className="text-text-default text-lg font-semibold md:text-xl">Subject teachers</h2>

          <PermissionCheck permissionUtility={canManageSettings}>
            <div className="flex gap-2">
              <Button className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! hidden h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium md:flex">
                <DeleteBin fill="var(--color-icon-default-muted)" /> Delete
              </Button>
              <Button className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! hidden h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium md:flex">
                <Edit fill="var(--color-icon-default-muted)" /> Edit
              </Button>
            </div>
          </PermissionCheck>
        </div>
        {/*  */}
        <div className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between md:gap-0">
          <div className="flex items-center gap-2">
            <SearchInput className="bg-bg-default! border-border-default h-10 rounded-xl border text-sm md:w-72" />

            <DropdownMenu open={openFilter} onOpenChange={setOpenFilter}>
              <DropdownMenuTrigger asChild>
                <Badge className="border-border-default bg-bg-default text-text-default hidden h-10 cursor-pointer items-center rounded-xl border px-3 text-sm font-medium md:flex">
                  <Image src="/staff/icons/open-filter-modal.svg" alt="filter icon" width={20} height={20} className="size-7 p-1.5" />
                  Status
                </Badge>
              </DropdownMenuTrigger>

              <DropdownMenuContent className="bg-bg-card border-border-default text-text-default hidden w-48 py-2.5 shadow-sm md:block">
                <div className="flex flex-col gap-1 px-1 py-2">
                  {filterBranch.map((br, i) => (
                    <div key={i} className="hover:bg-bg-state-ghost-hover flex w-full cursor-pointer items-center gap-2 rounded-md p-2 text-sm">
                      <span className="text-text-default font-normal">{br.branch}</span>
                    </div>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center justify-between gap-1">
            <Button
              onClick={() => setOpenFilter(true)}
              className="bg-bg-default border-border-default block size-10 rounded-xl border p-2.5 md:hidden"
            >
              <Image src="/staff/icons/open-filter-modal.svg" alt="filter icon" width={20} height={20} />
            </Button>

            <PermissionCheck permissionUtility={canManageSettings}>
              <Button
                onClick={() => setOpenExport(true)}
                className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! hidden h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium md:flex"
              >
                <ShareBox fill="var(--color-icon-default-muted)" /> Export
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

          {openAction && (
            <MobileDrawer open={openAction} setIsOpen={setOpenAction} title="Actions">
              <div className="flex w-full flex-col gap-4 px-3 py-4">
                <PermissionCheck permissionUtility={canManageSettings}>
                  <div className="flex flex-col items-center gap-2" onClick={() => setOpenExport(true)}>
                    <div className="text-text-default hover:bg-bg-state-ghost-hover border-border-default flex w-full items-center justify-center gap-2 rounded-xl border p-2 text-sm">
                      <ShareBox className="size-4" fill="var(--color-icon-default-muted)" />
                      Export
                    </div>
                  </div>
                </PermissionCheck>
              </div>
            </MobileDrawer>
          )}

          {isMobile && (
            <MobileDrawer open={openFilter} setIsOpen={setOpenFilter} title="Filter">
              <div className="flex w-full flex-col gap-2 px-6 py-4">
                {filterBranch.map((br, i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div className="flex w-full items-center gap-2 p-2 text-sm">
                      <span className="text-text-default font-normal">{br.branch}</span>
                    </div>
                  </div>
                ))}
              </div>

              <DrawerFooter className="border-border-default border-t">
                <div className="flex justify-between">
                  <DrawerClose asChild>
                    <Button className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 rounded-xl border px-4 text-sm font-medium">
                      Cancel
                    </Button>
                  </DrawerClose>

                  <Button className="h-10 rounded-xl bg-[#FFB8E8]! px-4 text-sm font-medium text-[#1c1b29]! hover:bg-[#ffa6e2]!">Apply</Button>
                </div>
              </DrawerFooter>
            </MobileDrawer>
          )}
        </div>

        {/* <div className="hidden p-4 md:block">
          <DataTable
            columns={StaffColumns}
            data={StaffList}
            totalCount={StaffList.length}
            page={page}
            setCurrentPage={setPage}
            pageSize={pageSize}
            rowSelection={rowSelection}
            setRowSelection={setRowSelection}
            onSelectRows={setSelectedRows}
            clickHandler={() => {}}
            showPagination={true}
          />
        </div>

        <div className="flex flex-col gap-4 md:hidden">
          {StaffList.slice(0, visibleCount).map(stf => {
            return (
              <div key={stf.id} className="border-border-default bg-bg-subtle rounded-md border">
                <div className="border-border-default flex h-[38px] items-center justify-between border-b px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <Avatar className="size-5" url="" />
                    <span className="text-text-default text-sm font-medium">{stf.staffName}</span>
                  </div>
                  <Button onClick={() => setIsOpen(true)} className="text-text-muted cursor-pointer p-0! focus-visible:ring-0!">
                    <Ellipsis className="size-5" />
                  </Button>
                  <MobileDrawer open={isOpen} setIsOpen={setIsOpen} title="Actions">
                    <div className="flex w-full flex-col gap-4 px-3 py-4">
                      <div className="flex flex-col items-center gap-2">
                        <div className="text-text-default hover:bg-bg-muted border-border-darker flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm">
                          <Eye className="size-4" fill="var(--color-icon-default-subtle)" /> View Staff
                        </div>
                        <div
                          role="button"
                          onClick={() => router.push("/staff/invoices/edit-invoice")}
                          className="text-text-default hover:bg-bg-muted border-border-darker flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm"
                        >
                          <Printer fill="var(--color-icon-default-subtle)" className="size-4" /> Edit Staff
                        </div>

                        <div className="hover:bg-bg-muted border-border-darker text-text-destructive flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm">
                          <UserForbid fill="var(--color-icon-destructive)" className="size-4" /> Deactivate Staff
                        </div>
                      </div>
                    </div>
                  </MobileDrawer>
                </div>

                <div className="">
                  <div className="border-border-default flex justify-between border-b px-3 py-2 text-sm">
                    <span className="text-text-muted font-medium">Role</span>
                    <span className="text-text-default text-sm font-medium">{staffStatusBadge(stf.role)}</span>
                  </div>
                </div>
                <div className="">
                  <div className="border-border-default flex justify-between border-b px-3 py-2 text-sm">
                    <span className="text-text-muted font-medium">Branch</span>
                    <span className="text-text-default text-sm font-medium">{stf.branch}</span>
                  </div>
                </div>

                <div className="flex justify-between px-3 py-2 text-sm">
                  <span className="text-text-muted font-medium">Status</span>
                  {getStatusBadge(stf.status)}
                </div>
              </div>
            );
          })}

          {visibleCount < StaffList.length && (
            <Button
              onClick={() => setVisibleCount(StaffList.length)}
              className="bg-bg-state-soft text-text-subtle mx-auto my-2 flex w-39 items-center justify-center rounded-md"
            >
              Load More
            </Button>
          )}
        </div> */}
        <div className="border-border-default bg-bg-default flex flex-col items-center gap-1 rounded-2xl border border-dashed px-4 py-12 text-center">
          <div className="text-text-default text-base font-semibold">No subject teachers to show yet</div>
          <p className="text-text-muted max-w-sm text-sm">Assign subjects to a staff member from their Edit staff page and they will show up here.</p>
        </div>
      </section>
    </StaffShell>
  );
};
