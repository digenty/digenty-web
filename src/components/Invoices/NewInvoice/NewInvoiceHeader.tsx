import { Eye, EyeClose, Save, SendPlane } from "@digenty/icons";
import React from "react";
import { BackButton } from "@/components/BackButton";
import { Button } from "../../ui/button";
import { Spinner } from "@/components/ui/spinner";
import { INVOICE_STEPS, useInvoiceStep } from "./step";
import { Badge } from "../../ui/badge";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";

type PreviewProps = {
  openPreview: boolean;
  onPreviewToggle: (open: boolean) => void;
  onSendInvoice: () => void;
  isPending: boolean;
  onSaveDraft: () => void;
  isDraftPending: boolean;
};

export const NewInvoiceHeader = ({ openPreview, onPreviewToggle, onSendInvoice, isPending, onSaveDraft, isDraftPending }: PreviewProps) => {
  const { step } = useInvoiceStep();
  const stepIndex = INVOICE_STEPS.findIndex(s => s.key === step);

  const current = stepIndex + 1;
  const total = INVOICE_STEPS.length;

  useBreadcrumb([
    { label: "Invoices", url: "/staff/invoices" },
    { label: "New Invoice", url: "" },
  ]);

  const draftButton = (
    <Button
      onClick={onSaveDraft}
      disabled={isDraftPending}
      className="bg-bg-default text-text-default border-border-default flex h-10 w-1/2 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium md:w-36"
    >
      {isDraftPending ? <Spinner className="size-4" /> : <Save fill="var(--color-icon-default-muted)" />}
      Save as Draft
    </Button>
  );

  return (
    <div className="mb-3">
      <div className="px-4 pt-3 md:hidden">
        <BackButton />
      </div>

      <div className="border-border-default flex items-center justify-between gap-3 px-4 py-3 md:flex-row md:px-8">
        <div className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">New Invoice</div>

        <Badge className="text-text-subtle bg-bg-badge-default block h-6 rounded-sm p-1 md:hidden">
          {current}/{total}
        </Badge>
        <div className="hidden gap-1 md:flex md:justify-between">
          <Button
            onClick={() => onPreviewToggle(!openPreview)}
            className="bg-bg-default text-text-default border-border-default flex h-10 w-1/2 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium md:w-fit"
          >
            {!openPreview ? (
              <>
                <Eye fill="var(--color-icon-default-muted)" /> Preview
              </>
            ) : (
              <div className="flex items-center gap-1">
                <EyeClose fill="var(--color-icon-default-muted)" /> Hide Preview
              </div>
            )}
          </Button>
          {draftButton}
          <Button
            onClick={onSendInvoice}
            disabled={isPending}
            className="hidden h-10 items-center gap-1.5 rounded-xl bg-[#FFB8E8] px-4 text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]! md:flex"
          >
            {isPending ? <Spinner className="size-4" /> : <SendPlane fill="#1c1b29" />}
            Send Invoice
          </Button>
        </div>
      </div>
      <div className="border-border-default flex gap-2.5 border-b px-4 py-2 md:hidden">
        {draftButton}
        <Button
          onClick={() => onPreviewToggle(!openPreview)}
          className="bg-bg-default text-text-default border-border-default flex h-10 w-1/2 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium md:w-fit"
        >
          {!openPreview ? (
            <>
              <Eye fill="var(--color-icon-default-muted)" /> Preview
            </>
          ) : (
            <div className="flex items-center gap-1">
              <EyeClose fill="var(--color-icon-default-muted)" /> Hide Preview
            </div>
          )}
        </Button>
      </div>
    </div>
  );
};
