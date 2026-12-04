import api from "@/lib/axios/axios-auth";
import { isAxiosError } from "axios";
import type { FeePaymentMode } from "@/api/fee";

export type FeeStatus = "PENDING" | "PARTIALLY_PAID" | "PAID" | "OVERDUE";
export type InvoiceStatus = "DRAFT" | "UNPAID" | "PARTIALLY_PAID" | "PAID";

export interface ParentInstallment {
  id: number;
  sequence: number;
  percentage: number;
  amount: number;
  amountPaid: number;
  balance: number;
  dueDate: string;
  status: FeeStatus;
}

export interface PendingFeeItem {
  studentFeeItemId: number;
  name: string;
  required: boolean;
  amount: number;
  amountPaid: number;
  balance: number;
  status: FeeStatus;
  paymentMode: FeePaymentMode;
  minimumPartPayment: number | null;
  payableAmounts: number[] | null;
  installments?: ParentInstallment[];
}

export interface FeeOverviewResponse {
  studentFeeId: number;
  termName: string;
  outstandingAmount: number;
  totalPaid: number;
  status: FeeStatus;
  pendingItems: PendingFeeItem[];
}

export interface PayFeeResponse {
  studentFeeId: number;
  termName: string;
  requiredFees: PendingFeeItem[];
  optionalFees: PendingFeeItem[];
  totalRequired: number;
  totalPaid: number;
  totalBalance: number;
  status: FeeStatus;
}

export interface FeeItemPayment {
  studentFeeItemId: number;
  amount: number;
}

export interface PayFeeRequest {
  studentFeeId: number;
  items: FeeItemPayment[];
  /** First receipt. Kept alongside `paymentProofUrls` so a backend that only knows the single field still works. */
  paymentProofUrl: string;
  paymentProofUrls?: string[];
  /** Which invoice this payment is for, when the student has more than one in the term. */
  invoiceId?: number;
  /** Optional details of the transfer, so the school can match it to its bank statement. */
  paidOn?: string;
  method?: ReceiptPaymentMethod;
  reference?: string;
  note?: string;
}

export interface InvoiceLineItem {
  studentFeeItemId: number;
  name: string;
  amount: number;
  amountPaid: number;
  balance: number;
  /** Optional: when the backend sends it we use it, otherwise it is worked out from the amounts (see feeGrouping.ts). */
  status?: FeeStatus;
  /** Money the parent has reported (receipt sent) that the school has not confirmed yet. Not part of `amountPaid`. */
  amountPendingReview?: number;
  /** yyyy-MM-dd. Lets the screen say "Due 12 Jan" and flag overdue fees. */
  dueDate?: string | null;
}

export interface InvoiceAccount {
  accountName: string;
  accountNumber: string;
  bankName: string;
  // bankCode: string;
}

export interface InvoiceSchool {
  name: string;
  logo: string | null;
}

export interface InvoiceResponse {
  invoiceId: number;
  invoiceNumber: string;
  school?: InvoiceSchool;
  studentName: string;
  className: string;
  termName: string;
  issueDate: string;
  /** When the school sent the invoice to the parent (ISO date-time). Older backends omit it, then `issueDate` is shown instead. */
  sentAt?: string | null;
  dueDate: string;
  requiredFees: InvoiceLineItem[];
  optionalFees: InvoiceLineItem[];
  totalRequired: number;
  totalOptional: number;
  totalPaid: number;
  totalBalance: number;
  status: InvoiceStatus;
  collectionAccount: InvoiceAccount;
}

