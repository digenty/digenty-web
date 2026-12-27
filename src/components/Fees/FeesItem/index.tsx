import { getRetryErrorProps, getApiErrorReason, getApiErrorMessage } from "@/lib/apiError";
import { Edit, Eye, FileCopy, SendPlaneFill } from "@digenty/icons";
import React, { useEffect, useMemo, useState } from "react";
import { usePersistedLoad, usePersistValue } from "@/hooks/usePersistedState";
import { FeesHeader } from "../FeesHeader";
import { FeeItemProp } from "./feeItemType";
import { DataTable } from "@/components/DataTable";
import { FeeItemsColumns } from "./FeetItemColumns";
import { Button } from "@/components/ui/button";
import { Ellipsis, Trash2 } from "lucide-react";
import { MobileDrawer } from "@/components/MobileDrawer";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getStatusBadge } from "@/components/Status";

import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useRouter } from "next/navigation";
import {
  useBulkDeleteFeeItems,
  useBulkPublishFeeItems,
  useDeleteFeeItem,
  useDuplicateFeeItem,
  useGetFeeItemById,
  useGetFeeItems,
  usePublishFee,
} from "@/hooks/queryHooks/useFee";
import { useFeesFilters } from "../useFeesFilters";
import { exportToCSV } from "@/lib/export-utils";
import { EmptyFeeState } from "../EmptyFeeState";
import type { FeeItemDetail } from "@/api/fee";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { toast } from "sonner";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canDeleteFees, canManageFees } from "@/lib/permissions/fees";
import { BulkFeeItemsModal } from "./BulkFeeItemsModal";
import { ConfirmDelete } from "@/components/ConfirmDelete";

type SavedView = { page: number; searchInput: string };

const STORAGE_KEY = "fees:fee-items-view";

// Wait for the saved view to be read before mounting, so the first fetch already uses the restored search.
export const FeesItem = () => {
  const { loaded, value } = usePersistedLoad<SavedView>(STORAGE_KEY);
  if (!loaded) return null;
  return <FeesItemView saved={value} />;
};

