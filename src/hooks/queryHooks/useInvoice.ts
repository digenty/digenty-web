import { keepPreviousPage } from "@/lib/keepPreviousPage";
import {
  addPayment,
  AddPaymentPayload,
  approvePendingPayment,
  createInvoice,
  createInvoiceDraft,
  CreateInvoicePayload,
  createInvoiceSettings,
  CreateInvoiceSettingsPayload,
  deleteInvoice,
  deleteInvoices,
  downloadInvoicePdf,
  getInvoiceDetail,
  getInvoicesByBranch,
  getInvoicesByStudent,
  getInvoiceSettings,
  getNextInvoiceNumber,
  getPaymentById,
  getPaymentHistory,
  getTerminalTransactions,
  getPendingPayments,
  PendingPaymentsParams,
  rejectPendingPayment,
  sendInvoiceReminder,
  updateInvoice,
  UpdateInvoicePayload,
  updateInvoiceSettings,
  UpdateInvoiceSettingsPayload,
  updatePayment,
} from "@/api/invoice";
import { invoiceKeys } from "@/queries/invoice";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useGetInvoices = ({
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
  branchId?: number;
  page: number;
  size: number;
  classId?: number;
  termId?: number;
  search?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}) => {
  return useQuery({
    queryKey: invoiceKeys.byBranch(branchId, page, size, classId, termId, search, status, startDate, endDate),
    queryFn: () => getInvoicesByBranch({ branchId: branchId as number, page, size, classId, termId, search, status, startDate, endDate }),
    enabled: !!branchId,
    placeholderData: keepPreviousPage(invoiceKeys.byBranch(branchId, page, size, classId, termId, search, status, startDate, endDate), [2, 3, 6]),
  });
};

export const useGetInvoiceDetail = (invoiceId?: string) => {
  return useQuery({
    queryKey: invoiceKeys.detail(invoiceId),
    queryFn: () => getInvoiceDetail(invoiceId as string),
    enabled: !!invoiceId,
  });
};

export const useAddPayment = (invoiceId?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: invoiceKeys.addPayment(invoiceId),
    mutationFn: (payload: AddPaymentPayload) => addPayment(invoiceId as string, payload),
    onSuccess: () => {
      // Detail, payment history, lists and terminal matches all change when a payment lands. Mark them stale
      // without refetching: the page that records the payment is about to navigate away, and refetching from
      // it fires server actions (token lookup) that can land after the redirect and pull the URL back.
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all, refetchType: "none" });
    },
  });
};

export const useGetTerminalTransactions = (branchId?: number, invoiceId?: string) =>
  useQuery({
    queryKey: invoiceKeys.terminalTransactions(branchId, invoiceId),
    queryFn: () => getTerminalTransactions(branchId as number, invoiceId),
    enabled: !!branchId,
    retry: false,
  });

export const useCreateInvoice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: invoiceKeys.create,
    mutationFn: (payload: CreateInvoicePayload) => createInvoice(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
};

export const useCreateInvoiceDraft = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: invoiceKeys.draft,
    mutationFn: (payload: CreateInvoicePayload) => createInvoiceDraft(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
};

export const useUpdateInvoice = (invoiceId?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: invoiceKeys.update(invoiceId),
    mutationFn: (payload: UpdateInvoicePayload) => updateInvoice(invoiceId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.detail(invoiceId) });
    },
  });
};

export const useGetNextInvoiceNumber = (branchId?: number) => {
  return useQuery({
    queryKey: invoiceKeys.nextNumber(branchId),
    queryFn: () => getNextInvoiceNumber(branchId!),
    enabled: !!branchId,
  });
};

export const useGetInvoiceSettings = () => {
  return useQuery({
    queryKey: invoiceKeys.settings(),
    queryFn: () => getInvoiceSettings(),
    retry: false,
  });
};

