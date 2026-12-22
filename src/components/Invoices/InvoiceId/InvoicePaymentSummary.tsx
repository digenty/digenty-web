"use client";
import { AddFill } from "@digenty/icons";
import React from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { formatNaira } from "@/components/Invoices/types";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageInvoices } from "@/lib/permissions/invoices";

type InvoicePaymentSummaryProps = {
  invoiceId?: number;
  totalAmount?: number;
  totalPaid?: number;
  outstandingBalance?: number;
  paymentProgress?: number;
  loading: boolean;
};

export const InvoicePaymentSummary = ({
  invoiceId,
  totalAmount,
  totalPaid,
  outstandingBalance,
  paymentProgress = 0,
  loading,
}: InvoicePaymentSummaryProps) => {
  const router = useRouter();

  if (loading) {
    return <Skeleton className="bg-bg-input-soft h-80 w-full rounded-2xl lg:w-1/3" />;
  }

  const isFullyPaid = (outstandingBalance ?? 0) <= 0;

  return (
    <div className="border-border-default bg-bg-default shadow-light flex w-full flex-col rounded-2xl border p-6 lg:w-1/3">
      <div>
        <div className="text-text-default mb-4 text-lg font-semibold">Payment Summary</div>

        <div className="mb-3 flex items-end justify-between">
          <div className="text-text-default text-4xl font-semibold tracking-tight">{paymentProgress}%</div>
          <div className="text-text-muted text-sm">paid</div>
        </div>
        <div className="bg-bg-basic-gray-alpha-10 h-2.5 w-full overflow-hidden rounded-full">
          <div className="h-full rounded-full bg-[#FFD166]" style={{ width: `${Math.min(100, Math.max(0, paymentProgress))}%` }} />
        </div>
      </div>

      <div className="border-border-default mt-6 mb-4 flex justify-between border-b border-dashed pb-3">
        <div className="text-text-subtle text-sm font-normal">Total Amount</div>
        <div className="text-text-default text-sm font-normal">{formatNaira(totalAmount)}</div>
      </div>
      <div className="flex justify-between">
        <div className="text-text-subtle text-sm font-normal">Total Paid</div>
        <div className="text-text-success text-sm font-semibold">{formatNaira(totalPaid)}</div>
      </div>
      <div className="mt-4 flex justify-between">
        <div className="text-text-subtle text-sm font-normal">Outstanding Balance</div>
        <div className="text-text-destructive text-base font-semibold">{formatNaira(outstandingBalance)}</div>
      </div>

      <div className="mt-4">
        <PermissionCheck permissionUtility={canManageInvoices}>
          <Button
            onClick={() => router.push(`/staff/invoices/add-payment?invoiceId=${invoiceId}`)}
            disabled={isFullyPaid}
            className="mt-2 flex h-11 w-full items-center gap-1.5 rounded-xl bg-[#FFB8E8] text-[#1c1b29] hover:bg-[#ffa6e2]! disabled:opacity-50"
          >
            <AddFill fill="#1c1b29" />
            {isFullyPaid ? "Fully Paid" : "Record payment"}
          </Button>
        </PermissionCheck>
      </div>
    </div>
  );
};
