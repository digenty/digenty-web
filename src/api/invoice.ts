import api from "@/lib/axios/axios-auth";
import { isAxiosError } from "axios";

export type CreateInvoicePayload = {
  studentIds: number[];
  invoiceNumber: string;
  termId: number;
  issuedDate: string;
  dueDate: string;
  items: {
    id: number;
    name: string;
    quantity: number;
    price: number;
    required: boolean;
    stockItemId: number;
    feeId: number;
    feeGroupItemId: number;
  }[];
  subtotal: number;
  note: string;
  showAccountDetails: boolean;
  paymentStatus: "UNPAID" | "PAID" | "PARTIALLY_PAID";
  payment?: {
    method: string;
    terminalTransactionId: string | null;
    paidById: number;
    amount: number;
    transactionDate: string;
  };
};

export type UpdateInvoicePayload = {
  studentIds: number[];
  invoiceNumber: string;
  termId: number;
  issuedDate: string;
  dueDate: string;
  items: {
    id: number;
    name: string;
    quantity: number;
    price: number;
    required: boolean;
    stockItemId: number;
    feeId: number;
    feeGroupItemId: number;
  }[];
  subtotal: number;
  note: string;
  showAccountDetails: boolean;
  paymentStatus: "UNPAID" | "PAID" | "PARTIALLY_PAID";
};

export type ResetRule = "NEVER" | "YEARLY" | "MONTHLY" | "TERMLY" | "SESSION";

export type InvoiceSettingsResponse = {
  id?: number;
  schoolLogoUrl?: string;
  invoicePrefix?: string;
  numberFormat?: string;
  startingNumber?: number;
  padding?: number;
  nextInvoiceNumber?: string;
  defaultDueDate?: string;
  defaultNote?: string;
  resetRule?: ResetRule;
  remindBeforeDays?: number;
  remindAfterDays?: number;
  repeatReminders?: boolean;
  repeatEveryDays?: number;
};

export type CreateInvoiceSettingsPayload = {
  image?: string;
  invoicePrefix?: string;
  numberFormat?: string;
  startNumber?: number;
  numberPadding: string | number;
  defaultDueDate?: string;
  defaultInvoiceNote?: string;
  resetRule?: ResetRule;
  noOfDaysBeforeDueDate?: number;
  noOfDaysAfterDueDate?: number;
  repeatFrequency?: number;
};

export type UpdateInvoiceSettingsPayload = {
  schoolLogoUrl?: string;
  invoicePrefix?: string;
  numberFormat?: string;
  startingNumber?: number;
  defaultDueDate?: string;
  defaultNote?: string;
  padding: number | string;
  resetRule?: ResetRule;
  remindBeforeDays?: number;
  remindAfterDays?: number;
  repeatReminders?: boolean;
  repeatEveryDays?: number;
};
export type PaymentHistoryEntry = {
  id: number;
  date: string;
  amount: number;
  method: string;
  paidBy: { id: number; name: string; avatar?: string };
  status: "SUCCESSFUL" | "PENDING" | "FAILED";
  addedBy?: string;
  note?: string;
  proofUrl?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewNote?: string | null;
};

export type PaymentHistoryResponse = {
  content: PaymentHistoryEntry[];
  totalElements: number;
  page: number;
  size: number;
};

export type PaymentMethod = "CASH" | "POS" | "CHEQUE" | "BANK_TRANSFER" | "BANK_TRANSFER_TERMINAL" | "ONLINE";

export type PaymentAllocation = {
  studentFeeItemId: number;
  amount: number;
};

export type AddPaymentPayload = {
  transactionDate: string;
  method: PaymentMethod;
  terminalTransactionId: string | null;
  paidById: number;
  amount: number;
  note: string;
  allocations?: PaymentAllocation[];
};

export type InvoicePreviewPayment = {
  id: number;
  date: string;
  amount: number;
  method: string;
  status: string;
  paidByName: string;
  note: string;
};

