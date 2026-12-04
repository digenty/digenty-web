import type { FeeStatus, InvoiceLineItem, PendingFeeItem } from "@/api/parent-fees";

/** The three plain-language groups a parent sees. Overdue fees sit in "unpaid" with a red tag. */
export type FeeGroupKey = "UNPAID" | "PARTIAL" | "OPTIONAL" | "PAID";

export type GroupedFee = InvoiceLineItem & { required: boolean };

export const FEE_GROUPS: { key: FeeGroupKey; title: string; hint: string; dot: string }[] = [
  { key: "UNPAID", title: "Not paid yet", hint: "Nothing paid on these fees", dot: "bg-bg-basic-red-accent" },
  { key: "PARTIAL", title: "Part paid", hint: "You've paid some, a balance is left", dot: "bg-bg-basic-orange-accent" },
  {
    key: "OPTIONAL",
    title: "Optional extras",
    hint: "Not required. Pay only if you want them",
    dot: "bg-bg-basic-gray-accent",
  },
  { key: "PAID", title: "Fully paid", hint: "Nothing more to pay", dot: "bg-bg-basic-green-accent" },
];

/** Backend `status` wins when present; otherwise it is worked out from the amounts, so this works before the backend adds the field. */
export const getFeeGroup = (fee: Pick<InvoiceLineItem, "status" | "amountPaid" | "balance"> & { required?: boolean }): FeeGroupKey => {
  // An optional fee nobody has started paying isn't owed: it is an extra the parent may choose, so it never counts against the invoice.
  if (fee.required === false && fee.amountPaid <= 0 && fee.balance > 0) return "OPTIONAL";
  const status: FeeStatus | undefined = fee.status;
  if (status === "PAID") return "PAID";
  if (status === "PARTIALLY_PAID") return "PARTIAL";
  if (status === "PENDING" || status === "OVERDUE") return fee.amountPaid > 0 ? "PARTIAL" : "UNPAID";
  if (fee.balance <= 0) return "PAID";
  return fee.amountPaid > 0 ? "PARTIAL" : "UNPAID";
};

export const isFeeOverdue = (fee: Pick<InvoiceLineItem, "status" | "dueDate" | "balance">, today = new Date().toISOString().slice(0, 10)) =>
  fee.balance > 0 && (fee.status === "OVERDUE" || (!!fee.dueDate && fee.dueDate < today));

export const groupFees = (fees: GroupedFee[]): Record<FeeGroupKey, GroupedFee[]> => {
  const groups: Record<FeeGroupKey, GroupedFee[]> = { UNPAID: [], PARTIAL: [], OPTIONAL: [], PAID: [] };
  fees.forEach(fee => groups[getFeeGroup(fee)].push(fee));
  return groups;
};

/**
 * A fee can be ticked whenever it still has a balance. The pay-fees data is only consulted to rule out a fee the backend has marked as not
 * payable (an empty `payableAmounts`); a fee missing from it is still selectable, since the invoice line already says it is owed.
 */
export const isFeeSelectable = (fee: Pick<InvoiceLineItem, "balance">, pendingFee?: Pick<PendingFeeItem, "payableAmounts">) =>
  fee.balance > 0 && !(pendingFee?.payableAmounts && pendingFee.payableAmounts.length === 0);

/** What the parent actually owes: everything except optional fees they haven't started paying. */
export const getAmountOwed = (fees: GroupedFee[]) => fees.reduce((sum, fee) => (getFeeGroup(fee) === "OPTIONAL" ? sum : sum + fee.balance), 0);
