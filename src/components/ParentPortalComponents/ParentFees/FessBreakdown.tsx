"use client";

import { Avatar } from "@/components/Avatar";
import { OverviewCard } from "@/components/OverviewCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { PageEmptyState } from "@/components/Error/PageEmptyState";
import { useGetFeeOverview, useGetInvoice, useGetParentInvoices, useGetPayFeesData } from "@/hooks/queryHooks/useParentFees";
import { useInitiatePayment } from "@/hooks/queryHooks/usePayment";
import { useGetUserProfile } from "@/hooks/queryHooks/useProfile";
import { useStudentFilterStore } from "@/store/parent";
import { InvoiceStatus, PendingFeeItem, getInvoiceSentDate } from "@/api/parent-fees";
import { FeeGroups } from "./FeeGroups";
import { InvoiceCards, sortInvoices } from "./InvoiceCards";
import { FeeGroupKey, GroupedFee, getAmountOwed } from "./feeGrouping";
import { exportToImage } from "@/lib/export-utils";
import { AlertFill, Bank, BankCard, CheckboxCircleFill, Download2, FileCopy } from "@digenty/icons";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getApiErrorReason } from "@/lib/apiError";

const byFeeItemId = (pendingItems: PendingFeeItem[]): Map<number, PendingFeeItem> => new Map(pendingItems.map(item => [item.studentFeeItemId, item]));

const invoiceStatusConfig: Record<InvoiceStatus, { label: string; className: string }> = {
  PAID: { label: "Paid", className: "bg-bg-badge-green text-bg-basic-green-strong" },
  UNPAID: { label: "Unpaid", className: "bg-bg-badge-red text-bg-basic-red-strong" },
  PARTIALLY_PAID: { label: "Partially Paid", className: "bg-bg-badge-orange text-bg-basic-orange-strong" },
  DRAFT: { label: "Draft", className: "bg-bg-badge-gray text-bg-basic-gray-strong" },
};