export type InvoicePreviewResponse = {
  school: { name: string; logo: string | null; address: string | null; phone: string | null; email: string | null; currency: string };
  branch: { id: number; name: string; address: string | null; phone: string | null; email: string | null };
  id: number;
  invoiceNumber: string;
  status: string;
  issuedDate: string;
  dueDate: string;
  termName: string;
  billTo: { studentId: number; name: string; avatar: string | null; classLabel: string }[];
  items: { id: number; name: string; quantity: number; price: number; total: number; required: boolean; stockItemId: number; feeId: number }[];
  subtotal: number;
  totalAmount: number;
  totalPaid: number;
  outstandingBalance: number;
  paymentProgress: number;
  payments: InvoicePreviewPayment[];
  accountDetails: null | unknown;
  note: string;
};
export type StudentInvoiceEntry = {
  invoiceId: number;
  invoiceNumber: string;
  studentId: number;
  studentName: string;
  amount: number;
  status: string;
  lastActivity: string;
};

export type StudentInvoicesPage = {
  content: StudentInvoiceEntry[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

export type PaymentDetailResponse = {
  id: number;
  transactionDate: string;
  amount: number;
  method: string;
  terminalTransactionId?: string | null;
  paidBy: { id: number; name: string; avatar?: string };
  status: string;
  note?: string;
};

export const updateInvoice = async (invoiceId: string, payload: UpdateInvoicePayload) => {
  try {
    const { data } = await api.put(`/invoices/${invoiceId}`, payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const createInvoice = async (payload: CreateInvoicePayload) => {
  try {
    const { data } = await api.post("/invoices", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const createInvoiceDraft = async (payload: CreateInvoicePayload) => {
  try {
    const { data } = await api.post("/invoices/draft", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getInvoiceDetail = async (invoiceId: string) => {
  try {
    const { data } = await api.get(`/invoices/detail/${invoiceId}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getNextInvoiceNumber = async (branchId: number) => {
  try {
    const { data } = await api.get(`/invoices/next-number?branchId=${branchId}`);
    return data as Record<string, string>;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

// export type CreateInvoiceSettingsPayload = UpdateInvoiceSettingsPayload & {
//   branchId: number;
// };

export const getInvoiceSettings = async () => {
  try {
    const { data } = await api.get(`/invoice-settings`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const createInvoiceSettings = async (payload: CreateInvoiceSettingsPayload) => {
  try {
    const { data } = await api.post("/invoice-settings", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

// export const updateInvoiceSettings = async (branchId: number, payload: UpdateInvoiceSettingsPayload) => {
//   try {
//     const { data } = await api.put(`/invoice-settings?branchId=${branchId}`, payload);
//     return data as InvoiceSettingsResponse;
//   } catch (error: unknown) {
//     if (isAxiosError(error)) throw error.response?.data;
//     throw error;
//   }
// };

export const getPaymentHistory = async (invoiceId: string, page = 0, size = 10) => {
  try {
    const { data } = await api.get(`/invoices/${invoiceId}/payments?page=${page}&size=${size}`);
    return data as PaymentHistoryResponse;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const sendInvoiceReminder = async (invoiceId: string) => {
  try {
    const { data } = await api.post(`/invoices/${invoiceId}/send-reminder`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const deleteInvoice = async (invoiceId: string) => {
  try {
    const { data } = await api.delete(`/invoices/${invoiceId}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export type DeleteInvoicesResult = {
  requested: number;
  deleted: number;
  // invoiceId comes back as a number — the API is numeric-id throughout, unlike the
  // string ids this app otherwise passes around for invoices.
  failed: { invoiceId: number; reason: string }[];
  message: string;
};

// Each id is deleted in its own transaction server-side, so one failure never costs the
// rest their delete — per-id outcomes come back in `failed`, not a single pass/fail.
export const deleteInvoices = async (invoiceIds: string[]): Promise<DeleteInvoicesResult> => {
  try {
    const { data } = await api.delete(`/invoices/${invoiceIds.join(",")}`);
    return data.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const addPayment = async (invoiceId: string, payload: AddPaymentPayload) => {
  try {
    const { data } = await api.post(`/invoices/${invoiceId}/payments`, payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const updatePayment = async (invoiceId: string, paymentId: string, payload: AddPaymentPayload) => {
  try {
    const { data } = await api.put(`/invoices/${invoiceId}/payments/${paymentId}`, payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getInvoicesByStudent = async (studentId: number, page = 0, size = 20) => {
  try {
    const { data } = await api.get(`/invoices/student/${studentId}?page=${page}&size=${size}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const getPaymentById = async (invoiceId: string, paymentId: string) => {
  try {
    const { data } = await api.get(`/invoices/${invoiceId}/payments/${paymentId}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const downloadInvoicePdf = async (invoiceId: string): Promise<string> => {
  try {
    // This endpoint returns JSON with a hosted file URL, not a PDF byte stream.
    const { data } = await api.post(`/invoices/${invoiceId}/pdf`);
    return data?.data?.url ?? "";
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const getInvoicesByBranch = async ({
  branchId,
  page,
  size,
  classId,
  termId,
  search,
  status,
  startDate,
  endDate,
}: {
  branchId: number;
  page: number;
  size: number;
  classId?: number;
  termId?: number;
  search?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}) => {
  try {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (classId) params.set("classId", String(classId));
    if (termId) params.set("termId", String(termId));
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    const { data } = await api.get(`/invoices/${branchId}?${params.toString()}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

// export const getInvoicePreview = async (invoiceId: string) => {
//   try {
//     const { data } = await api.get(`/invoices/${invoiceId}/preview`);

export const updateInvoiceSettings = async (invoiceId: number, payload: UpdateInvoiceSettingsPayload) => {
  try {
    const { data } = await api.put(`/invoice-settings/${invoiceId}`, payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export type PendingPaymentFeeItem = {
  studentFeeItemId: number;
  name: string;
  amount: number;
};

export type PendingPaymentEntry = {
  paymentId: number;
  invoiceId: number;
  invoiceNumber: string;
  studentId: number;
  studentName: string;
  studentAvatar: string | null;
  branchId: number;
  termId: number;
  date: string;
  submittedAt: string;
  amount: number;
  method: PaymentMethod;
  paidBy: { id: number; name: string; avatar: string | null };
  proofUrl: string;
  /** Every receipt the parent attached. `proofUrl` is the first one, kept for backends that send only that. */
  proofUrls?: string[];
  reference?: string | null;
  note: string | null;
  /** The parent sent a receipt without choosing fee items; the backend applies it on approval. */
  receiptOnly?: boolean;
  /** The parent replaced the receipt after an earlier rejection. */
  resubmitted?: boolean;
  feeItems: PendingPaymentFeeItem[];
};

export const getPendingPaymentProofUrls = (payment: Pick<PendingPaymentEntry, "proofUrl" | "proofUrls">): string[] =>
  Array.from(new Set(payment.proofUrls?.length ? payment.proofUrls : payment.proofUrl ? [payment.proofUrl] : []));

export type PendingPaymentsResponse = {
  content: PendingPaymentEntry[];
  totalElements: number;
  totalAmount: number;
  page: number;
  size: number;
};

export type PendingPaymentsParams = {
  branchId?: number;
  termId?: number;
  search?: string;
  page?: number;
  size?: number;
};

export type TerminalTransaction = {
  id: number;
  date: string;
  amount: number;
  reference: string;
  terminal: string;
};

export const getTerminalTransactions = async (branchId: number, invoiceId?: string): Promise<TerminalTransaction[]> => {
  try {
    const params = new URLSearchParams({ branchId: String(branchId), status: "UNMATCHED" });
    if (invoiceId) params.append("invoiceId", invoiceId);
    const { data } = await api.get(`/payment-terminals/transactions?${params.toString()}`);
    return data?.data ?? data ?? [];
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getPendingPayments = async ({
  branchId,
  termId,
  search,
  page = 0,
  size = 10,
}: PendingPaymentsParams = {}): Promise<PendingPaymentsResponse> => {
  try {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (branchId) params.append("branchId", String(branchId));
    if (termId) params.append("termId", String(termId));
    if (search) params.append("search", search);
    const { data } = await api.get(`/invoices/payments/pending?${params.toString()}`);
    return data?.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const approvePendingPayment = async (invoiceId: number, paymentId: number, note?: string) => {
  try {
    const { data } = await api.post(`/invoices/${invoiceId}/payments/${paymentId}/approve`, note ? { note } : {});
    return data?.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const rejectPendingPayment = async (invoiceId: number, paymentId: number, note: string) => {
  try {
    const { data } = await api.post(`/invoices/${invoiceId}/payments/${paymentId}/reject`, { note });
    return data?.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};
