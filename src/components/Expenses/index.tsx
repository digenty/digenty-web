"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { PageSkeleton } from "@/components/PageSkeleton";
import { FolderReduce, IndeterminateCircleFill } from "@digenty/icons";
import { useMemo } from "react";

import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { PastelCard } from "@/components/PastelCard";
import { useGetExpenseSummary } from "@/hooks/queryHooks/useExpense";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { canViewExpenses } from "@/lib/permissions/expenses";

import { ExpensesHeader } from "./ExpensesHeader";
import { ExpensesSearchAndFilter } from "./ExpensesSearchAndFilter";
import { ExpensesTable } from "./ExpensesTable";
import { extractExpenseSummary, formatNaira } from "./types";
import { SavedExpenseView, useExpenseFilters, useSavedExpenseView } from "./useExpenseFilters";

const STORAGE_KEY = "expenses:list-view";

// Wait for the saved filters to be read, so the first fetch already uses them.
export const ExpensesMain = () => {
  const { loaded, value } = useSavedExpenseView(STORAGE_KEY);
  if (!loaded) return <PageSkeleton />;
  return <ExpensesMainView saved={value} />;
};

const ExpensesMainView = ({ saved }: { saved?: SavedExpenseView }) => {
  const { filters, setFilters, page, setPage, isBranchRestricted, userBranchIds } = useExpenseFilters({}, saved, STORAGE_KEY);

  useBreadcrumb([{ label: "Expenses", url: "/staff/expense" }]);

  const {
    data: summaryResp,
    isPending,
    isError,
  } = useGetExpenseSummary({
    branchId: filters.branchId,
    categoryId: filters.categoryId,
    termId: filters.termId,
  });

  const summary = useMemo(() => extractExpenseSummary(summaryResp), [summaryResp]);

  const totalAmount = summary?.totalAmount ?? summary?.totalExpenses ?? 0;
  const expenseCount = summary?.expenseCount ?? summary?.totalCount ?? 0;
  const topAmount = Math.min(summary?.topCategoryAmount ?? 0, totalAmount || summary?.topCategoryAmount || 0);
  const otherAmount = Math.max(0, totalAmount - topAmount);
  const topPercent = totalAmount > 0 ? Math.min(100, Math.max(1, Math.round((topAmount / totalAmount) * 100))) : 0;

  return (
    <ModulePermissionsWrapper permissionUtility={canViewExpenses}>
      <div className="flex flex-col gap-6 p-4 md:p-8">
        <ExpensesHeader filters={filters} setFilters={setFilters} isBranchRestricted={isBranchRestricted} userBranchIds={userBranchIds} />

        <div className="grid w-full grid-cols-2 gap-3 md:gap-4 lg:grid-cols-[1fr_1fr_2fr]">
          <PastelCard
            tone="pink"
            title="Total Expenses"
            icon={<IndeterminateCircleFill fill="var(--color-icon-default)" />}
            value={formatNaira(totalAmount)}
            loading={isPending}
            error={isError}
            footer={`${filters.termId ? "Selected term" : "All terms"} · ${filters.branchId ? "selected branch" : "all branches"}`}
          />

          <PastelCard
            tone="blue"
            title="Expense Count"
            icon={<FolderReduce fill="var(--color-icon-default)" />}
            value={String(expenseCount)}
            loading={isPending}
            error={isError}
            footer={
              isPending ? undefined : expenseCount > 0 ? `Avg. ${formatNaira(Math.round(totalAmount / expenseCount))} per expense` : "No expenses yet"
            }
          />

          <div className="border-border-default bg-bg-default shadow-light col-span-2 flex flex-col gap-4 rounded-2xl border p-4 md:p-5 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-text-default text-base font-semibold">Spending by Category</h3>
              {summary?.topCategoryName && <span className="text-text-muted truncate text-xs">Top: {summary.topCategoryName}</span>}
            </div>

            {isPending ? (
              <Skeleton className="bg-bg-input-soft h-16 w-full rounded-xl" />
            ) : isError ? (
              <p className="text-text-muted text-sm">Couldn&apos;t load the spending by category.</p>
            ) : topAmount > 0 ? (
              <>
                <div className="bg-bg-basic-gray-alpha-10 flex h-3 w-full overflow-hidden rounded-full">
                  <div className="h-full bg-[#D6C2FF]" style={{ width: `${topPercent}%` }} />
                  <div className="h-full bg-[#FFD166]" style={{ width: `${100 - topPercent}%` }} />
                </div>
                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-sm bg-[#D6C2FF]" />
                    <span className="text-text-default min-w-0 flex-1 truncate">{summary?.topCategoryName ?? "Top category"}</span>
                    <span className="text-text-default font-semibold">{formatNaira(topAmount)}</span>
                    <span className="text-text-muted w-10 text-right">{topPercent}%</span>
                  </div>
                  {otherAmount > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="size-2.5 shrink-0 rounded-sm bg-[#FFD166]" />
                      <span className="text-text-default min-w-0 flex-1 truncate">All other categories</span>
                      <span className="text-text-default font-semibold">{formatNaira(otherAmount)}</span>
                      <span className="text-text-muted w-10 text-right">{100 - topPercent}%</span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <p className="text-text-muted text-sm">No category spending to show for these filters.</p>
            )}
          </div>
        </div>

        <div className="border-border-default bg-bg-default shadow-light space-y-4 rounded-2xl border p-4 md:p-5">
          <ExpensesSearchAndFilter filters={filters} setFilters={setFilters} />

          <ExpensesTable filters={filters} page={page} setPage={setPage} />
        </div>
      </div>
    </ModulePermissionsWrapper>
  );
};
