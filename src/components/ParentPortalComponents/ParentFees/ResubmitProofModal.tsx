"use client";

import { useState } from "react";
import { ParentPaymentHistoryEntry } from "@/api/parent-fees";
import { ProofUploader } from "@/components/PaymentProof/ProofUploader";
import { ResponsiveSheet } from "@/components/PaymentProof/ResponsiveSheet";
import { toast } from "@/components/Toast";
import { Textarea } from "@/components/ui/textarea";
import { useResubmitPaymentProof } from "@/hooks/queryHooks/useParentFees";
import { getApiErrorReason } from "@/lib/apiError";
import { UploadedProof } from "@/lib/payment-proof";
import { useStudentFilterStore } from "@/store/parent";

/** A rejected payment keeps its amount and fee items; the parent only swaps the receipt and it returns to the school's queue. */
export const ResubmitProofModal = ({
  payment,
  open,
  setOpen,
}: {
  payment: ParentPaymentHistoryEntry;
  open: boolean;
  setOpen: (open: boolean) => void;
}) => {
  const { selectedStudentId } = useStudentFilterStore();
  const [proofs, setProofs] = useState<UploadedProof[]>([]);
  const [note, setNote] = useState("");
  const { mutate, isPending } = useResubmitPaymentProof(selectedStudentId);

  const handleSubmit = () => {
    if (proofs.length === 0) return;
    mutate(
      { paymentId: payment.id, paymentProofUrls: proofs.map(proof => proof.url), note: note.trim() || undefined },
      {
        onSuccess: data => {
          toast({
            title: data.message || "Receipt sent again",
            description: "The school will review your payment again.",
            type: "success",
          });
          setProofs([]);
          setNote("");
          setOpen(false);
        },
        onError: (error: unknown) => toast({ title: "Could not send receipt", description: getApiErrorReason(error), type: "error" }),
      },
    );
  };

  return (
    <ResponsiveSheet
      open={open}
      setOpen={setOpen}
      title="Upload a new receipt"
      actionLabel={isPending ? "Sending…" : "Send for review"}
      onAction={handleSubmit}
      actionDisabled={isPending || proofs.length === 0}
    >
      <div className="border-border-default flex flex-col gap-1 rounded-md border p-3">
        <div className="flex justify-between text-sm">
          <span className="text-text-muted">Amount</span>
          <span className="text-text-default font-medium">₦{payment.amount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-text-muted">Invoice</span>
          <span className="text-text-default font-medium">{payment.invoiceNumber}</span>
        </div>
      </div>

      {payment.note && (
        <div className="bg-bg-badge-red text-text-destructive rounded-md p-3 text-xs">
          <span className="font-semibold">Why it was rejected: </span>
          {payment.note}
        </div>
      )}

      <ProofUploader proofs={proofs} onChange={setProofs} disabled={isPending} />

      <div className="flex flex-col gap-2">
        <div className="text-text-default text-sm font-medium">Message to the school (optional)</div>
        <Textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="e.g. Here is the clearer copy of the transfer slip"
          className="min-h-20"
        />
      </div>
    </ResponsiveSheet>
  );
};
