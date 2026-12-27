"use client";

import { ArrowUpDown } from "@digenty/icons";
import { useMemo, useState } from "react";

import { DataTable } from "@/components/DataTable";
import { Button } from "@/components/ui/button";
import { canManageStock } from "@/lib/permissions/stock";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";

import { getStockBranchEntries, getStockBranchIds, getStockCostPrice, getStockPrice, getStockQuantity } from "../stockView";
import { StocksQuantityManagementColumns } from "./Columns";
import { StockDetailsAdjustQtyModal } from "./StockDetailsAdjustQtyModal";
import { StockHistoryDetailsModal } from "./StockHistoryDetailsModal";
import { StockBranchEntry, StockDetailResponse, StockTransactionRecord } from "./type";

type Props = {
  stock?: StockDetailResponse | null;
};

const formatDate = (raw?: string) => {
  if (!raw) return "-";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-GB", { year: "numeric", month: "2-digit", day: "2-digit" });
};

export const StockDetailsManagement = ({ stock }: Props) => {
  const [page, setPage] = useState(1);
  const [rowSelection, setRowSelection] = useState({});
  const [, setSelectedRows] = useState<StockBranchEntry[]>([]);
  const [adjustQty, setAdjustQty] = useState(false);
  const [postAdjustTx, setPostAdjustTx] = useState<StockTransactionRecord | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const pageSize = 8;

  const branchEntries: StockBranchEntry[] = useMemo(() => {
    const list = getStockBranchEntries(stock);
    if (list.length > 0) return list;
    if (stock?.branchName || stock?.branch?.name) {
      return [
        {
          branchId: stock.branchId,
          branchName: stock.branchName ?? stock.branch?.name,
          location: stock.branchName ?? stock.branch?.name,
          quantity: getStockQuantity(stock),
          amount: getStockPrice(stock),
          stockStatus: stock.stockStatus ?? stock.status,
        },
      ];
    }
    return [];
  }, [stock]);

  const currentQty = getStockQuantity(stock);
  const branchName = stock?.branchName ?? stock?.branch?.name;
  const branchIds = getStockBranchIds(stock);
  const unitName = stock?.unit?.name ?? stock?.unitName;

  const handleAdjusted = (tx: StockTransactionRecord) => {
    setPostAdjustTx(tx);
    setShowDetails(true);
  };

  return (
    <>
      {adjustQty && stock?.id && (
        <StockDetailsAdjustQtyModal
          open={adjustQty}
          setOpen={setAdjustQty}
          stockId={stock.id}
          branchIds={branchIds}
          stockName={stock.name ?? stock.itemName}
          stockImage={stock.imagePath ?? stock.image}
          branchName={branchName}
          unitName={unitName}
          currentQuantity={currentQty}
          onAdjusted={handleAdjusted}
        />
      )}

      <StockHistoryDetailsModal
        open={showDetails}
        setOpen={setShowDetails}
        transaction={postAdjustTx}
        stockName={stock?.name ?? stock?.itemName}
        stockImage={stock?.imagePath ?? stock?.image}
        onEdit={() => {
          setShowDetails(false);
          setAdjustQty(true);
        }}
      />

      <div className="flex flex-col gap-3 md:h-full md:flex-row">
        <div className="border-border-default bg-bg-default shadow-light flex w-full flex-1 flex-col gap-6 rounded-2xl border p-5">
          <div className="text-text-default text-lg font-semibold">Quantity Management</div>
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <div className="text-text-muted text-sm">Current Quantity</div>
              <div className="text-text-default text-2xl font-semibold">{currentQty}</div>
            </div>
            <PermissionCheck permissionUtility={canManageStock}>
              <Button
                onClick={() => setAdjustQty(true)}
                disabled={!stock?.id}
                className="h-10! rounded-xl bg-[#FFB8E8] px-4 text-[#1c1b29] hover:bg-[#ffa6e2]!"
              >
                <ArrowUpDown fill="#1c1b29" />
                Adjust Quantity
              </Button>
            </PermissionCheck>
          </div>

          <div className="hidden md:block">
            <DataTable
              columns={StocksQuantityManagementColumns}
              data={branchEntries}
              totalCount={branchEntries.length}
              page={page}
              setCurrentPage={setPage}
              pageSize={pageSize}
              rowSelection={rowSelection}
              setRowSelection={setRowSelection}
              onSelectRows={setSelectedRows}
              clickHandler={() => {}}
              showPagination={false}
              border={true}
              headerBg={true}
            />
          </div>
        </div>

        <div className="border-border-default bg-bg-default shadow-light flex h-full w-full flex-col gap-5 rounded-2xl border p-5 md:w-118">
          <div className="text-text-default text-lg font-semibold">Item Details</div>
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <div className="text-text-muted text-sm">{branchName ? `${branchName} Price` : "Price"}</div>
              <div className="text-text-default text-md font-medium">₦{getStockPrice(stock).toLocaleString()}</div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="text-text-muted text-sm">Cost Price</div>
              <div className="text-text-default text-md font-medium">₦{getStockCostPrice(stock).toLocaleString()}</div>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="text-text-muted text-sm">Unit</div>
            <div className="text-text-default text-md font-medium">{unitName ?? "-"}</div>
          </div>

          <div className="border-border-default border-b"></div>

          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <div className="text-text-muted text-sm">{branchName ? `Last Modified ${branchName}` : "Last Modified"}</div>
              <div className="text-text-default text-md font-medium">
                {formatDate(stock?.updatedAt ?? stock?.lastModified ?? branchEntries.find(entry => entry.lastModified)?.lastModified)}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="text-text-muted text-sm">{branchName ? `Date Added ${branchName}` : "Date Added"}</div>
              <div className="text-text-default text-md font-medium">
                {formatDate(stock?.createdAt ?? stock?.dateAdded ?? branchEntries.find(entry => entry.dateAdded)?.dateAdded)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
