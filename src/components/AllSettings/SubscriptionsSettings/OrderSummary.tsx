"use client";

import { Button } from "@/components/ui/button";
import { BankCard, Alert } from "@digenty/icons";
import { BillingCycle } from "./type";
import { Toggle } from "@/components/Toggle";

interface OrderSummaryProps {
  planName: string;
  studentCount: number;
  billingCycle: BillingCycle;
  subtotal: number;
  useReferral: boolean;
  onToggleReferral: (v: boolean) => void;
  referralBalance: number;
  onPay: () => void;
  isPending?: boolean;
  disabled?: boolean;
}

export const OrderSummary = ({
  planName,
  studentCount,
  billingCycle,
  subtotal,
  useReferral,
  onToggleReferral,
  referralBalance,
  onPay,
  isPending,
  disabled,
}: OrderSummaryProps) => {
  const billingLabel = billingCycle === "Termly" ? "Monthly" : "Yearly";
  const totalCost = useReferral ? Math.max(0, subtotal - referralBalance) : subtotal;

  return (
    <div className="border-border-default bg-bg-default shadow-light flex h-fit flex-col gap-6 rounded-2xl border p-4 md:p-6">
      <h3 className="text-text-default text-lg font-semibold">Order summary</h3>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-subtle">Plan</span>
          <span className="text-text-default font-medium">{planName} Plan</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-subtle">Students</span>
          <span className="text-text-default font-medium">{studentCount.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-subtle">Billing</span>
          <span className="text-text-default font-medium">{billingLabel}</span>
        </div>
      </div>

      <div className="border-border-default border-t" />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-subtle">Subtotal</span>
          <span className="text-text-default font-medium">₦{subtotal.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-default font-semibold">Total Cost</span>
          <span className="text-text-default font-semibold">₦{totalCost.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BankCard fill="var(--color-icon-default-muted)" className="h-4 w-4" />
            <span className="text-text-default text-xs font-medium">Use Referral Earnings</span>
          </div>
          <Toggle withBorder={false} checked={useReferral} onChange={e => onToggleReferral(e.target.checked)} />
        </div>
        <div className="rounded-xl bg-[#E3F6EA] px-3 py-2.5 text-sm font-medium text-[#1B7A4B]">
          Referral Balance (₦{referralBalance.toLocaleString()})
        </div>
      </div>

      <div className="flex gap-3 rounded-xl bg-[#F6F8FC] p-3 dark:bg-white/5">
        <Alert fill="var(--color-icon-default-subtle)" className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="text-text-subtle text-xs leading-relaxed">
          You&apos;ll be redirected to a secure payment gateway to complete this transaction. Your subscription begins once payment is confirmed.
        </p>
      </div>

      <Button
        onClick={onPay}
        disabled={disabled || isPending}
        className="h-11 h-12 w-full rounded-xl bg-[#FFB8E8]! px-5 text-sm font-medium whitespace-nowrap text-[#1c1b29]! hover:bg-[#ffa6e2]!"
      >
        <BankCard fill="var(--color-icon-white-default)" className="h-4 w-4" />
        {isPending ? "Processing..." : `Pay ₦${totalCost.toLocaleString()}`}
      </Button>
    </div>
  );
};
