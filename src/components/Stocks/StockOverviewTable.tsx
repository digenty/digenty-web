"use client";

import { useHasActiveSubscription } from "@/hooks/queryHooks/useSubscription";
import { getRetryErrorProps, getApiErrorReason, getApiErrorMessage } from "@/lib/apiError";
import { DeleteBin, Edit, Eye } from "@digenty/icons";
import { Ellipsis } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { useDeleteStock, useGetStockByCategory, useGetStockByStatus, useSearchStocks } from "@/hooks/queryHooks/useStock";
import { StockStatus } from "@/api/stock";
import { canDeleteStock, canManageStock } from "@/lib/permissions/stock";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { toast } from "../Toast";

import { DataTable } from "../DataTable";
import { ErrorComponent } from "../Error/ErrorComponent";
import { Modal } from "../Modal";
import { MobileDrawer } from "../MobileDrawer";
import { stockStatus } from "../Status";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { buildStocksOverviewTableColumns } from "./Columns";
import { resolveStockStatus } from "./stockView";
import { StockListItem } from "./types";
import { Skeleton } from "../ui/skeleton";
import { PageEmptyState } from "../Error/PageEmptyState";

const PAGE_SIZE = 10;

type Props = {
  branchId?: number;
  search: string;
  statusFilter?: StockStatus;
  categoryFilter?: number;
};

const extractList = (resp: unknown): { items: StockListItem[]; total: number } => {
  if (!resp || typeof resp !== "object") return { items: [], total: 0 };
  const r = resp as { content?: StockListItem[]; totalElements?: number; data?: { content?: StockListItem[]; totalElements?: number } };
  if (Array.isArray(r.content)) return { items: r.content, total: r.totalElements ?? r.content.length };
  if (Array.isArray(r.data?.content)) return { items: r.data.content, total: r.data.totalElements ?? r.data.content.length };
  if (Array.isArray(r.data as unknown)) return { items: r.data as unknown as StockListItem[], total: (r.data as unknown as StockListItem[]).length };
  return { items: [], total: 0 };
};

