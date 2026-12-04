"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { PageEmptyState } from "@/components/Error/PageEmptyState";
import { StudentFilter } from "../../FilterStudents";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Information } from "@digenty/icons";
import { useGetPayFeesData, useRecordPayment } from "@/hooks/queryHooks/useParentFees";
import { useGetActiveParentPortalTerm, useGetParentPortalTerms } from "@/hooks/queryHooks/useParentLookup";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { useStudentFilterStore } from "@/store/parent";
import { PendingFeeItem } from "@/api/parent-fees";
import { FeeItemRow, getAmountError } from "../FeePicker";
import { TermLookup } from "@/api/parent-lookup";
import { ProofUploader } from "@/components/PaymentProof/ProofUploader";
import { UploadedProof } from "@/lib/payment-proof";
import { toast } from "sonner";
import { getApiErrorReason } from "@/lib/apiError";

export const PayInvoice = () => {
  const user = useLoggedInUser();
  const { selectedStudentId } = useStudentFilterStore();
  const [termSelected, setTermSelected] = useState<TermLookup | null>(null);
  const [checkedRequired, setCheckedRequired] = useState<Set<number>>(new Set());
  const [checkedOptional, setCheckedOptional] = useState<Set<number>>(new Set());
  const [amounts, setAmounts] = useState<Record<number, number>>({});
  const [proofs, setProofs] = useState<UploadedProof[]>([]);

  const { data: activeTerm, isLoading: loadingActiveTerm } = useGetActiveParentPortalTerm();
  const { data: terms, isLoading: loadingTerms } = useGetParentPortalTerms(activeTerm?.academicSessionId);
  const {
    data: payFeesData,
    isLoading: loadingPayFeesData,
    isError: isErrorPayFeesData,
    error: payFeesError,
  } = useGetPayFeesData(selectedStudentId, termSelected?.id);
  const payFeesErrorMessage =
    (payFeesError as { message?: string } | null)?.message ?? "This is our problem, we are looking into it so as to serve you better";
  const recordPayment = useRecordPayment(selectedStudentId);

  useEffect(() => {
    if (activeTerm && !termSelected) {
      setTermSelected(activeTerm);
    }
  }, [activeTerm, termSelected]);

  useEffect(() => {
    setCheckedRequired(new Set());
    setCheckedOptional(new Set());
    setAmounts({});
    setProofs([]);
  }, [selectedStudentId, termSelected?.id]);

  /** Default amount for a newly-checked fee: the full outstanding balance, editable down to whatever was actually paid. */
  const defaultAmountFor = (fee: PendingFeeItem) => fee.balance;

  const toggleRequired = (id: number) => {
    setCheckedRequired(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        const fee = payFeesData?.requiredFees.find(f => f.studentFeeItemId === id);
        if (fee) setAmounts(a => ({ ...a, [id]: defaultAmountFor(fee) }));
      }
      return next;
    });
  };

  const toggleOptional = (id: number) => {
    setCheckedOptional(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        const fee = payFeesData?.optionalFees.find(f => f.studentFeeItemId === id);
        if (fee) setAmounts(a => ({ ...a, [id]: defaultAmountFor(fee) }));
      }
      return next;
    });
  };

  const requiredFees = payFeesData?.requiredFees ?? [];
  const optionalFees = payFeesData?.optionalFees ?? [];
  const selectedRequired = requiredFees.filter(f => checkedRequired.has(f.studentFeeItemId));
  const selectedOptional = optionalFees.filter(f => checkedOptional.has(f.studentFeeItemId));
  const allSelected = [...selectedRequired, ...selectedOptional];
  const totalCost = allSelected.reduce((sum, f) => sum + (amounts[f.studentFeeItemId] ?? f.balance), 0);
  const hasInvalidAmount = allSelected.some(f => getAmountError(f, amounts[f.studentFeeItemId] ?? f.balance) !== null);

  const handlePay = () => {
    if (!payFeesData || allSelected.length === 0 || proofs.length === 0) return;

    recordPayment.mutate(
      {
        studentFeeId: payFeesData.studentFeeId,
        items: allSelected.map(fee => ({
          studentFeeItemId: fee.studentFeeItemId,
          amount: amounts[fee.studentFeeItemId] ?? fee.balance,
        })),
        paymentProofUrl: proofs[0].url,
        paymentProofUrls: proofs.map(proof => proof.url),
      },
      {
        onSuccess: data => {
          // Payments made this way are reviewed by staff before they're credited — the
          // balance won't move yet, so don't imply it's been settled.
          toast.success(data.message || "Payment submitted for review", {
            description: "The school will confirm your payment before it's reflected in your balance.",
          });
          setCheckedRequired(new Set());
          setCheckedOptional(new Set());
          setAmounts({});
          setProofs([]);
        },
        onError: (error: unknown) => toast.error("Failed to record payment", { description: getApiErrorReason(error) }),
      },
    );
  };

  return (
    <div className="flex w-full flex-col gap-10 p-4 md:p-8">
      <div className="flex w-full items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <div className="text-text-default text-2xl font-semibold">Fees</div>
          <div className="text-text-muted text-xs">Manage and view your child&apos;s school fees, payment history, and invoices.</div>
        </div>
        <StudentFilter parentId={user?.id} />
      </div>

      {loadingActiveTerm || loadingTerms || !terms ? (
        <Skeleton className="bg-bg-input-soft h-8 w-40 rounded-md" />
      ) : (
        <Select
          value={termSelected ? String(termSelected.id) : ""}
          onValueChange={value => {
            const term = terms.find(t => String(t.id) === value);
            setTermSelected(term ?? null);
          }}
        >
          <SelectTrigger className="border-border-darker flex h-8! items-center gap-2 border">
            <SelectValue className="text-text-default flex font-medium">
              <Calendar fill="var(--color-icon-default-muted)" className="size-4" />
              <p className="text-text-default text-sm">
                {termSelected ? `${termSelected.academicSessionName} ${termSelected.term.toLowerCase()}` : "Select Term"}
              </p>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="bg-bg-card border-border-default border">
            {terms.map(t => (
              <SelectItem key={t.id} className="text-text-default" value={String(t.id)}>
                {t.academicSessionName} {t.term.toLowerCase()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {!selectedStudentId && (
        <div className="flex h-screen items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="text-text-default text-sm font-semibold">No Student Selected</div>

            <div className="text-text-muted text-xs">Select a student above to pay their fees</div>
          </div>
        </div>
      )}

      {selectedStudentId && loadingPayFeesData && (
        <div className="flex flex-col gap-4 p-4 md:flex-row md:items-start">
          <Skeleton className="bg-bg-input-soft h-100 flex-1 rounded-md" />
          <Skeleton className="bg-bg-input-soft h-100 w-full rounded-md md:w-91" />
        </div>
      )}

      {selectedStudentId && isErrorPayFeesData && (
        <div className="flex items-center justify-center p-10">
          <ErrorComponent title="Could not load fees to pay" description={payFeesErrorMessage} />
        </div>
      )}

      {selectedStudentId && !loadingPayFeesData && !isErrorPayFeesData && payFeesData && requiredFees.length === 0 && optionalFees.length === 0 && (
        <PageEmptyState
          title="No Fees to Pay"
          description="There are no outstanding fees for this student this term"
          buttonText="Go Back"
          url="/parents/parent-fees"
        />
      )}

      {selectedStudentId && !loadingPayFeesData && !isErrorPayFeesData && payFeesData && (requiredFees.length > 0 || optionalFees.length > 0) && (
        <div className="flex flex-col gap-4 p-4 md:flex-row md:items-start">
          <div className="flex flex-1 flex-col gap-4">
            {requiredFees.length > 0 && (
              <div className="border-border-default flex flex-col gap-3 rounded-md border p-4">
                <p className="text-text-default text-sm font-semibold">Required Fees</p>
                <div className="flex flex-col gap-2">
                  {requiredFees.map(fee => (
                    <FeeItemRow
                      key={fee.studentFeeItemId}
                      fee={fee}
                      checked={checkedRequired.has(fee.studentFeeItemId)}
                      onCheck={toggleRequired}
                      amount={amounts[fee.studentFeeItemId] ?? 0}
                      onAmountChange={(id, value) => setAmounts(a => ({ ...a, [id]: value }))}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between pt-1">
                  <p className="text-text-default text-sm font-medium">Total Balance Required</p>
                  <p className="text-text-success text-sm font-semibold">₦{requiredFees.reduce((sum, f) => sum + f.balance, 0).toLocaleString()}</p>
                </div>
              </div>
            )}

            {optionalFees.length > 0 && (
              <div className="border-border-default flex flex-col gap-3 rounded-md border p-4">
                <div className="flex flex-col gap-0.5">
                  <p className="text-text-default text-md font-semibold">+ Add Optional Fees</p>
                  <p className="text-text-subtle text-xs">Select any optional fees you&apos;d like to pay now</p>
                </div>
                <div className="flex flex-col gap-2">
                  {optionalFees.map(fee => (
                    <FeeItemRow
                      key={fee.studentFeeItemId}
                      fee={fee}
                      checked={checkedOptional.has(fee.studentFeeItemId)}
                      onCheck={toggleOptional}
                      amount={amounts[fee.studentFeeItemId] ?? 0}
                      onAmountChange={(id, value) => setAmounts(a => ({ ...a, [id]: value }))}
                    />
                  ))}
                </div>
              </div>
            )}

            {allSelected.length > 0 && (
              <div className="border-border-default flex flex-col gap-3 rounded-md border p-4">
                <p className="text-text-default text-sm font-semibold">Proof of Payment</p>
                <p className="text-text-subtle text-xs">
                  Upload a receipt or screenshot of the payment you made (e.g. bank transfer, POS slip). You can add more than one file.
                </p>

                <ProofUploader proofs={proofs} onChange={setProofs} disabled={recordPayment.isPending} />
              </div>
            )}
          </div>

          <div className="bg-bg-subtle border-border-default rounded-md border p-1">
            <div className="border-border-default bg-bg-card flex w-full flex-col gap-4 rounded-md border p-4 md:w-91">
              <p className="text-text-default text-sm font-semibold">Summary</p>

              <div className="flex flex-col gap-3">
                {allSelected.map(fee => (
                  <div key={fee.studentFeeItemId} className="flex items-center justify-between">
                    <p className="text-text-subtle text-sm">{fee.name}</p>
                    <p className="text-text-default text-sm font-medium">₦{(amounts[fee.studentFeeItemId] ?? fee.balance).toLocaleString()}</p>
                  </div>
                ))}

                {allSelected.length === 0 && <p className="text-text-muted text-xs">No fees selected</p>}
              </div>

              {allSelected.length > 0 && (
                <>
                  <div className="border-border-default border-t pt-2">
                    <div className="flex items-center justify-between">
                      <p className="text-text-subtle text-sm font-medium">Total Cost</p>
                      <p className="text-text-default text-sm font-medium">₦{totalCost.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="bg-bg-basic-gray-subtle border-border-default flex items-start gap-2 rounded-md border px-3 py-2.5">
                    <Information fill="var(--color-icon-default)" className="size-10" />
                    <p className="text-text-subtle text-xs leading-relaxed">
                      This payment will be recorded against your account and reviewed by the school.
                    </p>
                  </div>

                  <Button
                    onClick={handlePay}
                    disabled={recordPayment.isPending || totalCost <= 0 || proofs.length === 0 || hasInvalidAmount}
                    className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default w-full"
                  >
                    {recordPayment.isPending ? "Processing..." : `Record Payment of ₦${totalCost.toLocaleString()}`}
                  </Button>

                  {proofs.length === 0 && <p className="text-text-muted text-center text-xs">Upload proof of payment to continue</p>}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
