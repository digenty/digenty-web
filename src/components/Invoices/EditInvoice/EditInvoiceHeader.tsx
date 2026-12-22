import { Eye, EyeClose, SendPlane } from "@digenty/icons";
import React from "react";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { X } from "lucide-react";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";

type Props = {
  openPreview: boolean;
  onPreviewToggle: (open: boolean) => void;
  onSaveChanges: () => void;
  isPending: boolean;
};

export const EditInvoiceHeader = ({ openPreview, onPreviewToggle, onSaveChanges, isPending }: Props) => {
  useBreadcrumb([
    { label: "Invoices", url: "/staff/invoices" },
    { label: "Edit Invoice", url: "" },
  ]);
  return (
    <div className="mb-3">
      <div className="px-4 pt-3 md:hidden">
        <BackButton />
      </div>

      <div className="border-border-default flex items-center justify-between gap-3 px-4 py-3 md:flex-row md:px-8">
        <div className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">Edit Invoice</div>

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
          <Button className="bg-bg-default text-text-default border-border-default flex h-10 w-fit items-center gap-1.5 rounded-xl border px-4 text-sm font-medium">
            <X className="text-icon-default-muted" /> Cancel
          </Button>
          <Button
            onClick={onSaveChanges}
            disabled={isPending}
            className="hidden h-10 items-center gap-1.5 rounded-xl bg-[#FFB8E8] px-4 text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]! md:flex"
          >
            {isPending ? <Spinner className="size-4" /> : <SendPlane fill="#1c1b29" />}
            Save Changes
          </Button>
        </div>
      </div>
      <div className="border-border-default flex gap-2.5 border-b px-4 py-2 md:hidden">
        <Button
          onClick={() => onPreviewToggle(!openPreview)}
          className="bg-bg-default text-text-default border-border-default flex h-10 w-full items-center gap-1.5 rounded-xl border px-4 text-sm font-medium md:w-fit"
        >
          <Eye fill="var(--color-icon-default-muted)" /> Preview
        </Button>
      </div>
    </div>
  );
};
