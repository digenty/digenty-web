"use client";

import { ArrRight } from "@digenty/icons";
import { toast } from "@/components/Toast";
import { Button } from "../../ui/button";
import { useCreateInvoice, useCreateInvoiceDraft } from "@/hooks/queryHooks/useInvoice";
import { newInvoiceSchema } from "@/schema/invoice";
import { useFormik } from "formik";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Recipient } from "./SelectRecipientsModal";
import type { InvoiceItem } from "./NewInvoiceItems/NewInvoiceMobileItem";
import { NewInvoiceDetail } from "./NewInvoiceDetails/NewInvoiceDetail";
import { NewInvoiceHeader } from "./NewInvoiceHeader";
import { NewInvoiceItem } from "./NewInvoiceItems/NewInvoiceItem";
import { InvoicePreview } from "./NewInvoicePreview/InvoicePreview";
import { NewInvoiceStatus } from "./NewInvoiceStatus";
import { INVOICE_STEPS, useInvoiceStep } from "./step";
import { getApiErrorReason } from "@/lib/apiError";
import { validateAndFocus } from "@/lib/formErrors";

export type InvoiceFormValues = {
  billTo: Recipient[];
  invoiceNumber: string;
  termId: number | null;
  issuedDate: Date | null;
  dueDate: Date | null;
  items: InvoiceItem[];
  note: string;
  showAccountDetails: boolean;
  paymentStatus: "UNPAID" | "PAID" | "PARTIALLY_PAID";
  paymentMethod: string;
  amount: string;
  transactionDate: Date | null;
  paidById: number;
};

const DETAIL_FIELDS = ["billTo", "invoiceNumber", "termId", "issuedDate", "dueDate"];

const buildPayload = (values: InvoiceFormValues) => ({
  studentIds: values.billTo.filter(r => r.type === "student").map(r => r.id),
  invoiceNumber: values.invoiceNumber.trim(),
  termId: values.termId!,
  issuedDate: values.issuedDate!.toISOString(),
  dueDate: values.dueDate!.toISOString(),
  items: values.items
    .filter(i => i.name.trim())
    .map(i => ({ id: 0, name: i.name, quantity: i.qty, price: i.price, required: i.required, stockItemId: 0, feeId: 0, feeGroupItemId: 0 })),
  subtotal: values.items.reduce((acc, i) => acc + i.qty * i.price, 0),
  note: values.note,
  showAccountDetails: values.showAccountDetails,
  paymentStatus: values.paymentStatus,
  ...(values.paymentStatus !== "UNPAID" && {
    payment: {
      method: values.paymentMethod,
      terminalTransactionId: null,
      paidById: values.paidById,
      amount: Number(values.amount),
      transactionDate: values.transactionDate?.toISOString() ?? new Date().toISOString(),
    },
  }),
});

