"use client";

import { useState } from "react";
import { PendingFeeItem, ReceiptPaymentMethod } from "@/api/parent-fees";
import { ProofUploader } from "@/components/PaymentProof/ProofUploader";
import { ResponsiveSheet } from "@/components/PaymentProof/ResponsiveSheet";
import { toast } from "@/components/Toast";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useGetPayFeesData, useRecordPayment, useSubmitReceipt } from "@/hooks/queryHooks/useParentFees";
import { getApiErrorReason } from "@/lib/apiError";
import { UploadedProof } from "@/lib/payment-proof";
import { useStudentFilterStore } from "@/store/parent";
import { FeeItemRow, getAmountError } from "./FeePicker";

const METHODS: { value: ReceiptPaymentMethod; label: string }[] = [
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "POS", label: "POS" },
  { value: "CASH", label: "Cash deposit" },
  { value: "CHEQUE", label: "Cheque" },
];

const today = () => new Date().toISOString().slice(0, 10);

/**
 * For money already sent (e.g. a transfer made from a banking app). The parent ticks the fees it paid for, so the school sees
 * exactly what it covers. If they don't know, they can switch to "not sure" and send just an amount; the school applies it.
 */
export const SendReceiptModal = ({
  open,
  setOpen,
  termId,
  invoiceId,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  termId?: number;
  /** Set when a student has several invoices and the parent opened this from one of them. */
  invoiceId?: number;
}) => {
  const { selectedStudentId } = useStudentFilterStore();
  const { data: payFees, isLoading: loadingFees, isError: feesFailed } = useGetPayFeesData(selectedStudentId, termId);
  const recordPayment = useRecordPayment(selectedStudentId);
  const submitReceipt = useSubmitReceipt(selectedStudentId);

  const [notSure, setNotSure] = useState(false);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [amounts, setAmounts] = useState<Record<number, number>>({});
  const [amount, setAmount] = useState("");
  const [paidOn, setPaidOn] = useState(today());
  const [method, setMethod] = useState<ReceiptPaymentMethod>("BANK_TRANSFER");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [proofs, setProofs] = useState<UploadedProof[]>([]);
  const [touched, setTouched] = useState(false);

  const requiredFees = payFees?.requiredFees ?? [];
  const optionalFees = payFees?.optionalFees ?? [];
  const allFees: PendingFeeItem[] = [...requiredFees, ...optionalFees];
  const hasFees = allFees.some(fee => !(fee.payableAmounts !== null && fee.payableAmounts.length === 0));
  // No fees to pick from (nothing outstanding, or they failed to load): the amount form is the only way to send a receipt.
  const amountMode = notSure || (!loadingFees && (feesFailed || !hasFees));

  const selected = allFees.filter(fee => checked.has(fee.studentFeeItemId));
  const amountFor = (fee: PendingFeeItem) => amounts[fee.studentFeeItemId] ?? fee.balance;
  const feesTotal = selected.reduce((sum, fee) => sum + amountFor(fee), 0);
  const total = amountMode ? Number(amount) : feesTotal;
  const isPending = recordPayment.isPending || submitReceipt.isPending;

  const errors = {
    fees: !amountMode && selected.length === 0 ? "Choose the fees you paid for" : undefined,
    amounts: !amountMode && selected.some(fee => getAmountError(fee, amountFor(fee)) !== null) ? "Fix the amounts marked in red" : undefined,
    amount: amountMode && !(total > 0) ? "Enter the amount you paid" : undefined,
    paidOn: !paidOn ? "Choose the date you paid" : paidOn > today() ? "The date can't be in the future" : undefined,
    proofs: proofs.length === 0 ? "Upload your receipt" : undefined,
  };
  const firstError = errors.fees ?? errors.amounts ?? errors.amount ?? errors.paidOn ?? errors.proofs;

  const toggleFee = (fee: PendingFeeItem) => {
    setChecked(prev => {
      const next = new Set(prev);
      if (next.has(fee.studentFeeItemId)) next.delete(fee.studentFeeItemId);
      else {
        next.add(fee.studentFeeItemId);
        setAmounts(a => ({ ...a, [fee.studentFeeItemId]: fee.balance }));
      }
      return next;
    });
  };

  const reset = () => {
    setNotSure(false);
    setChecked(new Set());
    setAmounts({});
    setAmount("");
    setPaidOn(today());
    setMethod("BANK_TRANSFER");
    setReference("");
    setNote("");
    setProofs([]);
    setTouched(false);
  };

  const onDone = (message?: string) => {
    toast({ title: message || "Receipt sent", description: "The school will confirm it before it shows in your balance.", type: "success" });
    reset();
    setOpen(false);
  };
  const onFail = (error: unknown) => toast({ title: "Could not send receipt", description: getApiErrorReason(error), type: "error" });

  const handleSubmit = () => {
    setTouched(true);
    if (firstError) return;
    const common = {
      paidOn,
      method,
      reference: reference.trim() || undefined,
      note: note.trim() || undefined,
      paymentProofUrls: proofs.map(proof => proof.url),
    };

    if (amountMode) {
      submitReceipt.mutate({ ...common, amount: total, termId, invoiceId }, { onSuccess: data => onDone(data.message), onError: onFail });
      return;
    }
    if (!payFees) return;
    recordPayment.mutate(
      {
        ...common,
        studentFeeId: payFees.studentFeeId,
        invoiceId,
        items: selected.map(fee => ({ studentFeeItemId: fee.studentFeeItemId, amount: amountFor(fee) })),
        paymentProofUrl: proofs[0].url,
      },
      { onSuccess: data => onDone(data.message), onError: onFail },
    );
  };

  const fieldError = (message?: string) => (touched && message ? <p className="text-text-destructive text-xs font-light">{message}</p> : null);

  const feeList = (title: string, fees: PendingFeeItem[]) =>
    fees.length > 0 && (
      <div className="flex flex-col gap-2">
        <div className="text-text-muted text-xs font-medium uppercase">{title}</div>
        {fees.map(fee => (
          <FeeItemRow
            key={fee.studentFeeItemId}
            fee={fee}
            checked={checked.has(fee.studentFeeItemId)}
            onCheck={() => toggleFee(fee)}
            amount={checked.has(fee.studentFeeItemId) ? amountFor(fee) : 0}
            onAmountChange={(id, value) => setAmounts(a => ({ ...a, [id]: value }))}
          />
        ))}
      </div>
    );

  return (
    <ResponsiveSheet
      open={open}
      setOpen={setOpen}
      title="Send a receipt"
      actionLabel={isPending ? "Sending…" : total > 0 ? `Send receipt (₦${total.toLocaleString()})` : "Send receipt"}
      onAction={handleSubmit}
      actionDisabled={isPending}
    >
      <p className="text-text-muted text-xs">Already paid? Tell the school which fees the money was for and attach your receipt.</p>

      {!amountMode && (
        <div className="flex flex-col gap-3">
          <div className="text-text-default text-sm font-medium">Which fees did you pay for?</div>
          {loadingFees ? (
            <>
              <Skeleton className="bg-bg-input-soft h-16 w-full rounded-md" />
              <Skeleton className="bg-bg-input-soft h-16 w-full rounded-md" />
            </>
          ) : (
            <>
              {feeList("Required fees", requiredFees)}
              {feeList("Optional fees", optionalFees)}
            </>
          )}
          {fieldError(errors.fees ?? errors.amounts)}
          {!loadingFees && (
            <button type="button" onClick={() => setNotSure(true)} className="text-text-informative w-fit text-xs font-medium underline">
              I&apos;m not sure which fees. Just send the amount
            </button>
          )}
        </div>
      )}

      {amountMode && (
        <div className="flex flex-col gap-2">
          <div className="text-text-default text-sm font-medium">Amount paid (₦)</div>
          <Input type="number" min={0} inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" />
          {fieldError(errors.amount)}
          <p className="text-text-muted text-xs">The school will apply this to your child&apos;s fees when they review it.</p>
          {notSure && hasFees && (
            <button type="button" onClick={() => setNotSure(false)} className="text-text-informative w-fit text-xs font-medium underline">
              Choose the fees instead
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="text-text-default text-sm font-medium">Date paid</div>
          <Input type="date" max={today()} value={paidOn} onChange={e => setPaidOn(e.target.value)} />
          {fieldError(errors.paidOn)}
        </div>
        <div className="flex flex-col gap-2">
          <div className="text-text-default text-sm font-medium">Payment method</div>
          <Select value={method} onValueChange={value => setMethod(value as ReceiptPaymentMethod)}>
            <SelectTrigger className="border-border-darker w-full border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-bg-card border-border-default border">
              {METHODS.map(option => (
                <SelectItem key={option.value} value={option.value} className="text-text-default">
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-text-default text-sm font-medium">Reference (optional)</div>
        <Input value={reference} onChange={e => setReference(e.target.value)} placeholder="Transfer reference or teller number" />
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-text-default text-sm font-medium">Receipt</div>
        <ProofUploader proofs={proofs} onChange={setProofs} disabled={isPending} />
        {fieldError(errors.proofs)}
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-text-default text-sm font-medium">Note (optional)</div>
        <Textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Anything the school should know" className="min-h-20" />
      </div>
    </ResponsiveSheet>
  );
};
