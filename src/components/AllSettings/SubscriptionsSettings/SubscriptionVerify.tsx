"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "@/components/Toast";
import { useVerifySubscription } from "@/hooks/queryHooks/useSubscription";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { getApiErrorMessage } from "@/lib/apiError";

export const SubscriptionVerify = () => {
  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Subscriptions", url: "/staff/settings/subscription" },
    { label: "Verify Payment", url: "/staff/settings/subscription/verify" },
  ]);
  const router = useRouter();
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? "";
  const hasHandledSuccess = useRef(false);

  useEffect(() => {
    if (!reference) {
      router.replace("/staff/settings/subscription");
    }
  }, [reference, router]);

  const { isLoading, isSuccess, isError, error } = useVerifySubscription(reference);

  useEffect(() => {
    if (isSuccess && !hasHandledSuccess.current) {
      hasHandledSuccess.current = true;
      toast({ title: "Subscription activated successfully", type: "success" });
      router.replace("/staff/settings/subscription");
    }
  }, [isSuccess, router]);

  if (!reference || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <div className="bg-bg-state-soft h-10 w-10 animate-pulse rounded-full" />
        <p className="text-text-subtle text-sm">Verifying your payment…</p>
      </div>
    );
  }

  if (isError) {
    const message = getApiErrorMessage(error, "Payment verification failed.");
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-text-default text-sm font-medium">{message}</p>
        <p className="text-text-muted text-xs">Your payment could not be confirmed. Please try again or contact support.</p>
        <Link
          href="/staff/settings/subscription/plans"
          className="h-11 rounded-xl bg-[#FFB8E8] px-5 text-sm font-medium whitespace-nowrap text-[#1c1b29]"
        >
          Back to Plans
        </Link>
      </div>
    );
  }

  return null;
};
