"use client";

import { getErrorStateProps } from "@/lib/apiError";
import { useGetInvoiceDetail } from "@/hooks/queryHooks/useInvoice";
import { useParams } from "next/navigation";
import { BackLink } from "@/components/BackLink";
import { InvoiceView } from "./InvoiceView";
import { InvoiceIdBreakDownTable, InvoiceIdPaymentHistoryTable } from "./InvoiceIdTable";
import { InvoicePaymentSummary } from "./InvoicePaymentSummary";
import { InvoiceIdHeader } from "./InvoiceIdHeader";
import { InvoiceDetailResponse } from "./invoiceIdTypes";
import { PageEmptyState } from "@/components/Error/PageEmptyState";
import { Tabs } from "../../Tabs";

export const InvoiceDetail = () => {
  const params = useParams();
  const invoiceId = params.id as string;

  const { data, isPending: loading, isError, error } = useGetInvoiceDetail(invoiceId);

  const invoice = (data as { data: InvoiceDetailResponse } | undefined)?.data;

  if (isError)
    return (
      <div>
        <div className="px-4 pt-3 md:hidden">
          <BackLink href="/staff/invoices" />
        </div>
        <PageEmptyState
          title="Failed to load invoice"
          {...getErrorStateProps(error, "We couldn't load this invoice. Please try again.", {
            buttonText: "Back to Invoices",
            url: "/staff/invoices",
          })}
        />
      </div>
    );

  return (
    <div>
      {/* Desktop */}
      <div className="hidden flex-col px-4 py-4 md:flex md:px-8">
        <InvoiceIdHeader
          invoiceNumber={invoice?.invoiceNumber}
          invoiceId={invoice?.id}
          urlInvoiceId={invoiceId}
          loading={loading}
          status={invoice?.status}
        />
        <div className="mt-5 space-y-5">
          <InvoiceView invoice={invoice} loading={loading} />
          <div className="flex w-full flex-col gap-5 lg:flex-row lg:items-start">
            <InvoiceIdBreakDownTable items={invoice?.items ?? []} loading={loading} />
            <InvoicePaymentSummary
              invoiceId={invoice?.id}
              totalAmount={invoice?.totalAmount}
              totalPaid={invoice?.totalPaid}
              outstandingBalance={invoice?.outstandingBalance}
              paymentProgress={invoice?.paymentProgress}
              loading={loading}
            />
          </div>
          <div>
            <InvoiceIdPaymentHistoryTable invoiceId={invoiceId} />
          </div>
        </div>
      </div>

      {/* Mobile */}
      <div className="flex flex-col gap-8 px-4 py-4 md:hidden">
        <BackLink href="/staff/invoices" />
        <Tabs
          items={[
            {
              label: "Overview",
              content: (
                <div className="flex flex-col gap-6 md:gap-8">
                  <InvoiceIdHeader
                    invoiceNumber={invoice?.invoiceNumber}
                    invoiceId={invoice?.id}
                    urlInvoiceId={invoiceId}
                    loading={loading}
                    status={invoice?.status}
                  />
                  <InvoiceView invoice={invoice} loading={loading} />
                  <InvoicePaymentSummary
                    invoiceId={invoice?.id}
                    totalAmount={invoice?.totalAmount}
                    totalPaid={invoice?.totalPaid}
                    outstandingBalance={invoice?.outstandingBalance}
                    paymentProgress={invoice?.paymentProgress}
                    loading={loading}
                  />
                </div>
              ),
            },
            {
              label: "Breakdown",
              content: <InvoiceIdBreakDownTable items={invoice?.items ?? []} loading={loading} />,
            },
            {
              label: "History",
              content: <InvoiceIdPaymentHistoryTable invoiceId={invoiceId} />,
            },
          ]}
        />
      </div>
    </div>
  );
};