const FeesItemView = ({ saved }: { saved?: SavedView }) => {
  const router = useRouter();
  useBreadcrumb([
    { label: "Fees", url: "/staff/fees" },
    { label: "Fee Items", url: "/staff/fees?tab=Fee Items" },
  ]);
  const { branchOptions, termOptions, branchSelected, setBranchSelected, termSelected, setTermSelected, branchId, termId } = useFeesFilters();
  const [rowSelection, setRowSelection] = useState({});
  const [selectedRows, setSelectedRows] = useState<FeeItemProp[]>([]);
  const [visibleCount, setVisibleCount] = useState(3);
  const [activeItemId, setActiveItemId] = useState<number | null>(null);
  const [itemToDelete, setItemToDelete] = useState<FeeItemProp | null>(null);
  const [page, setPage] = useState(saved?.page ?? 1);
  const pageSize = 6;

  const [searchInput, setSearchInput] = useState(saved?.searchInput ?? "");
  const [search, setSearch] = useState(saved?.searchInput ?? "");
  const view = useMemo(() => ({ page, searchInput }), [page, searchInput]);
  usePersistValue(STORAGE_KEY, view);
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isPending, isError, error, refetch } = useGetFeeItems({ branchId, termId, search: search || undefined });
  const feesItems: FeeItemProp[] = (data as FeeItemDetail[] | undefined) ?? [];
  const errorMessage = getApiErrorMessage(error, "An error occurred while fetching fee items.");

  useEffect(() => {
    if (isError) toast.error("Failed to load fee items", { description: getApiErrorReason(error) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isError]);

  const { mutate: deleteFeeItem, isPending: deleting } = useDeleteFeeItem();
  const { mutate: duplicateFeeItem, isPending: duplicating } = useDuplicateFeeItem();

  const { mutate: bulkPublish, isPending: bulkPublishing } = useBulkPublishFeeItems();
  const { mutate: bulkDelete, isPending: bulkDeleting } = useBulkDeleteFeeItems();
  const [bulkMode, setBulkMode] = useState<"publish" | "delete" | null>(null);

  const clearSelection = () => {
    setRowSelection({});
    setSelectedRows([]);
  };

  const handleBulkConfirm = () => {
    const ids = selectedRows.map(r => r.feeItemId);
    if (ids.length === 0 || !bulkMode) return;

    if (bulkMode === "publish") {
      bulkPublish(ids, {
        onSuccess: result => {
          const failed = result.failed ?? [];
          const skippedNote = result.skipped ? `, ${result.skipped} already published` : "";
          if (failed.length === 0) {
            toast.success(`${result.published} fee item${result.published !== 1 ? "s" : ""} published${skippedNote}`);
          } else {
            toast.warning(`${result.published} published${skippedNote}, ${failed.length} failed: ${failed[0].reason}`);
          }
          setBulkMode(null);
          clearSelection();
        },
        onError: (error: unknown) => toast.error("Failed to publish fee items", { description: getApiErrorReason(error) }),
      });
      return;
    }

    bulkDelete(ids, {
      onSuccess: result => {
        const failed = result.failed ?? [];
        if (failed.length === 0) {
          toast.success(`${result.deleted} fee item${result.deleted !== 1 ? "s" : ""} deleted`);
        } else {
          toast.warning(`${result.deleted} deleted, ${failed.length} failed: ${failed[0].reason}`);
        }
        setBulkMode(null);
        clearSelection();
      },
      onError: (error: unknown) => toast.error("Failed to delete fee items", { description: getApiErrorReason(error) }),
    });
  };

  const handleExport = () => {
    const headers = ["S/N", "Fee Name", "Required", "Quantity", "Amount (₦)"];
    const rows = feesItems.map((item, i) => [i + 1, item.feeName, item.required ? "Required" : "Optional", item.quantity, item.amount]);
    exportToCSV(`FeeItems_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  const { mutate: publishSingle, isPending: publishingSingle } = usePublishFee();
  // The list endpoint has no `published` flag, so read it from the detail endpoint once the mobile actions drawer opens
  const { data: activeDetail, isLoading: checkingStatus } = useGetFeeItemById(activeItemId ?? 0, activeItemId !== null);
  const activeIsPublished = activeDetail?.published === true;

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <FeesHeader
        title="Fee Items"
        branches={branchOptions}
        branchSelected={branchSelected}
        setBranchSelected={setBranchSelected}
        termsOptions={termOptions}
        termSelected={termSelected}
        setTermSelected={setTermSelected}
        onAddClick={() => router.push("/staff/fees/add")}
        showToggle={false}
        search={searchInput}
        onSearchChange={setSearchInput}
        exportTitle="Export Fee Items"
        exportActionButton="Export Fees"
        exportCount={feesItems.length}
        onExportConfirm={handleExport}
        searchActions={
          selectedRows.length > 0 ? (
            <>
              <PermissionCheck permissionUtility={canManageFees}>
                <Button
                  onClick={() => setBulkMode("publish")}
                  className="h-10 rounded-xl bg-[#FFB8E8] px-4 text-sm text-[#1c1b29] hover:bg-[#ffa6e2]!"
                >
                  <SendPlaneFill fill="#1c1b29" />
                  Publish ({selectedRows.length})
                </Button>
              </PermissionCheck>
              <PermissionCheck permissionUtility={canDeleteFees}>
                <Button
                  onClick={() => setBulkMode("delete")}
                  className="text-text-white-default bg-bg-state-destructive hover:bg-bg-state-destructive-hover! h-7 rounded-md text-sm md:h-8"
                >
                  <Trash2 className="size-4" />
                  Delete ({selectedRows.length})
                </Button>
              </PermissionCheck>
            </>
          ) : null
        }
      />
      <ConfirmDelete
        open={itemToDelete !== null}
        setOpen={open => !open && setItemToDelete(null)}
        title="Delete Fee Item?"
        actionLabel="Delete Fee Item"
        isPending={deleting}
        onConfirm={() => {
          if (!itemToDelete) return;
          deleteFeeItem(itemToDelete.feeItemId, {
            onSuccess: () => {
              setItemToDelete(null);
              toast.success("Fee item deleted");
            },
            onError: (error: unknown) => toast.error("Failed to delete fee item", { description: getApiErrorReason(error) }),
          });
        }}
      >
        You are about to permanently delete {itemToDelete?.feeName}. This action cannot be undone.
      </ConfirmDelete>
      <BulkFeeItemsModal
        open={bulkMode !== null}
        setOpen={open => {
          if (!open) setBulkMode(null);
        }}
        mode={bulkMode ?? "publish"}
        count={selectedRows.length}
        isPending={bulkPublishing || bulkDeleting}
        onConfirm={handleBulkConfirm}
      />
      {isPending && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="bg-bg-input-soft h-12 w-full rounded-xl" />
          ))}
        </div>
      )}

      {!isPending && isError && <ErrorComponent title="Error" {...getRetryErrorProps(error, errorMessage, () => refetch())} />}

      {!isPending && !isError && feesItems.length === 0 && (
        <EmptyFeeState
          title="No Fees Created"
          description="Add fees here to start managing tuition, exams, levies, or other charges for your classes."
          buttonText="Add First Fee"
          url="/staff/fees/add"
        />
      )}

      {!isPending && !isError && feesItems.length > 0 && (
        <>
          <div className="border-border-default bg-bg-default shadow-light hidden rounded-2xl border p-3 md:block md:p-4">
            <DataTable
              columns={FeeItemsColumns}
              data={feesItems}
              totalCount={feesItems.length}
              page={page}
              setCurrentPage={setPage}
              pageSize={pageSize}
              clickHandler={row => {
                router.push(`/staff/fees/fee-item/${row.original.feeItemId}`);
              }}
              rowSelection={rowSelection}
              setRowSelection={setRowSelection}
              onSelectRows={setSelectedRows}
              showPagination={false}
              headerBg
              classNames={{ tableWrapper: "rounded-xl", tableHeadCell: "h-11", tableBodyCell: "py-3", tableRow: "cursor-pointer" }}
            />
          </div>
          <div className="flex flex-col gap-4 md:hidden">
            {feesItems.slice(0, visibleCount).map(item => {
              return (
                <div key={item.feeItemId} className="border-border-default bg-bg-default shadow-light rounded-2xl border">
                  <div className="flex h-[38px] items-center justify-between px-3 py-1.5">
                    <span className="text-text-default text-sm font-medium">{item.feeName}</span>
                    <Button onClick={() => setActiveItemId(item.feeItemId)} className="text-text-muted cursor-pointer p-0! focus-visible:ring-0!">
                      <Ellipsis className="size-5" />
                    </Button>
                  </div>
                  <div className="border-border-default flex justify-between border-t px-3 py-2 text-sm">
                    <span className="text-text-muted font-medium">Requirement</span>
                    {getStatusBadge(item.required ? "Required" : "Optional")}
                  </div>
                  <div className="border-border-default border-t">
                    <div className="border-border-default flex justify-between border-b px-3 py-2 text-sm">
                      <span className="text-text-muted font-medium">Quantity</span>
                      <div className="flex items-center gap-2">
                        <Badge className="text-text-default bg-bg-badge-default border-border-default rounded-md border text-sm font-medium">
                          {item.quantity}
                        </Badge>
                      </div>{" "}
                    </div>
                  </div>

                  <div className="">
                    <div className="border-border-default flex justify-between px-3 py-2 text-sm">
                      <span className="text-text-muted font-medium">Amount</span>
                      <span className="text-text-default text-sm font-medium">₦{item.amount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {visibleCount < feesItems.length && (
              <Button
                onClick={() => setVisibleCount(feesItems.length)}
                className="bg-bg-state-soft! text-text-subtle! mx-auto my-2 flex w-39 items-center justify-center rounded-md"
              >
                Load More
              </Button>
            )}
          </div>

          {/* Single shared mobile drawer, bound to activeItem */}
          <MobileDrawer
            open={activeItemId !== null}
            setIsOpen={open => {
              if (!open) setActiveItemId(null);
            }}
            title="Actions"
          >
            <div className="flex w-full flex-col gap-4 px-3 py-4">
              <div className="flex flex-col items-center gap-2">
                <button
                  onClick={() => {
                    setActiveItemId(null);
                    router.push(`/staff/fees/fee-item/${activeItemId}`);
                  }}
                  className="text-text-default hover:bg-bg-muted border-border-darker flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm"
                >
                  <Eye className="size-4" fill="var(--color-icon-default-subtle)" /> View fee item
                </button>
                <button
                  onClick={() => {
                    setActiveItemId(null);
                    router.push(`/staff/fees/fee-item/${activeItemId}/edit`);
                  }}
                  className="text-text-default hover:bg-bg-muted border-border-darker flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm"
                >
                  <Edit className="size-4" fill="var(--color-icon-default-subtle)" /> Edit fee item
                </button>
                <PermissionCheck permissionUtility={canManageFees}>
                  <button
                    disabled={publishingSingle || activeIsPublished || checkingStatus}
                    onClick={() => {
                      if (!activeItemId) return;
                      publishSingle(activeItemId, {
                        onSuccess: data => {
                          const billedCount = data.studentsBilled != null ? ` — ${data.studentsBilled} student(s) billed` : "";
                          toast.success(`${data.message}${billedCount}`);
                          if (data.warning) {
                            toast.warning(data.warning, {
                              description: data.armsSkipped?.length ? `Skipped: ${data.armsSkipped.join(", ")}` : undefined,
                            });
                          }
                          setActiveItemId(null);
                        },
                        onError: (error: unknown) => toast.error("Failed to publish fee", { description: getApiErrorReason(error) }),
                      });
                    }}
                    className="text-text-default hover:bg-bg-muted border-border-darker flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm disabled:opacity-50"
                  >
                    <SendPlaneFill className="size-4" fill="var(--color-icon-default-subtle)" />
                    {activeIsPublished ? "Published" : publishingSingle ? "Publishing..." : "Publish fee item"}
                  </button>
                </PermissionCheck>
                <button
                  disabled={duplicating}
                  onClick={() => {
                    if (!activeItemId) return;
                    duplicateFeeItem(activeItemId, {
                      onSuccess: result => {
                        setActiveItemId(null);
                        toast.success("Fee item duplicated");
                        router.push(`/staff/fees/fee-item/${result.feeItemId}`);
                      },
                      onError: (error: unknown) => toast.error("Failed to duplicate fee item", { description: getApiErrorReason(error) }),
                    });
                  }}
                  className="text-text-default hover:bg-bg-muted border-border-darker flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm disabled:opacity-50"
                >
                  <FileCopy className="size-4" fill="var(--color-icon-default-subtle)" />
                  {duplicating ? "Duplicating..." : "Duplicate fee item"}
                </button>
                <PermissionCheck permissionUtility={canDeleteFees}>
                  <button
                    onClick={() => {
                      setItemToDelete(feesItems.find(item => item.feeItemId === activeItemId) ?? null);
                      setActiveItemId(null);
                    }}
                    className="hover:bg-bg-muted border-border-darker flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm text-red-600 disabled:opacity-50"
                  >
                    <Trash2 className="size-4" /> Delete fee item
                  </button>
                </PermissionCheck>
              </div>
            </div>
          </MobileDrawer>
        </>
      )}
    </div>
  );
};