export const FeesBreakdown = ({ termId, onSendReceipt }: { termId?: number; onSendReceipt?: (invoiceId?: number) => void }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [feeFilter, setFeeFilter] = useState<FeeGroupKey | "ALL">("ALL");
  const [selectedFeeIds, setSelectedFeeIds] = useState<Set<number>>(new Set());
  const { selectedStudentId } = useStudentFilterStore();
  const { data: profile } = useGetUserProfile();
  const profileEmail: string | undefined = profile?.data?.email;

  const { data: overview, isLoading: loadingOverview, isError: isErrorOverview, error: overviewError } = useGetFeeOverview(selectedStudentId, termId);
  // More than one invoice in the term: the parent picks which to view. With one (or if the backend can't list them) nothing changes.
  const { data: invoiceList, isLoading: loadingInvoiceList } = useGetParentInvoices(selectedStudentId, termId);
  const invoices = sortInvoices(invoiceList ?? []);
  const hasSeveralInvoices = invoices.length > 1;
  const [pickedInvoiceId, setPickedInvoiceId] = useState<number | undefined>();
  const activeInvoiceId = hasSeveralInvoices ? (invoices.find(i => i.invoiceId === pickedInvoiceId)?.invoiceId ?? invoices[0].invoiceId) : undefined;
  const {
    data: invoice,
    isLoading: loadingInvoice,
    isError: isErrorInvoice,
    error: invoiceError,
  } = useGetInvoice(selectedStudentId, termId, activeInvoiceId, !loadingInvoiceList);
  const { data: payFeesData } = useGetPayFeesData(selectedStudentId, termId);

  const initiatePayment = useInitiatePayment();
  const canDownload = invoice?.status === "PAID" || invoice?.status === "PARTIALLY_PAID";

  useEffect(() => {
    setSelectedFeeIds(new Set());
    setPickedInvoiceId(undefined);
  }, [selectedStudentId, termId]);

  const pickInvoice = (invoiceId: number) => {
    setPickedInvoiceId(invoiceId);
    setSelectedFeeIds(new Set());
  };

  const toggleFeeSelection = (id: number) => {
    setSelectedFeeIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectGroup = (ids: number[], select: boolean) => {
    setSelectedFeeIds(prev => {
      const next = new Set(prev);
      ids.forEach(id => (select ? next.add(id) : next.delete(id)));
      return next;
    });
  };

  const handleCopyAccountNumber = (accountNumber: string) => {
    navigator.clipboard.writeText(accountNumber);
    toast.success("Account number copied");
  };

  const handlePayOnline = () => {
    if (!invoice) return;
    if (!profileEmail) {
      toast.error("Add an email address in Settings to pay online.");
      return;
    }
    const hasSelectedFees = selectedFeeIds.size > 0;
    // The invoice's own lines are the source of truth for what is owed; the pay-fees data only adds instalment details.
    const selectedFeeItems = [...invoice.requiredFees, ...invoice.optionalFees].filter(fee => selectedFeeIds.has(fee.studentFeeItemId));
    const customAmount = selectedFeeItems.reduce((sum, fee) => sum + fee.balance, 0);

    if (hasSelectedFees && customAmount <= 0) {
      toast.error("Selected fees have no outstanding balance to pay.");
      return;
    }

    initiatePayment.mutate(
      {
        invoiceId: invoice.invoiceId,
        email: profileEmail,
        currency: "NGN",
        paymentType: hasSelectedFees ? "CUSTOM" : "FULL",
        callBackUrl: `${window.location.origin}/parents/parent-fees/verify?invoiceId=${invoice.invoiceId}`,
        selectedFeeIds: hasSelectedFees ? Array.from(selectedFeeIds) : undefined,
        customAmount: hasSelectedFees ? customAmount : undefined,
      },
      {
        onSuccess: data => {
          if (data?.authorizationUrl) {
            window.location.href = data.authorizationUrl;
          } else {
            toast.error("Could not start payment. Please try again.");
          }
        },
        onError: (error: unknown) => toast.error("Failed to start payment", { description: getApiErrorReason(error) }),
      },
    );
  };

  const handleDownloadInvoice = async () => {
    if (!invoice || !canDownload) return;
    setIsDownloading(true);
    try {
      await exportToImage("invoice-card", `Invoice_${invoice.invoiceNumber}.png`);
    } catch {
      toast.error("Could not download invoice. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  if (!selectedStudentId) {
    return <PageEmptyState title="No Student Selected" description="Select a student above to view their fees breakdown" />;
  }

  if (loadingOverview || loadingInvoice || loadingInvoiceList) {
    return (
      <div className="flex flex-col gap-5 md:gap-10">
        <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-3">
          <Skeleton className="bg-bg-input-soft h-24 w-full rounded-md" />
          <Skeleton className="bg-bg-input-soft h-24 w-full rounded-md" />
          <Skeleton className="bg-bg-input-soft col-span-2 h-24 w-full rounded-md md:col-span-1" />
        </div>
        <Skeleton className="bg-bg-input-soft h-150 w-full rounded-md" />
      </div>
    );
  }

  if (isErrorOverview || isErrorInvoice) {
    const errorMessage =
      (overviewError as { message?: string } | null)?.message ??
      (invoiceError as { message?: string } | null)?.message ??
      "This is our problem, we are looking into it so as to serve you better";
    return (
      <div className="flex items-center justify-center p-10">
        <ErrorComponent title="Could not load fees breakdown" description={errorMessage} />
      </div>
    );
  }

  if (!overview && !invoice) {
    return <PageEmptyState title="No Fees Found" description="There are no fees set up for this student yet" />;
  }

  // Backend can report a negative outstandingAmount for fully-paid, optional-only fee terms
  // (its aggregate appears to omit optional fees from the "amount due" side while still
  // counting them as paid). Floor it at 0 so a settled invoice never reads as still owing.
  const outstandingAmount = Math.max(0, overview?.outstandingAmount ?? 0);
  // Several invoices: the cards add up the whole term, not just the invoice on show.
  const termPaid = hasSeveralInvoices ? invoices.reduce((sum, i) => sum + i.totalPaid, 0) : (overview?.totalPaid ?? 0);
  const termLeft = hasSeveralInvoices ? invoices.reduce((sum, i) => sum + Math.max(0, i.totalBalance), 0) : outstandingAmount;
  const totalFees = termPaid + termLeft;

  const pendingById = byFeeItemId([...(payFeesData?.requiredFees ?? []), ...(payFeesData?.optionalFees ?? [])]);
  const allFees: GroupedFee[] = [
    ...(invoice?.requiredFees ?? []).map(fee => ({ ...fee, required: true })),
    ...(invoice?.optionalFees ?? []).map(fee => ({ ...fee, required: false })),
  ];
  // What is owed leaves out optional fees nobody has started paying, so an invoice with only optional extras left reads as Paid.
  const totalLeft = getAmountOwed(allFees);
  const anyPaid = allFees.some(fee => fee.amountPaid > 0);
  // Decided by the fees themselves, so a fee with a balance can always be selected, even if the invoice badge disagrees.
  const hasPayable = allFees.some(fee => fee.balance > 0);
  // While only the fully paid fees are on screen there is nothing to pay, so online payment is switched off.
  const viewingPaidOnly = feeFilter === "PAID";
  const displayStatus: InvoiceStatus | undefined =
    invoice?.status === "DRAFT" ? "DRAFT" : invoice ? (totalLeft <= 0 ? "PAID" : anyPaid ? "PARTIALLY_PAID" : "UNPAID") : undefined;
  const status = displayStatus ? invoiceStatusConfig[displayStatus] : null;
  const sent = invoice ? getInvoiceSentDate(invoice) : null;
  const selectedTotal = allFees.filter(fee => selectedFeeIds.has(fee.studentFeeItemId)).reduce((sum, fee) => sum + fee.balance, 0);

  return (
    <div className="flex flex-col gap-5 md:gap-10">
      <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-3">
        <OverviewCard
          title="Total Fees"
          Icon={() => (
            <div className="bg-bg-basic-teal-subtle border-bg-basic-teal-accent flex w-6 items-center justify-center rounded-xs border p-1">
              <CheckboxCircleFill fill="var(--color-icon-default)" className="size-[10px]" />
            </div>
          )}
          value={`₦${totalFees.toLocaleString()}`}
        />
        <OverviewCard
          title="You've Paid"
          Icon={() => (
            <div className="bg-bg-basic-green-subtle border-bg-basic-green-accent flex w-6 items-center justify-center rounded-xs border p-1">
              <CheckboxCircleFill fill="var(--color-icon-default)" className="size-[10px]" />
            </div>
          )}
          value={`₦${termPaid.toLocaleString()}`}
        />
        <OverviewCard
          title="Still to Pay"
          Icon={() => (
            <div className="bg-bg-basic-red-subtle border-bg-basic-red-accent flex w-6 items-center justify-center rounded-xs border p-1">
              <AlertFill fill="var(--color-icon-default)" className="size-[10px]" />
            </div>
          )}
          value={`₦${termLeft.toLocaleString()}`}
          className="col-span-2 md:col-span-1"
        />
      </div>

      {hasSeveralInvoices && <InvoiceCards invoices={invoices} selectedId={activeInvoiceId} onSelect={pickInvoice} />}

      {invoice && (
        <div className="">
          <div className="bg-bg-subtle border-border-default rounded-sm border p-1.5">
            <div id="invoice-card" className="border-border-default bg-bg-default flex flex-col gap-6 rounded-sm border p-5">
              <div className="text-text-default flex items-center justify-between">
                <div className="flex items-center gap-2 text-lg font-bold">
                  {invoice.school?.logo && (
                    // eslint-disable-next-line @next/next/no-img-element -- must be a plain <img> so html2canvas can capture it with useCORS
                    <img src={invoice.school.logo} alt={invoice.school.name} crossOrigin="anonymous" className="size-8 rounded-xs object-contain" />
                  )}
                  {invoice.school?.name && <span>{invoice.school.name}</span>}
                </div>
                <div className="text-xl font-semibold">INVOICE</div>
              </div>

              <div className="flex flex-col">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-text-default text-sm font-semibold">Bill for</div>
                    <div className="flex items-center gap-1">
                      <Avatar className="size-4" />
                      <span className="text-text-informative text-sm font-medium">{invoice.studentName}</span>
                    </div>
                  </div>
                  {status && (
                    <Badge className={`${status.className} border-border-default rounded-md text-xs font-medium`}>
                      {displayStatus !== "PAID" && <X className="size-3" />}
                      <span>{status.label}</span>
                    </Badge>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <div className="mt-0.5 flex items-center justify-between">
                    <span className="text-text-muted text-sm font-normal">{invoice.className}</span>
                    <span className="text-text-muted text-sm font-normal">{invoice.termName}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-text-default text-sm font-semibold">Invoice number</span>
                    <span className="text-text-muted text-sm font-normal">{invoice.invoiceNumber}</span>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    {sent && (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-text-muted font-normal">{`Date ${sent.label.toLowerCase()}`}</span>
                        <span className="text-text-default font-medium">{sent.date}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-text-muted font-normal">Due Date</span>
                      <span className="text-text-default font-medium">{invoice.dueDate}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="text-text-default text-sm font-semibold">Fees for this term</div>
                {hasPayable && <div className="text-text-muted pdf-ignore text-xs">Tick the fees you want to pay, then choose how to pay.</div>}
              </div>

              <FeeGroups
                fees={allFees}
                pendingById={pendingById}
                selectable={hasPayable}
                selectedIds={selectedFeeIds}
                onToggle={toggleFeeSelection}
                onSelectGroup={selectGroup}
                onFilterChange={setFeeFilter}
              />

              <div className="border-border-default flex items-center justify-between border-y py-4">
                <div className="text-text-default text-sm font-medium">Total still to pay</div>
                <div className="text-text-default text-base font-semibold">₦{totalLeft.toLocaleString()}</div>
              </div>

              <div>
                <div className="text-text-default mb-2 text-sm font-semibold">Note</div>
                <div className="bg-bg-muted text-text-default rounded-sm p-4 text-sm font-normal">
                  Payment can be made via bank transfer to the school account or through our online payment portal. For bank transfers, please include
                  the invoice number as reference.
                </div>
              </div>

              <div>
                <div className="text-text-default mb-2 text-sm font-semibold">Payment Options</div>
                <div className="border-border-default flex flex-col gap-2 rounded-sm border p-4">
                  <div className="flex items-center gap-1">
                    <BankCard fill="var(--color-bg-basic-teal-accent)" />
                    <span className="text-text-default text-sm font-medium">Online Payment</span>
                  </div>
                  <div className="text-text-subtle text-sm">Pay securely with card or bank transfer.</div>
                  <Button
                    onClick={handlePayOnline}
                    disabled={initiatePayment.isPending || !hasPayable || viewingPaidOnly}
                    className="pdf-ignore text-text-white-default bg-bg-state-primary hover:bg-bg-state-primary/90! h-10 w-full text-sm disabled:opacity-50"
                  >
                    {!hasPayable || viewingPaidOnly ? "Paid" : initiatePayment.isPending ? "Redirecting…" : "Pay Online"}
                  </Button>
                </div>
              </div>

              {invoice.collectionAccount && (
                <div className="border-border-default flex flex-col gap-1 rounded-sm border p-4">
                  <div className="text-text-default flex items-center gap-1 text-sm font-medium">
                    <Bank fill="var(--color-bg-basic-purple-accent)" /> Bank Payment
                  </div>

                  <div className="text-text-subtle mb-2 text-sm font-normal">Transfer to our bank account using the details below</div>

                  <div className="flex items-center justify-between">
                    <div className="text-text-muted text-sm font-normal">Account Name</div>
                    <div className="text-text-default text-sm font-medium">{invoice.collectionAccount.accountName}</div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-text-muted text-sm font-normal">Account Number</div>
                    <div className="text-text-default flex items-center gap-1 text-sm font-medium">
                      {invoice.collectionAccount.accountNumber}
                      <button
                        type="button"
                        onClick={() => handleCopyAccountNumber(invoice.collectionAccount.accountNumber)}
                        className="cursor-pointer"
                      >
                        <FileCopy fill="var(--color-icon-default-muted)" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-text-muted text-sm font-normal">Bank</div>
                    <div className="text-text-default text-sm font-medium">{invoice.collectionAccount.bankName}</div>
                  </div>

                  <div className="bg-bg-basic-orange-subtle text-text-subtle border-border-default rounded-xs border px-3 py-2.5 text-sm">
                    <div className="font-semibold">Important:</div>
                    Please include invoice number &apos;{invoice.invoiceNumber}&apos; as transfer reference
                  </div>
                </div>
              )}

              <Button
                onClick={handleDownloadInvoice}
                disabled={isDownloading || !canDownload}
                title={canDownload ? undefined : "Available once a payment has been made"}
                className="pdf-ignore text-text-default border-border-default flex h-8 w-41 items-center gap-1 border px-2.5 py-1.5 text-sm font-medium disabled:opacity-50"
              >
                <Download2 fill="var(--color-icon-default-muted)" />
                {isDownloading ? "Downloading…" : "Download Invoice"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {selectedFeeIds.size > 0 && hasPayable && (
        <div className="bg-bg-card border-border-default sticky bottom-3 z-10 flex flex-col gap-3 rounded-xl border p-3 shadow-lg md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col">
            <span className="text-text-default text-sm font-semibold">
              {selectedFeeIds.size} {selectedFeeIds.size === 1 ? "fee" : "fees"} selected
            </span>
            <span className="text-text-muted text-xs">To pay: ₦{selectedTotal.toLocaleString()}</span>
          </div>
          <div className="flex flex-col gap-2 md:flex-row">
            {onSendReceipt && (
              <Button
                onClick={() => onSendReceipt(invoice?.invoiceId)}
                className="bg-bg-state-soft text-text-subtle hover:bg-bg-state-soft/80 h-9 rounded-md px-3 text-sm font-medium"
              >
                I already paid. Send receipt
              </Button>
            )}
            <Button
              onClick={handlePayOnline}
              disabled={initiatePayment.isPending || viewingPaidOnly}
              className="text-text-white-default bg-bg-state-primary hover:bg-bg-state-primary/90! h-9 rounded-md px-3 text-sm font-medium disabled:opacity-50"
            >
              {initiatePayment.isPending ? "Redirecting…" : `Pay ₦${selectedTotal.toLocaleString()} online`}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
