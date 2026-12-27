"use client";

import { AlertFill, IndeterminateCircleFill, Store3 } from "@digenty/icons";
import React, { useMemo, useState } from "react";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { PastelCard } from "../PastelCard";
import { StockHeader } from "./StockHeader";
import { StockOverviewTable } from "./StockOverviewTable";
import { StocksSearchAndFilter } from "./StocksSearchAndFilter";
import { StockStatus } from "@/api/stock";
import { useGetStockByStatus } from "@/hooks/queryHooks/useStock";

export const StockMain = () => {
  const user = useLoggedInUser();

  // A staff member with no branch-admin/main access is restricted to their own assigned
  // branch(es) — they shouldn't default to, or be able to switch to, another branch's stock.
  const userBranchIds = useMemo(() => user.branchIds ?? [], [user.branchIds]);
  const hasFullAccess = user.isMain || user.isAdmin || (user.adminBranchIds?.length ?? 0) > 0;
  const isBranchRestricted = !hasFullAccess && userBranchIds.length > 0;
  const restrictedBranchId = isBranchRestricted ? userBranchIds[0] : undefined;

  const [branchId, setBranchId] = useState<number | undefined>(undefined);
  const effectiveBranchId = branchId ?? restrictedBranchId;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StockStatus | undefined>(undefined);
  const [categoryFilter, setCategoryFilter] = useState<number | undefined>(undefined);

  const inStock = useGetStockByStatus("IN_STOCK");
  const lowStock = useGetStockByStatus("LOW_STOCK");
  const outOfStock = useGetStockByStatus("OUT_OF_STOCK");
  const allCounts = [inStock, lowStock, outOfStock];
  const countFailed = allCounts.some(query => query.isError);

  const extractCount = (resp: unknown): number => {
    if (!resp || typeof resp !== "object") return 0;
    const r = resp as Record<string, unknown>;
    if (typeof r.totalElements === "number") return r.totalElements;
    const d = r.data as Record<string, unknown> | undefined;
    if (typeof d?.totalElements === "number") return d.totalElements as number;
    if (Array.isArray(d?.content)) return (d.content as unknown[]).length;
    if (Array.isArray(r.content)) return (r.content as unknown[]).length;
    return 0;
  };

  const inStockCount = extractCount(inStock.data);
  const lowStockCount = extractCount(lowStock.data);
  const outOfStockCount = extractCount(outOfStock.data);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      <StockHeader branchId={effectiveBranchId} setBranchId={setBranchId} isBranchRestricted={isBranchRestricted} userBranchIds={userBranchIds} />

      <div className="grid w-full grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
        <div>
          <PastelCard
            tone="blue"
            title="Total Items"
            icon={<Store3 fill="var(--color-icon-default)" />}
            value={String(inStockCount + lowStockCount + outOfStockCount)}
            loading={!countFailed && allCounts.some(query => query.isPending)}
            error={countFailed}
            footer={inStock.isPending ? undefined : `${inStockCount} in stock`}
          />
        </div>

        <div>
          <PastelCard
            tone="yellow"
            title="Low Stock Items"
            icon={<AlertFill fill="var(--color-icon-default)" />}
            value={String(lowStockCount)}
            loading={lowStock.isPending}
            error={lowStock.isError}
            footer="Below reorder level"
          />
        </div>

        <div className="col-span-2 lg:col-span-1">
          <PastelCard
            tone="pink"
            title="Out of Stock Items"
            footer="Needs restocking"
            icon={<IndeterminateCircleFill fill="var(--color-icon-default)" />}
            value={String(outOfStockCount)}
            loading={outOfStock.isPending}
            error={outOfStock.isError}
          />
        </div>
      </div>

      <div className="border-border-default bg-bg-default shadow-light space-y-4 rounded-2xl border p-4 md:p-5">
        <StocksSearchAndFilter
          search={search}
          setSearch={setSearch}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
        />

        <StockOverviewTable branchId={effectiveBranchId} search={search} statusFilter={statusFilter} categoryFilter={categoryFilter} />
      </div>
    </div>
  );
};