export const NewInvoice = () => {
  const router = useRouter();
  const [openPreview, setOpenPreview] = useState(false);
  const { step, goToStep } = useInvoiceStep();
  const stepIndex = INVOICE_STEPS.findIndex(s => s.key === step);

  const { mutate, isPending } = useCreateInvoice();
  const { mutate: saveDraft, isPending: isDraftPending } = useCreateInvoiceDraft();

  const formik = useFormik<InvoiceFormValues>({
    initialValues: {
      billTo: [],
      invoiceNumber: "",
      termId: null,
      issuedDate: null,
      dueDate: null,
      items: [{ id: crypto.randomUUID(), name: "", qty: 1, price: 0, required: false }],
      note: "",
      showAccountDetails: false,
      paymentStatus: "UNPAID",
      paymentMethod: "BANK_TRANSFER_TERMINAL",
      amount: "",
      transactionDate: null,
      paidById: 0,
    },
    validationSchema: newInvoiceSchema,
    onSubmit: values => {
      mutate(buildPayload(values), {
        onSuccess: () => {
          toast({ title: "Invoice sent successfully", type: "success" });
          router.push("/staff/invoices");
        },
        onError: (error: unknown) => {
          toast({ title: "Failed to send invoice", description: getApiErrorReason(error), type: "error" });
        },
      });
    },
  });

  // Marks every missing field and moves to the first one. On phones that may be on another step.
  const checkForm = async () => {
    const invalid = await validateAndFocus(formik);
    if (invalid.length === 0) return true;
    toast({ title: "Some details are missing", description: "Please fill in the highlighted fields.", type: "error" });
    const firstStep = invalid.some(name => DETAIL_FIELDS.includes(name)) ? "details" : invalid.includes("items") ? "items" : "status";
    if (firstStep !== step) goToStep(firstStep);
    return false;
  };

  const handleSend = async () => {
    if (await checkForm()) await formik.submitForm();
  };

  const handleSaveDraft = async () => {
    if (!(await checkForm())) return;
    saveDraft(buildPayload(formik.values), {
      onSuccess: () => {
        toast({ title: "Draft saved successfully", type: "success" });
        router.push("/staff/invoices");
      },
      onError: (error: unknown) => {
        toast({ title: "Failed to save draft", description: getApiErrorReason(error), type: "error" });
      },
    });
  };

  return (
    <div className="pb-10">
      <NewInvoiceHeader
        openPreview={openPreview}
        onPreviewToggle={setOpenPreview}
        onSendInvoice={handleSend}
        isPending={isPending}
        onSaveDraft={handleSaveDraft}
        isDraftPending={isDraftPending}
      />
      <div className={`grid ${openPreview ? "grid-cols-2" : "grid-cols-1"}`}>
        {/* Desktop — all sections visible */}
        <div className="border-border-default bg-bg-default shadow-light mx-4 hidden h-fit flex-col gap-6 rounded-2xl border p-6 md:mx-8 md:flex">
          <NewInvoiceDetail formik={formik} />
          <NewInvoiceItem formik={formik} />
          <NewInvoiceStatus formik={formik} />
        </div>

        {/* Mobile — step-by-step */}
        <div className="mx-4 flex flex-col justify-between gap-4 md:hidden">
          <div className="mb-20">
            {step === "details" && <NewInvoiceDetail formik={formik} />}
            {step === "items" && <NewInvoiceItem formik={formik} />}
            {step === "status" && <NewInvoiceStatus formik={formik} />}
          </div>

          <div className="border-border-default bg-bg-default absolute right-0 bottom-0 left-0 z-20 mt-4 flex w-full justify-between gap-2 border-t p-2">
            {stepIndex > 0 && (
              <Button
                variant="outline"
                className="bg-bg-state-soft! text-text-subtle h-8! rounded-sm border-none px-2.5! py-1.5 text-sm"
                onClick={() => goToStep(INVOICE_STEPS[stepIndex - 1].key)}
              >
                Back
              </Button>
            )}
            <div>
              {stepIndex === 0 && (
                <Button
                  onClick={() => router.push("/staff/invoices")}
                  className="bg-bg-state-soft! text-text-subtle h-8! border-none px-2.5! py-1.5 text-sm"
                >
                  Cancel
                </Button>
              )}
            </div>
            <div>
              {stepIndex < INVOICE_STEPS.length - 1 ? (
                <Button
                  className="h-10! rounded-xl border-none bg-[#FFB8E8]! px-4! text-sm text-[#1c1b29]"
                  onClick={() => goToStep(INVOICE_STEPS[stepIndex + 1].key)}
                >
                  Next
                </Button>
              ) : (
                <Button onClick={handleSend} disabled={isPending} className="h-10! rounded-xl border-none bg-[#FFB8E8]! px-4! text-sm text-[#1c1b29]">
                  <ArrRight fill="var(--color-icon-white-default)" /> Send Invoice
                </Button>
              )}
            </div>
          </div>
        </div>

        {openPreview && <InvoicePreview onPreviewToggle={setOpenPreview} formik={formik} />}
      </div>
    </div>
  );
};
