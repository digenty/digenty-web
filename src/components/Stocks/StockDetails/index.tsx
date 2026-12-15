"use client";

import { ArrowUpDown, IndeterminateCircleFill, ReplyFill, Store3 } from "@digenty/icons";
import { useParams } from "next/navigation";
import { useState } from "react";

import { BackLink } from "@/components/BackLink";
import { PastelCard } from "@/components/PastelCard";
import { Tabs } from "@/components/Tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useGetStockById } from "@/hooks/queryHooks/useStock";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";

import { stockStatus } from "@/components/Status";
import { StockDetailHeader } from "./StockDetailHeader";
import { StockDetailsAdjustQtyModal } from "./StockDetailsAdjustQtyModal";
import { StockDetailsManagement } from "./StockDetailsManagement";
import { StockHistories } from "./StockHistories";
import { StockHistoryDetailsModal } from "./StockHistoryDetailsModal";
import { StockDetailResponse, StockTransactionRecord } from "./type";

const extractStock = (resp: unknown): StockDetailResponse | null => {
  if (!resp || typeof resp !== "object") return null;
  const r = resp as { data?: StockDetailResponse } & StockDetailResponse;
  if (r.data && typeof r.data === "object" && "id" in r.data) return r.data as StockDetailResponse;
  if ("id" in r) return r as StockDetailResponse;
  return null;
};

const STATUS_LABELS: Record<string, string> = {
  IN_STOCK: "In Stock",
  LOW_STOCK: "Low Stock",
  OUT_OF_STOCK: "Out of Stock",
};