export const StockOverviewTable = ({ branchId, search, statusFilter, categoryFilter }: Props) => {
  const hasActiveSubscription = useHasActiveSubscription();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [rowSelection, setRowSelection] = useState({});
  const [selectedRows, setSelectedRows] = useState<StockListItem[]>([]);
  const [drawerStock, setDrawerStock] = useState<StockListItem | null>(null);
  const [stocksToDelete, setStocksToDelete] = useState<StockListItem[]>([]);
  const [deleting, setDeleting] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3);

  const useDefault = !statusFilter && !categoryFilter;
  const searchQ = useSearchStocks({
    branchId,
    search,
    page: page - 1,
    size: PAGE_SIZE,
  });
  const statusQ = useGetStockByStatus(statusFilter);
  const categoryQ = useGetStockByCategory(categoryFilter);

  const activeQuery = statusFilter ? statusQ : categoryFilter ? categoryQ : searchQ;
  const { items, total } = useMemo(() => extractList(activeQuery.data), [activeQuery.data]);

  const errorMessage = getApiErrorMessage(activeQuery.error, "Could not load stock");

  useEffect(() => {
    if (activeQuery.isError) {
      toast({ title: "Could not load stock", description: getApiErrorReason(activeQuery.error), type: "error" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuery.isError]);

  const { mutateAsync: deleteStock } = useDeleteStock();

  const handleDelete = async () => {
    if (stocksToDelete.length === 0 || deleting) return;
    setDeleting(true);
    const failed: string[] = [];
    // One at a time: the backend has no bulk delete.
    for (const stock of stocksToDelete) {
      try {
        await deleteStock(stock.id);
      } catch (error) {
        failed.push([stock.name, getApiErrorReason(error)].filter(Boolean).join(": "));
      }
    }
    setDeleting(false);
    const deleted = stocksToDelete.length - failed.length;
    if (deleted > 0) toast({ title: deleted === 1 ? "Stock deleted" : `${deleted} stock items deleted`, type: "success" });
    if (failed.length > 0) toast({ title: "Could not delete stock", description: failed.join(". "), type: "error" });
    setStocksToDelete([]);
    setRowSelection({});
    setSelectedRows([]);
    if (deleted >= items.length && page > 1) setPage(page - 1);
  };

  const columns = useMemo(
    () =>
      buildStocksOverviewTableColumns({
        onView: row => router.push(`/staff/stock/${row.original.id}`),
        onEdit: row => router.push(`/staff/stock/add-stock?id=${row.original.id}`),
        onDelete: row => setStocksToDelete([row.original]),
      }),
    [router],
  );

  const isLoading = activeQuery.isLoading;

  return (
    <div>
      {stocksToDelete.length > 0 && (
        <Modal
          open
          setOpen={open => !open && !deleting && setStocksToDelete([])}
          title="Delete Stock?"
          ActionButton={
            <Button
              onClick={handleDelete}
              disabled={deleting}
              className="text-text-white-default bg-bg-state-destructive hover:bg-bg-state-destructive-hover! h-7! rounded-md px-2 py-1 text-sm"
            >
              {deleting ? <Spinner /> : "Delete Stock"}
            </Button>
          }
        >
          <div className="px-4 py-4">
            <p className="text-text-subtle text-sm">
              Are you sure you want to permanently delete{" "}
              <span className="text-text-default font-medium">
                {stocksToDelete.length === 1 ? stocksToDelete[0].name : `${stocksToDelete.length} items`}
              </span>
              ? This action cannot be undone.
            </p>
          </div>
        </Modal>
      )}

      {isLoading && <Skeleton className="bg-bg-input-soft! h-100 w-full" />}

      {!isLoading && activeQuery.isError && (
        <div className="flex justify-center py-12">
          <ErrorComponent title="Couldn't load stock" {...getRetryErrorProps(activeQuery.error, errorMessage, () => activeQuery.refetch())} />
        </div>
      )}

      {!isLoading && !activeQuery.isError && items.length === 0 && (
        <div>
          <PageEmptyState
            title="No stocks found"
            description="Try adjusting your search or filter to find what you're looking for."
            {...(hasActiveSubscription && { buttonText: "Add stock", url: "/staff/stock/add-stock" })}
          />
        </div>
      )}

      {!isLoading && !activeQuery.isError && items.length > 0 && (
        <>
          <div className="hidden md:block">
            {selectedRows.length > 0 && (
              <PermissionCheck permissionUtility={canDeleteStock}>
                <div className="mb-4 flex items-center gap-2">
                  <span className="bg-bg-state-soft text-text-default flex h-7 items-center rounded-md px-2.5 text-sm font-medium">
                    {selectedRows.length} selected
                  </span>
                  <Button
                    onClick={() => setStocksToDelete(selectedRows)}
                    className="bg-bg-state-secondary border-border-darker text-text-default h-7 border px-2.5 text-sm font-medium"
                  >
                    <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
                    Delete stock
                  </Button>
                </div>
              </PermissionCheck>
            )}
            <DataTable
              columns={columns}
              data={items}
              totalCount={total}
              page={page}
              setCurrentPage={setPage}
              pageSize={PAGE_SIZE}
              rowSelection={rowSelection}
              setRowSelection={setRowSelection}
              onSelectRows={setSelectedRows}
              clickHandler={row => {
                router.push(`/staff/stock/${row.original.id}`);
              }}
              showPagination={useDefault}
              headerBg
              classNames={{ tableWrapper: "rounded-xl", tableHeadCell: "h-11", tableBodyCell: "py-3" }}
            />
          </div>

          <div className="flex flex-col gap-4 md:hidden">
            {items.slice(0, visibleCount).map(stock => {
              return (
                <div key={stock.id} className="border-border-default bg-bg-default shadow-light rounded-2xl border">
                  <MobileDrawer open={drawerStock?.id === stock.id} setIsOpen={open => setDrawerStock(open ? stock : null)} title="Actions">
                    <div className="flex w-full flex-col gap-4 px-3 py-4">
                      <div className="flex flex-col items-center gap-2">
                        <div
                          role="button"
                          onClick={() => router.push(`/staff/stock/${stock.id}`)}
                          className="text-text-default hover:bg-bg-muted border-border-darker flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm"
                        >
                          <Eye className="size-4" fill="var(--color-icon-default-subtle)" /> View stock
                        </div>
                        <PermissionCheck permissionUtility={canManageStock}>
                          <div
                            role="button"
                            onClick={() => router.push(`/staff/stock/add-stock?id=${stock.id}`)}
                            className="text-text-default hover:bg-bg-muted border-border-darker flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm"
                          >
                            <Edit fill="var(--color-icon-default-subtle)" className="size-4" /> Edit stock
                          </div>
                        </PermissionCheck>
                        <PermissionCheck permissionUtility={canDeleteStock}>
                          <div
                            role="button"
                            onClick={() => {
                              setStocksToDelete([stock]);
                              setDrawerStock(null);
                            }}
                            className="text-text-destructive hover:bg-bg-muted border-border-darker flex h-8 w-full items-center justify-center gap-2 rounded-md border p-2 text-sm"
                          >
                            <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
                            <span>Delete stock</span>
                          </div>
                        </PermissionCheck>
                      </div>
                    </div>
                  </MobileDrawer>

                  <div>
                    <div className="border-border-default flex justify-between border-b px-3 py-1 text-sm">
                      <div className="flex items-center gap-2">
                        <Image src={stock.imagePath || "/images/noImage.png"} alt={stock.name} width={20} height={20} />
                        <span className="text-text-default text-sm font-medium">{stock.name}</span>
                      </div>
                      <Button onClick={() => setDrawerStock(stock)} className="text-text-muted cursor-pointer p-0! focus-visible:ring-0!">
                        <Ellipsis className="size-5" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <div className="border-border-default flex justify-between border-b px-3 py-2 text-sm">
                      <span className="text-text-muted font-medium">Quantity</span>
                      <span className="text-text-default text-sm font-medium">{stock.quantity}</span>
                    </div>
                  </div>

                  <div>
                    <div className="border-border-default flex justify-between border-b px-3 py-2 text-sm">
                      <span className="text-text-muted font-medium">Price</span>
                      <span className="text-text-default text-sm font-medium">₦ {Number(stock.price ?? 0).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex justify-between px-3 py-2 text-sm">
                    <span className="text-text-muted font-medium">Status</span>
                    {stockStatus(resolveStockStatus(stock.status, stock.quantity))}
                  </div>
                </div>
              );
            })}

            {!isLoading && items.length === 0 && <div className="text-text-muted py-6 text-center text-sm">No stock items found</div>}

            {visibleCount < items.length && (
              <Button
                onClick={() => setVisibleCount(items.length)}
                className="bg-bg-state-soft text-text-subtle mx-auto my-2 flex w-39 items-center justify-center rounded-md"
              >
                Load More
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
