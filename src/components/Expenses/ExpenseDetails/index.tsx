"use client";

import { Calendar, DeleteBin, Download2, Edit, File, MapPin, User, Wallet } from "@digenty/icons";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { ReactNode, useMemo, useState } from "react";

import { Avatar } from "@/components/Avatar";
import { BackLink } from "@/components/BackLink";
import { ModulePermissionsWrapper } from "@/components/ModulePermissionsWrapper";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useGetExpenseById } from "@/hooks/queryHooks/useExpense";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { canDeleteExpenses, canManageExpenses, canViewExpenses } from "@/lib/permissions/expenses";

import { ExpenseCategoryBadge, PaymentMethodCell } from "../Columns";
import { DeleteExpenseModal } from "../DeleteExpenseModal";
import {
  expenseAddedByOf,
  expenseBranchNameOf,
  expenseCategoryNameOf,
  ExpenseListItem,
  expenseTitleOf,
  extractExpenseRecord,
  formatExpenseDate,
  formatFileSize,
  formatNaira,
} from "../types";

const DetailRow = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <div className="border-border-default flex items-center justify-between gap-4 border-b py-3 last:border-b-0">
    <div className="text-text-muted flex items-center gap-2 text-sm">
      {icon}
      <span>{label}</span>
    </div>
    <div className="text-text-default text-right text-sm font-medium">{children}</div>
  </div>
);

const isImagePath = (path?: string) => !!path && /\.(png|jpe?g|gif|webp|avif)$/i.test(path.split("?")[0]);

const fileNameOf = (expense?: ExpenseListItem | null) => {
  if (expense?.receiptName) return expense.receiptName;
  const path = expense?.receiptPath;
  if (!path) return "";
  return decodeURIComponent(path.split("?")[0].split("/").pop() ?? "receipt");
};

const ExpenseDetailsContent = () => {
  const params = useParams();
  const router = useRouter();
  const expenseId = Number(params?.id);

  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: rawData, isLoading } = useGetExpenseById(expenseId || undefined);
  const expense = useMemo(() => extractExpenseRecord<ExpenseListItem>(rawData), [rawData]);

  const title = expenseTitleOf(expense);
  const addedBy = expenseAddedByOf(expense);
  const receiptName = fileNameOf(expense);

  useBreadcrumb([
    { label: "Expenses", url: "/staff/expense" },
    { label: title || "Detail", url: "" },
  ]);

  if (isLoading) {
    return (
      <div>
        <div className="md:hidden">
          <BackLink href="/staff/expense" />
        </div>
        <div className="flex h-60 items-center justify-center">
          <Spinner className="size-12" />
        </div>
      </div>
    );
  }

  return (
    <>
      {confirmDelete && (
        <DeleteExpenseModal open={confirmDelete} setOpen={setConfirmDelete} expense={expense} onDeleted={() => router.push("/staff/expense")} />
      )}

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 md:p-8">
        <div className="md:hidden">
          <BackLink href="/staff/expense" />
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 space-y-1">
            <button
              type="button"
              onClick={() => router.push("/staff/expense")}
              className="text-text-muted hover:text-text-default hidden w-fit cursor-pointer text-sm md:block"
            >
              ← Expenses
            </button>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">{title || "Expense"}</h1>
              <ExpenseCategoryBadge name={expenseCategoryNameOf(expense)} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <PermissionCheck permissionUtility={canDeleteExpenses}>
              <Button
                onClick={() => setConfirmDelete(true)}
                className="border-border-default bg-bg-default! hover:bg-bg-state-secondary-hover! text-text-destructive h-10! gap-1.5 rounded-xl border px-4 text-sm font-medium"
              >
                <DeleteBin fill="var(--color-icon-destructive)" className="size-4" /> Delete
              </Button>
            </PermissionCheck>
            <PermissionCheck permissionUtility={canManageExpenses}>
              <Button
                onClick={() => expense?.id && router.push(`/staff/expense/add-expense?id=${expense.id}`)}
                className="h-10! gap-1.5 rounded-xl bg-[#FFB8E8] px-4 text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]!"
              >
                <Edit fill="#1c1b29" className="size-4" /> Edit expense
              </Button>
            </PermissionCheck>
          </div>
        </div>

        <div className="border-border-default bg-bg-default shadow-light overflow-hidden rounded-2xl border">
          <div className="bg-[#FFB8E8] px-5 py-5 text-[#1c1b29] md:px-6">
            <p className="text-sm">Amount spent</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{formatNaira(expense?.amount)}</p>
          </div>
          <div className="flex flex-col px-5 py-2 md:px-6">
            <DetailRow icon={<Calendar fill="var(--color-icon-default-muted)" className="size-4" />} label="Date">
              {formatExpenseDate(expense?.date)}
            </DetailRow>

            <DetailRow icon={<Wallet fill="var(--color-icon-default-muted)" className="size-4" />} label="Payment method">
              <PaymentMethodCell method={expense?.paymentMethod} />
            </DetailRow>

            <DetailRow icon={<User fill="var(--color-icon-default-muted)" className="size-4" />} label="Added by">
              <span className="flex items-center gap-2">
                <Avatar url={addedBy.imagePath} className="size-6" />
                <span>{addedBy.name || "-"}</span>
              </span>
            </DetailRow>

            <DetailRow icon={<MapPin fill="var(--color-icon-default-muted)" className="size-4" />} label="Branch">
              {expenseBranchNameOf(expense) || "-"}
            </DetailRow>
          </div>
        </div>

        <div className="border-border-default bg-bg-default shadow-light flex flex-col gap-3 rounded-2xl border p-5 md:p-6">
          <h2 className="text-text-default text-lg font-semibold">Description</h2>
          <p className="text-text-subtle bg-bg-basic-gray-alpha-4 rounded-xl px-4 py-3 text-sm">
            {expense?.description || "No description was added for this expense."}
          </p>
        </div>

        <div className="border-border-default bg-bg-default shadow-light flex flex-col gap-3 rounded-2xl border p-5 md:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-text-default text-lg font-semibold">Receipts &amp; Attachments</h2>
            {!expense?.receiptPath && (
              <span className="rounded-full bg-[#FFF3C4] px-2.5 py-1 text-xs font-medium text-[#8a4b00]">Receipt missing</span>
            )}
          </div>

          {expense?.receiptPath ? (
            <div className="border-border-default flex items-center gap-3 rounded-xl border p-3">
              <div className="bg-bg-input-soft flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl">
                {isImagePath(expense.receiptPath) ? (
                  <Image src={expense.receiptPath} alt={receiptName} width={48} height={48} className="size-12 object-cover" />
                ) : (
                  <File fill="var(--color-icon-default-muted)" className="size-5" />
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-text-default truncate text-sm font-medium">{receiptName}</span>
                {formatFileSize(expense.receiptSize) && <span className="text-text-muted text-xs">{formatFileSize(expense.receiptSize)}</span>}
              </div>

              <a
                href={expense.receiptPath}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="hover:bg-bg-state-ghost-hover flex size-9 items-center justify-center rounded-xl"
                aria-label={`Download ${receiptName}`}
              >
                <Download2 fill="var(--color-icon-default-muted)" className="size-4" />
              </a>
            </div>
          ) : (
            <p className="text-text-muted border-border-default rounded-xl border border-dashed px-4 py-8 text-center text-sm">
              No receipt was attached to this expense.
            </p>
          )}
        </div>
      </div>
    </>
  );
};

export const ExpenseDetails = () => (
  <ModulePermissionsWrapper permissionUtility={canViewExpenses}>
    <ExpenseDetailsContent />
  </ModulePermissionsWrapper>
);
