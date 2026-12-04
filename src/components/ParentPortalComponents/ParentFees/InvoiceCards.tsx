"use client";

import { InvoiceStatus, ParentInvoiceSummary, getInvoiceSentDate, getInvoiceTotal } from "@/api/parent-fees";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusStyle: Record<InvoiceStatus, { label: string; className: string }> = {
  UNPAID: { label: "Unpaid", className: "bg-bg-badge-red text-bg-basic-red-strong" },
  PARTIALLY_PAID: { label: "Part paid", className: "bg-bg-badge-orange text-bg-basic-orange-strong" },
  PAID: { label: "Paid", className: "bg-bg-badge-green text-bg-basic-green-strong" },
  DRAFT: { label: "Draft", className: "bg-bg-badge-gray text-bg-basic-gray-strong" },
};

// Needs-attention first, so the invoice a parent most likely came to pay is the one selected by default.
const PRIORITY: Record<InvoiceStatus, number> = { UNPAID: 0, PARTIALLY_PAID: 1, DRAFT: 2, PAID: 3 };

export const sortInvoices = (invoices: ParentInvoiceSummary[]) => [...invoices].sort((a, b) => PRIORITY[a.status] - PRIORITY[b.status]);

const naira = (value: number) => `₦${value.toLocaleString()}`;

/**
 * Shown only when the school has sent more than one invoice for the term. Each card is one invoice; picking one shows its fees below.
 * Horizontal scroll on phones so cards keep a readable size.
 */
export const InvoiceCards = ({
  invoices,
  selectedId,
  onSelect,
}: {
  invoices: ParentInvoiceSummary[];
  selectedId?: number;
  onSelect: (invoiceId: number) => void;
}) => (
  <section className="flex flex-col gap-3" aria-label="Invoices for this term">
    <div className="flex flex-col gap-0.5">
      <h2 className="text-text-default text-sm font-semibold">Invoices for this term ({invoices.length})</h2>
      <p className="text-text-muted text-xs">The school sent more than one invoice. Choose one to see its fees.</p>
    </div>

    <div className="hide-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1" role="tablist">
      {invoices.map(invoice => {
        const total = getInvoiceTotal(invoice);
        const percent = total ? Math.min((invoice.totalPaid / total) * 100, 100) : 0;
        const status = statusStyle[invoice.status];
        const selected = invoice.invoiceId === selectedId;
        const owes = invoice.totalBalance > 0;
        const sent = getInvoiceSentDate(invoice);

        return (
          <button
            key={invoice.invoiceId}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(invoice.invoiceId)}
            className={cn(
              "bg-bg-card flex w-64 shrink-0 snap-start flex-col gap-3 rounded-xl border p-4 text-left transition-all md:w-72",
              selected ? "border-border-informative ring-border-informative shadow-sm ring-1" : "border-border-default hover:border-border-darker",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col">
                <span className="text-text-default truncate text-sm font-semibold">{invoice.title || invoice.invoiceNumber}</span>
                {invoice.title && <span className="text-text-muted truncate text-xs">{invoice.invoiceNumber}</span>}
              </div>
              <Badge className={`${status.className} shrink-0 rounded-md text-[10px] font-medium`}>{status.label}</Badge>
            </div>

            <div className="flex flex-col">
              {owes ? (
                <>
                  <span className="text-text-default text-lg font-semibold">{naira(invoice.totalBalance)}</span>
                  <span className="text-text-muted text-xs">left to pay of {naira(total)}</span>
                </>
              ) : (
                <>
                  <span className="text-text-success text-lg font-semibold">Fully paid</span>
                  <span className="text-text-muted text-xs">{naira(total)}</span>
                </>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="bg-border-default h-1.5 w-full overflow-hidden rounded-full">
                <div className="bg-bg-basic-green-accent h-full transition-all duration-500" style={{ width: `${percent}%` }} />
              </div>
              <div className="text-text-muted flex items-center justify-between gap-2 text-xs">
                <span>{sent ? `${sent.label} ${sent.date}` : ""}</span>
                {invoice.dueDate && owes && <span>Due {invoice.dueDate}</span>}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  </section>
);