export const useCreateInvoiceSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateInvoiceSettingsPayload) => createInvoiceSettings(payload),
    onSuccess: (_, v) => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.settings() });
    },
  });
};

export const useGetPaymentHistory = (invoiceId?: string, page = 0, size = 10) =>
  useQuery({
    queryKey: [...invoiceKeys.paymentHistory(invoiceId), page, size],
    queryFn: () => getPaymentHistory(invoiceId!, page, size),
    enabled: !!invoiceId,
    placeholderData: keepPreviousPage([...invoiceKeys.paymentHistory(invoiceId), page, size], [3, 4]),
  });

export const useSendInvoiceReminder = () => {
  return useMutation({
    mutationFn: (invoiceId: string) => sendInvoiceReminder(invoiceId),
  });
};

export const useDeleteInvoice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invoiceId: string) => deleteInvoice(invoiceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
};

export const useDeleteInvoices = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invoiceIds: string[]) => deleteInvoices(invoiceIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
};

export const useGetInvoicesByStudent = (studentId?: number, page = 0, size = 50) =>
  useQuery({
    queryKey: invoiceKeys.byStudent(studentId, page, size),
    queryFn: () => getInvoicesByStudent(studentId!, page, size),
    enabled: !!studentId,
    placeholderData: keepPreviousPage(invoiceKeys.byStudent(studentId, page, size), [3, 4]),
  });

export const useGetPaymentById = (invoiceId?: string, paymentId?: string) =>
  useQuery({
    queryKey: invoiceKeys.paymentById(invoiceId, paymentId),
    queryFn: () => getPaymentById(invoiceId!, paymentId!),
    enabled: !!invoiceId && !!paymentId,
  });

export const useDownloadInvoicePdf = () =>
  useMutation({
    mutationFn: (invoiceId: string) => downloadInvoicePdf(invoiceId),
  });

export const useUpdatePayment = (invoiceId?: string, paymentId?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: invoiceKeys.updatePayment(invoiceId, paymentId),
    mutationFn: (payload: AddPaymentPayload) => updatePayment(invoiceId as string, paymentId as string, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
};

// export const useGetInvoicePreview = (invoiceId?: string) =>
//   useQuery({
//     queryKey: invoiceKeys.preview(invoiceId),
//     queryFn: () => getInvoicePreview(invoiceId!),
//     enabled: !!invoiceId,
//   });
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: invoiceKeys.settings() });
//     },
//   });
// };

export const useGetPendingPayments = (params: PendingPaymentsParams) => {
  const { branchId, termId, search, page = 0, size = 10 } = params;
  return useQuery({
    queryKey: invoiceKeys.pendingPayments(branchId, termId, search, page, size),
    queryFn: () => getPendingPayments({ branchId, termId, search, page, size }),
    placeholderData: keepPreviousPage(invoiceKeys.pendingPayments(branchId, termId, search, page, size), [5, 6, 7]),
    retry: false,
  });
};

export const useApprovePendingPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ invoiceId, paymentId, note }: { invoiceId: number; paymentId: number; note?: string }) =>
      approvePendingPayment(invoiceId, paymentId, note),
    onSuccess: (_data, { invoiceId }) => {
      queryClient.invalidateQueries({ queryKey: ["invoices", "payments", "pending"] });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.detail(String(invoiceId)) });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.paymentHistory(String(invoiceId)) });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
};

export const useRejectPendingPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ invoiceId, paymentId, note }: { invoiceId: number; paymentId: number; note: string }) =>
      rejectPendingPayment(invoiceId, paymentId, note),
    onSuccess: (_data, { invoiceId }) => {
      queryClient.invalidateQueries({ queryKey: ["invoices", "payments", "pending"] });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.paymentHistory(String(invoiceId)) });
    },
  });
};

export const useUpdateInvoiceSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ invoiceId, payload }: { invoiceId: number; payload: UpdateInvoiceSettingsPayload }) => updateInvoiceSettings(invoiceId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.settings() });
    },
  });
};
