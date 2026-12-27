"use client";

import { PageSkeleton } from "@/components/PageSkeleton";
import { IndeterminateCircleFill } from "@digenty/icons";
import { useParams } from "next/navigation";
import { useMemo } from "react";

import { BackLink } from "@/components/BackLink";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { PastelCard } from "@/components/PastelCard";
import { Badge } from "@/components/ui/badge";
import { useGetExpenseCategoryById, useGetExpenseSummary } from "@/hooks/queryHooks/useExpense";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { canViewExpenses } from "@/lib/permissions/expenses";

import { ExpensesHeader } from "../ExpensesHeader";
import { ExpensesSearchAndFilter } from "../ExpensesSearchAndFilter";
import { ExpensesTable } from "../ExpensesTable";
import { ExpenseCategoryItem, extractExpenseRecord, extractExpenseSummary, formatNaira } from "../types";
import { SavedExpenseView, useExpenseFilters, useSavedExpenseView } from "../useExpenseFilters";

export const CategoryExpenses = () => {
  const params = useParams();
  const categoryId = Number(params?.id);
  const storageKey = `expenses:category-view:${categoryId}`;

  // Wait for the saved filters to be read, so the first fetch already uses them.
  const { loaded, value } = useSavedExpenseView(storageKey);
  if (!loaded) return <PageSkeleton />;
  return <CategoryExpensesView categoryId={categoryId} saved={value} storageKey={storageKey} />;
};

const CategoryExpensesView = ({ categoryId, saved, storageKey }: { categoryId: number; saved?: SavedExpenseView; storageKey: string }) => {
  const { filters, setFilters, page, setPage, isBranchRestricted, userBranchIds } = useExpenseFilters(
    { categoryId: categoryId || undefined },
    saved,
    storageKey,
  );

  const { data: categoryResp } = useGetExpenseCategoryById(categoryId || undefined);
  const category = useMemo(() => extractExpenseRecord<ExpenseCategoryItem>(categoryResp), [categoryResp]);

  const {
    data: summaryResp,
    isPending,
    isError,
  } = useGetExpenseSummary({
    branchId: filters.branchId,
    termId: filters.termId,
    categoryId: categoryId || undefined,
  });
  const summary = useMemo(() => extractExpenseSummary(summaryResp), [summaryResp]);

  const categoryName = category?.name ?? "Category";
  const expenseCount = summary?.expenseCount ?? summary?.totalCount ?? category?.expenseCount ?? category?.totalExpenses ?? 0;

  useBreadcrumb([
    { label: "Expenses", url: "/staff/expense" },
    { label: "Expense Categories", url: "/staff/expense/expense-categories" },
    { label: categoryName, url: "" },
  ]);

  return (
    <ModulePermissionsWrapper permissionUtility={canViewExpenses}>
      <div className="flex flex-col gap-6 p-4 md:p-8">
        <div className="md:hidden">
          <BackLink href="/staff/expense/expense-categories" />
        </div>

        <ExpensesHeader
          title={categoryName}
          filters={filters}
          setFilters={setFilters}
          showCategoriesLink={false}
          isBranchRestricted={isBranchRestricted}
          userBranchIds={userBranchIds}
          titleAdornment={
            <Badge className="border-border-default bg-bg-badge-lime text-bg-basic-lime-strong rounded-md border text-xs font-medium">
              {isPending || isError ? "" : `${expenseCount} `}Expenses
            </Badge>
          }
        />

        <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
          <PastelCard
            tone="pink"
            title="Total Expenses"
            icon={<IndeterminateCircleFill fill="var(--color-icon-default)" />}
            value={formatNaira(summary?.totalAmount ?? summary?.totalExpenses ?? 0)}
            loading={isPending}
            error={isError}
          />

          <PastelCard
            tone="yellow"
            title="Expense Count"
            icon={<IndeterminateCircleFill fill="var(--color-icon-default)" />}
            value={String(expenseCount)}
            loading={isPending}
            error={isError}
          />
        </div>

        <div className="border-border-default bg-bg-default shadow-light space-y-4 rounded-2xl border p-4 md:p-5">
          <ExpensesSearchAndFilter filters={filters} setFilters={setFilters} showCategoryFilter={false} />

          <ExpensesTable filters={filters} page={page} setPage={setPage} showCategory={false} />
        </div>
      </div>
    </ModulePermissionsWrapper>
  );
};
