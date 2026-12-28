"use client";
import { Avatar } from "@/components/Avatar";
import Link from "next/link";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { InvoiceDetailResponse } from "./invoiceIdTypes";
import { UNNAMED_STUDENT } from "../types";
import { Term, Terms } from "@/api/types";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canViewStudentParentRecords } from "@/lib/permissions/students-and-parents";
import { studentPath } from "@/lib/studentDuplicates";
import { toTitleCase } from "@/lib/utils";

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
  // The invoice only carries the term. Its session is known when the term belongs to the active session.
  const user = useLoggedInUser();
  const { data: termList } = useGetTerms(user?.schoolId);
  const session = termList?.data as Terms | undefined;
  const sessionName = session?.terms?.some((t: Term) => t.termId === invoice?.termId) ? session.academicSessionName : "";
  const termName = invoice?.termName ? `${toTitleCase(invoice.termName)}${/term/i.test(invoice.termName) ? "" : " term"}` : "";

  if (loading) {
    return <Skeleton className="bg-bg-input-soft h-52 w-full rounded-2xl" />;
  }

  const overdue = !!invoice?.dueDate && new Date(invoice.dueDate) < new Date() && (invoice?.outstandingBalance ?? 0) > 0;

  const studentName = invoice?.issueTo?.name?.trim() || UNNAMED_STUDENT;
  const studentHref = invoice?.issueTo?.id && canViewStudentParentRecords(user?.permissions) ? studentPath(invoice.issueTo.id) : null;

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
          <p className="text-sm text-[#5b5a6b]">Issued to</p>
          <p className="truncate text-lg font-semibold text-[#1c1b29]">
            {studentHref ? (
              <Link href={studentHref} className="underline-offset-4 hover:underline">
                {studentName}
              </Link>
            ) : (
              studentName
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-5 p-5 md:grid-cols-3 md:p-6">
        <Field label="Issued date">{formatDate(invoice?.issuedDate)}</Field>
        <Field label="Due date" className={overdue ? "[&>span:last-child]:text-orange-700" : ""}>
          {formatDate(invoice?.dueDate)}
        </Field>
        <Field label="Term & session">{[sessionName, termName].filter(Boolean).join(" · ") || "-"}</Field>
        <Field label="Branch">{invoice?.branchName ?? "-"}</Field>
        <Field label="Last updated">{formatDate(invoice?.lastUpdated)}</Field>
        <Field label="Updated by">{invoice?.lastUpdatedBy?.name ?? "-"}</Field>
      </div>
    </div>
  );
};
