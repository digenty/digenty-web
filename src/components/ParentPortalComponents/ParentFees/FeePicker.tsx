"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PendingFeeItem } from "@/api/parent-fees";
import { InstallmentSchedule } from "./InstallmentSchedule";

const ProgressBar = ({ paid, amount }: { paid: number; amount: number }) => {
  const progressPercentage = amount ? Math.min((paid / amount) * 100, 100) : 0;
  return (
    <div className="bg-border-default relative h-1 w-full overflow-hidden rounded-full">
      <div className="bg-bg-basic-green-accent h-full transition-all duration-500 ease-in-out" style={{ width: `${progressPercentage}%` }} />
    </div>
  );
};

/** Null when `amount` is payable for `fee`; otherwise the reason it isn't. Paying the full balance is always allowed. */
export const getAmountError = (fee: PendingFeeItem, amount: number): string | null => {
  if (amount <= 0 || amount >= fee.balance) return null;
  if (fee.payableAmounts && fee.payableAmounts.length > 0 && !fee.payableAmounts.includes(amount)) {
    return `Allowed amounts: ${fee.payableAmounts.map(a => `₦${a.toLocaleString()}`).join(", ")}`;
  }
  if (fee.minimumPartPayment != null && amount < fee.minimumPartPayment) {
    return `Minimum payment is ₦${fee.minimumPartPayment.toLocaleString()}`;
  }
  return null;
};

export const FeeItemRow = ({
  fee,
  checked,
  onCheck,
  amount,
  onAmountChange,
}: {
  fee: PendingFeeItem;
  checked: boolean;
  onCheck: (id: number) => void;
  amount: number;
  onAmountChange: (id: number, amount: number) => void;
}) => {
  const amountAfterPayment = fee.balance - amount;
  const settled = fee.payableAmounts !== null && fee.payableAmounts.length === 0;
  const amountError = getAmountError(fee, amount);

  return (
    <div className="border-border-default flex w-full flex-col gap-3 rounded-sm border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {!settled && <Checkbox checked={checked} onCheckedChange={() => onCheck(fee.studentFeeItemId)} className="rounded-sm" />}
          <p className="text-text-default text-sm">{fee.name}</p>
        </div>
        <p className="text-text-default text-sm font-medium">₦{fee.amount.toLocaleString()}</p>
      </div>

      {fee.amountPaid > 0 && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-text-subtle text-sm font-medium">Paid: ₦{fee.amountPaid.toLocaleString()}</p>
            <p className="text-text-muted text-sm">Balance: ₦{fee.balance.toLocaleString()}</p>
          </div>
          <ProgressBar paid={fee.amountPaid} amount={fee.amount} />
        </>
      )}

      <InstallmentSchedule fee={fee} />

      {checked && !settled && (
        <div className="flex flex-col gap-2">
          <p className="text-text-default text-sm font-medium">Amount Paid</p>

          <div className="flex items-center gap-2">
            <div className="bg-bg-input-soft! flex h-8 flex-1 items-center gap-1 rounded-md px-3 py-2">
              <span className="text-text-muted text-sm">₦</span>
              <Input
                type="number"
                value={amount || ""}
                onChange={e => onAmountChange(fee.studentFeeItemId, Math.max(0, Math.min(Number(e.target.value) || 0, fee.balance)))}
                placeholder="0.00"
                className="text-text-default h-5 border-none! bg-none p-0 text-sm"
              />
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => onAmountChange(fee.studentFeeItemId, fee.balance)}
              className="bg-bg-input-soft text-text-subtle hover:bg-bg-input-soft text-sm font-medium"
            >
              Full Amount
            </Button>
          </div>

          {amountError && <p className="text-text-destructive text-xs">{amountError}</p>}

          <div className="border-border-default rounded-md border">
            <div className="border-border-default flex items-center justify-between border-b p-4">
              <p className="text-text-default text-sm">Paying now</p>
              <p className="text-text-default text-sm">₦{amount.toLocaleString()}</p>
            </div>
            <div className="flex items-center justify-between p-4">
              <p className="text-text-default text-sm">Amount after Payment</p>
              <p className="text-text-success text-sm">₦{Math.max(amountAfterPayment, 0).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
