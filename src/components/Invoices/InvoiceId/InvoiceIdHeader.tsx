"use client";
import { DeleteBin, Edit, Printer } from "@digenty/icons";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useRouter } from "next/navigation";
import { useDeleteInvoice, useDownloadInvoicePdf } from "@/hooks/queryHooks/useInvoice";
import { toast } from "@/components/Toast";
import { ConfirmDelete } from "@/components/ConfirmDelete";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canDeleteInvoices, canManageInvoices } from "@/lib/permissions/invoices";
import { getApiErrorReason } from "@/lib/apiError";
import { getBadge } from "@/components/StudentAndParent/Students/StudentProfile/StudentInvoiceTable";
import { canDeleteInvoiceStatus, formatInvoiceStatus } from "@/components/Invoices/types";

type InvoiceIdHeaderProps = {
  invoiceNumber?: string;
  invoiceId?: number;
  urlInvoiceId?: string;
  loading: boolean;
  status?: string;
};

export const InvoiceIdHeader = ({ invoiceNumber, invoiceId, urlInvoiceId, loading, status }: InvoiceIdHeaderProps) => {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { mutate: deleteInvoice, isPending: deleting } = useDeleteInvoice();
  const { mutate: downloadPdf, isPending: downloadingPdf } = useDownloadInvoicePdf();

  useBreadcrumb([
    { label: "Invoices", url: "/staff/invoices" },
    { label: "Invoice Details", url: "" },
  ]);

  const handleDelete = () => {
    if (!invoiceId) return;
    deleteInvoice(String(invoiceId), {
      onSuccess: () => {
        toast({ title: "Invoice deleted", type: "success" });
        setConfirmOpen(false);
        router.push("/staff/invoices");
      },
      onError: (error: unknown) => {
        toast({ title: "Failed to delete invoice", description: getApiErrorReason(error), type: "error" });
      },
    });
  };

  const handleDownloadPdf = () => {
    if (!urlInvoiceId) return;
    downloadPdf(urlInvoiceId, {
      onSuccess: url => {
        if (!url) {
          toast({ title: "Failed to generate PDF", description: "Please try again in a moment.", type: "error" });
          return;
        }
        window.open(url, "_blank", "noopener,noreferrer");
      },
      onError: (error: unknown) => {
        toast({ title: "Failed to download PDF", description: getApiErrorReason(error), type: "error" });
      },
    });
  };

  return (
    <div className="flex flex-col gap-3 md:flex-row md:justify-between">
      {loading || !invoiceNumber ? (
        <Skeleton className="bg-bg-input-soft h-10 w-56 rounded-xl" />
      ) : (
        <div className="flex min-w-0 flex-col gap-1">
          <button
            type="button"
            onClick={() => router.push("/staff/invoices")}
            className="text-text-muted hover:text-text-default w-fit cursor-pointer text-sm"
          >
            ← Invoices
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">{invoiceNumber}</h1>
            {status && getBadge(formatInvoiceStatus(status))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        {loading || !invoiceId ? (
          <>
            <Skeleton className="bg-bg-input-soft h-10 w-24 rounded-xl" />
            <Skeleton className="bg-bg-input-soft h-10 w-32 rounded-xl" />
            <Skeleton className="bg-bg-input-soft h-10 w-20 rounded-xl" />
          </>
        ) : (
          <>
            <PermissionCheck permissionUtility={canManageInvoices}>
              <Button
                onClick={() => router.push(`/staff/invoices/edit-invoice?id=${invoiceId}`)}
                className="bg-bg-default border-border-default text-text-default hover:bg-bg-state-secondary-hover! flex h-10 items-center gap-1.5 rounded-xl border px-4"
              >
                <Edit fill="var(--color-icon-default-muted)" />
                Edit Invoice
              </Button>
            </PermissionCheck>
            <Button
              onClick={handleDownloadPdf}
              disabled={downloadingPdf || !urlInvoiceId}
              className="border-border-default bg-bg-default text-text-default hover:bg-bg-state-secondary-hover! flex h-10 items-center gap-1.5 rounded-xl border px-4 disabled:opacity-60"
            >
              {downloadingPdf ? <Spinner className="size-4" /> : <Printer fill="var(--color-icon-default-muted)" />}
              {downloadingPdf ? "..." : "Print"}
            </Button>
            {canDeleteInvoiceStatus(status) && (
              <PermissionCheck permissionUtility={canDeleteInvoices}>
                <Button
                  onClick={() => setConfirmOpen(true)}
                  className="bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover! flex h-10 items-center gap-1.5 rounded-xl px-4"
                >
                  <DeleteBin fill="var(--color-icon-white-default)" />
                  Delete
                </Button>
              </PermissionCheck>
            )}
          </>
        )}
      </div>

      <ConfirmDelete
        open={confirmOpen}
        setOpen={setConfirmOpen}
        title="Delete Invoice?"
        actionLabel="Delete Invoice"
        isPending={deleting}
        onConfirm={handleDelete}
      >
        You are about to permanently delete invoice {invoiceNumber}. This action cannot be undone.
      </ConfirmDelete>
    </div>
  );
};