export const StockDetails = () => {
  const params = useParams();
  const stockId = Number(params?.id);

  const { data: rawData, isLoading } = useGetStockById(stockId || undefined);
  const stock = extractStock(rawData);

  useBreadcrumb([
    { label: "Stock", url: "/staff/stock" },
    { label: stock?.name ?? stock?.itemName ?? "Detail", url: "" },
  ]);

  const [adjustQty, setAdjustQty] = useState(false);
  const [postAdjustTx, setPostAdjustTx] = useState<StockTransactionRecord | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  if (isLoading) {
    return (
      <div>
        <div className="md:hidden">
          <BackLink href="/staff/stock" />
        </div>
        <div className="flex h-60 items-center justify-center">
          <Spinner className="size-12" />
        </div>
      </div>
    );
  }

  const currentQty = stock?.totalQuantity ?? stock?.quantity ?? 0;
  const branchName = stock?.branchName ?? stock?.branch?.name;
  const branchId = stock?.branchId ?? stock?.branch?.id ?? stock?.branchStocks?.[0]?.branchId ?? stock?.branches?.[0]?.branchId;
  const unitName = stock?.unit?.name ?? stock?.unitName;

  const branchEntries = stock?.branchStocks ?? stock?.branches ?? [];
  const mobileQtyItems =
    Array.isArray(branchEntries) && branchEntries.length > 0
      ? branchEntries
      : stock
        ? [{ location: branchName ?? "-", quantity: currentQty, amount: stock.price ?? 0, status: stock.stockStatus ?? stock.status ?? "IN_STOCK" }]
        : [];

  return (
    <div>
      <div className="md:hidden">
        <BackLink href="/staff/stock" />
      </div>

      {adjustQty && stock?.id && (
        <StockDetailsAdjustQtyModal
          open={adjustQty}
          setOpen={setAdjustQty}
          stockId={stock.id}
          branchId={branchId}
          stockName={stock.name ?? stock.itemName}
          stockImage={stock.imagePath ?? stock.image}
          branchName={branchName}
          unitName={unitName}
          currentQuantity={currentQty}
          onAdjusted={tx => {
            setPostAdjustTx(tx);
            setShowDetails(true);
          }}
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

      <div className="hidden flex-col gap-6 md:flex">
        <StockDetailHeader stock={stock} />

        <div className="grid w-full grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <PastelCard
            tone="blue"
            title="In stock"
            icon={<Store3 fill="var(--color-icon-default)" />}
            value={String(currentQty)}
            footer={unitName ?? undefined}
          />
          <PastelCard tone="yellow" title="Total sold" icon={<Store3 fill="var(--color-icon-default)" />} value={String(stock?.totalSold ?? 0)} />
          <PastelCard
            tone="pink"
            title="Total removed"
            icon={<IndeterminateCircleFill fill="var(--color-icon-default)" />}
            value={String(stock?.totalRemoved ?? 0)}
            footer="Damaged or written off"
          />
          <PastelCard
            tone="lilac"
            title="Total returned"
            icon={<ReplyFill fill="var(--color-icon-default)" />}
            value={String(stock?.totalReturned ?? 0)}
            footer="Back into stock"
          />
        </div>

        <StockDetailsManagement stock={stock} />
        <StockHistories stockId={stockId || undefined} stock={stock} />
      </div>

      <div className="w-full items-center md:hidden">
        <Tabs
          className="w-full"
          items={[
            {
              label: "Overview",
              content: (
                <div className="my-4 flex w-full flex-col gap-4">
                  <StockDetailHeader stock={stock} />

                  <div className="grid w-full grid-cols-2 gap-3 lg:grid-cols-3">
                    <PastelCard
                      tone="lilac"
                      title="Total Sold"
                      icon={<Store3 fill="var(--color-icon-default)" />}
                      value={String(stock?.totalSold ?? 0)}
                    />
                    <PastelCard
                      tone="pink"
                      title="Total Removed"
                      icon={<IndeterminateCircleFill fill="var(--color-icon-default)" />}
                      value={String(stock?.totalRemoved ?? 0)}
                    />
                    <div className="col-span-2 lg:col-span-1">
                      <PastelCard
                        tone="yellow"
                        title="Total Returned"
                        icon={<ReplyFill fill="var(--color-icon-default)" />}
                        value={String(stock?.totalReturned ?? 0)}
                      />
                    </div>
                  </div>

                  <div className="border-border-default bg-bg-default shadow-light flex h-full w-full flex-col gap-5 rounded-2xl border p-5 md:w-118">
                    <div className="text-text-default text-sm font-semibold">Item Details</div>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col gap-1">
                        <div className="text-text-muted text-sm">{branchName ? `${branchName} Price` : "Price"}</div>
                        <div className="text-text-default text-md font-medium">₦{Number(stock?.price ?? 0).toLocaleString()}</div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="text-text-muted text-sm">Cost Price</div>
                        <div className="text-text-default text-md font-medium">₦{Number(stock?.costPrice ?? 0).toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="text-text-muted text-sm">Unit</div>
                      <div className="text-text-default text-md font-medium">{unitName ?? "-"}</div>
                    </div>
                  </div>
                </div>
              ),
            },

            {
              label: "Quantity",
              content: (
                <div className="border-border-default bg-bg-default shadow-light my-4 flex w-full flex-1 flex-col gap-6 rounded-2xl border p-5">
                  <div className="text-text-default text-sm font-semibold">Quantity Management</div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                      <div className="text-text-muted text-sm">Current Quantity</div>
                      <div className="text-text-default text-2xl font-semibold">{currentQty}</div>
                    </div>
                    <Button
                      onClick={() => setAdjustQty(true)}
                      disabled={!stock?.id}
                      className="h-10! rounded-xl bg-[#FFB8E8] px-4 text-[#1c1b29] hover:bg-[#ffa6e2]!"
                    >
                      <ArrowUpDown fill="#1c1b29" />
                      Adjust Quantity
                    </Button>
                  </div>

                  <div className="flex flex-col gap-4">
                    {mobileQtyItems.map((entry, i) => {
                      const loc =
                        (entry as { location?: string; branchName?: string })?.location ?? (entry as { branchName?: string })?.branchName ?? "-";
                      const qty = (entry as { quantity?: number })?.quantity ?? 0;
                      const amt = (entry as { amount?: number; price?: number })?.amount ?? (entry as { price?: number })?.price ?? 0;
                      const st =
                        (entry as { status?: string; stockStatus?: string })?.status ?? (entry as { stockStatus?: string })?.stockStatus ?? "";
                      const stLabel = STATUS_LABELS[st] ?? st.replace(/_/g, " ");
                      return (
                        <div key={i} className="border-border-default bg-bg-default shadow-light rounded-2xl border">
                          <div className="border-border-default flex justify-between border-b px-3 py-1">
                            <div className="text-text-muted text-sm font-medium">{loc}</div>
                            <ArrowUpDown fill="var(--color-icon-default)" />
                          </div>
                          <div className="border-border-default flex justify-between border-b px-3 py-2 text-sm">
                            <span className="text-text-muted font-medium">Quantity</span>
                            <div className="text-text-default text-sm font-medium">{qty}</div>
                          </div>
                          <div className="border-border-default flex justify-between border-b px-3 py-2 text-sm">
                            <span className="text-text-muted font-medium">Amount</span>
                            <span className="text-text-default text-sm font-medium">₦{Number(amt).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between px-3 py-2 text-sm">
                            <span className="text-text-muted font-medium">Status</span>
                            <span>
                              {stLabel ? (
                                stockStatus(stLabel)
                              ) : (
                                <Badge className="bg-bg-badge-default text-text-subtle border-border-default h-5 rounded-md border text-xs">
                                  {st}
                                </Badge>
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ),
            },

            {
              label: "Stock History",
              content: (
                <div className="my-4 w-full">
                  <StockHistories stockId={stockId || undefined} stock={stock} />
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};
