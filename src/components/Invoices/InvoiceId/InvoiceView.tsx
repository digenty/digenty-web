"use client";
import { Avatar } from "@/components/Avatar";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { InvoiceDetailResponse } from "./invoiceIdTypes";

type InvoiceViewProps = {
  invoice?: InvoiceDetailResponse;
  loading: boolean;
};

const formatDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString() : "-");

const Field = ({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) => (
  <div className={`flex flex-col gap-1 ${className}`}>
    <span className="text-text-muted text-xs">{label}</span>
    <span className="text-text-default text-base font-medium">{children}</span>
  </div>
);

const getInitials = (name?: string) =>
  (name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join("");

export const InvoiceView = ({ invoice, loading }: InvoiceViewProps) => {
  if (loading) {
    return <Skeleton className="bg-bg-input-soft h-52 w-full rounded-2xl" />;
  }

  const overdue = !!invoice?.dueDate && new Date(invoice.dueDate) < new Date() && (invoice?.outstandingBalance ?? 0) > 0;

  return (
    <div className="border-border-default bg-bg-default shadow-light grid overflow-hidden rounded-2xl border lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="flex items-center gap-4 bg-[#FFE4F5] p-5 md:p-6">
        {invoice?.issueTo?.avatar ? (
          <Avatar className="size-14" url={invoice.issueTo.avatar} />
        ) : (
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#FFB8E8] text-lg font-semibold text-[#1c1b29]">
            {getInitials(invoice?.issueTo?.name) || "-"}
          </span>
        )}
        <div className="min-w-0">
          <p className="text-text-muted text-sm">Issued to</p>
          <p className="truncate text-lg font-semibold text-[#1c1b29]">{invoice?.issueTo?.name ?? "-"}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-5 p-5 md:grid-cols-3 md:p-6">
        <Field label="Issued date">{formatDate(invoice?.issuedDate)}</Field>
        <Field label="Due date" className={overdue ? "[&>span:last-child]:text-orange-700" : ""}>
          {formatDate(invoice?.dueDate)}
        </Field>
        <Field label="Term & session">{invoice?.termName ?? "-"}</Field>
        <Field label="Branch">{invoice?.branchName ?? "-"}</Field>
        <Field label="Last updated">{formatDate(invoice?.lastUpdated)}</Field>
        <Field label="Updated by">{invoice?.lastUpdatedBy?.name ?? "-"}</Field>
      </div>
    </div>
  );
};