export const getFeeOverview = async (studentId: number, termId?: number): Promise<FeeOverviewResponse> => {
  try {
    const params = new URLSearchParams();
    if (termId) params.append("termId", String(termId));
    const qs = params.toString();
    const { data } = await api.get(`/parent/portal/fees/${studentId}${qs ? `?${qs}` : ""}`);
    return data?.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const getPayFeesData = async (studentId: number, termId?: number): Promise<PayFeeResponse> => {
  try {
    const params = new URLSearchParams();
    if (termId) params.append("termId", String(termId));
    const qs = params.toString();
    const { data } = await api.get(`/parent/portal/fees/${studentId}/pay${qs ? `?${qs}` : ""}`);
    return data?.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export interface RecordPaymentResponse {
  message: string;
  paymentId: number;
  status: "PENDING_REVIEW";
}

export const recordPayment = async (studentId: number, payload: PayFeeRequest): Promise<RecordPaymentResponse> => {
  try {
    const { data } = await api.post(`/parent/portal/fees/${studentId}/pay`, payload);
    return data?.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const getInvoice = async (studentId: number, termId?: number, invoiceId?: number): Promise<InvoiceResponse> => {
  try {
    const params = new URLSearchParams();
    if (termId) params.append("termId", String(termId));
    // Only sent when a student has several invoices in the term; without it the backend returns its default one.
    if (invoiceId) params.append("invoiceId", String(invoiceId));
    const qs = params.toString();
    const { data } = await api.get(`/parent/portal/fees/${studentId}/invoice${qs ? `?${qs}` : ""}`);
    return data?.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export type PaymentHistoryMethod = "ONLINE" | "BANK_TRANSFER" | "BANK_TRANSFER_TERMINAL" | "CASH" | "POS" | "CHEQUE";
export type PaymentHistoryStatus = "SUCCESSFUL" | "PENDING_REVIEW" | "APPROVED" | "REJECTED" | "FAILED";

export interface PaymentHistoryFeeItem {
  studentFeeItemId: number;
  name: string;
  amount: number;
}

export interface ParentPaymentHistoryEntry {
  id: number;
  date: string;
  amount: number;
  method: PaymentHistoryMethod;
  status: PaymentHistoryStatus;
  invoiceNumber: string;
  feeItems: PaymentHistoryFeeItem[];
  reference: string | null;
  proofOfPaymentUrl: string | null;
  proofOfPaymentUrls?: string[] | null;
  /** True when the parent sent only a receipt, without choosing fee items. */
  receiptOnly?: boolean;
  reviewedBy: string | null;
  note: string | null;
}

export interface ParentPaymentHistoryResponse {
  content: ParentPaymentHistoryEntry[];
  totalElements: number;
  page: number;
  size: number;
}

export const getParentPaymentHistory = async (studentId: number, termId?: number, page = 0, size = 10): Promise<ParentPaymentHistoryResponse> => {
  try {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (termId) params.append("termId", String(termId));
    const { data } = await api.get(`/parent/portal/fees/${studentId}/payments?${params.toString()}`);
    return data?.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

/** Every receipt on a payment, whether the backend sent the single field, the list, or both. */
export const getPaymentProofUrls = (entry: Pick<ParentPaymentHistoryEntry, "proofOfPaymentUrl" | "proofOfPaymentUrls">): string[] => {
  const urls = entry.proofOfPaymentUrls?.length ? entry.proofOfPaymentUrls : entry.proofOfPaymentUrl ? [entry.proofOfPaymentUrl] : [];
  return Array.from(new Set(urls));
};

export interface ResubmitProofPayload {
  paymentProofUrls: string[];
  note?: string;
}

/** Replace the receipts on a REJECTED payment. Puts it back in the school's review queue. */
export const resubmitPaymentProof = async (studentId: number, paymentId: number, payload: ResubmitProofPayload): Promise<RecordPaymentResponse> => {
  try {
    const { data } = await api.put(`/parent/portal/fees/${studentId}/payments/${paymentId}/proof`, payload);
    return data?.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export type ReceiptPaymentMethod = Exclude<PaymentHistoryMethod, "ONLINE" | "BANK_TRANSFER_TERMINAL">;

export interface SubmitReceiptPayload {
  amount: number;
  /** yyyy-MM-dd, the day the money was sent. */
  paidOn: string;
  method: ReceiptPaymentMethod;
  reference?: string;
  note?: string;
  paymentProofUrls: string[];
  invoiceId?: number;
  /** Optional term; the backend defaults to the active one. */
  termId?: number;
}

/** A receipt without choosing fee items (for money already sent). The school decides what it covers when they review it. */
export const submitReceipt = async (studentId: number, payload: SubmitReceiptPayload): Promise<RecordPaymentResponse> => {
  try {
    const { data } = await api.post(`/parent/portal/fees/${studentId}/receipts`, payload);
    return data?.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

/** One row of a student's invoices for a term. Used when a school has sent more than one. */
export interface ParentInvoiceSummary {
  invoiceId: number;
  invoiceNumber: string;
  /** Short label the school gave it, e.g. "Tuition" or "Uniform". Optional. */
  title?: string | null;
  issueDate?: string | null;
  sentAt?: string | null;
  dueDate?: string | null;
  status: InvoiceStatus;
  totalAmount?: number;
  totalPaid: number;
  totalBalance: number;
}

/** Total of an invoice, even if the backend only sent paid and balance. */
export const getInvoiceTotal = (invoice: Pick<ParentInvoiceSummary, "totalAmount" | "totalPaid" | "totalBalance">) =>
  invoice.totalAmount ?? invoice.totalPaid + invoice.totalBalance;

export const getParentInvoices = async (studentId: number, termId?: number): Promise<ParentInvoiceSummary[]> => {
  try {
    const params = new URLSearchParams();
    if (termId) params.append("termId", String(termId));
    const qs = params.toString();
    const { data } = await api.get(`/parent/portal/fees/${studentId}/invoices${qs ? `?${qs}` : ""}`);
    const body = data?.data ?? data;
    return Array.isArray(body) ? body : (body?.content ?? []);
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

const SENT_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

/**
 * The date a parent sees for "when did the school send this?". Uses `sentAt`, and falls back to `issueDate` (labelled "Issued")
 * until the backend returns `sentAt`, so the screen never shows a wrong "Sent" date.
 */
export const getInvoiceSentDate = (invoice: {
  sentAt?: string | null;
  issueDate?: string | null;
}): { label: "Sent" | "Issued"; date: string } | null => {
  const raw = invoice.sentAt || invoice.issueDate;
  if (!raw) return null;
  const parsed = new Date(raw);
  if (isNaN(parsed.getTime())) return null;
  return { label: invoice.sentAt ? "Sent" : "Issued", date: SENT_FORMAT.format(parsed) };
};
