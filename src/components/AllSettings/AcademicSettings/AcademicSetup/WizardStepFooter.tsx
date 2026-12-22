"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export const WizardStepFooter = ({
  onBack,
  backDisabled,
  onContinue,
  continueDisabled,
  isLoading,
  continueLabel = "Continue",
  showContinueArrow = true,
}: {
  onBack?: () => void;
  backDisabled?: boolean;
  onContinue: () => void;
  continueDisabled?: boolean;
  isLoading?: boolean;
  continueLabel?: string;
  showContinueArrow?: boolean;
}) => {
  return (
    <div className="border-border-default mt-6 flex w-full items-center justify-between gap-3 border-t pt-4">
      <Button
        type="button"
        onClick={onBack}
        disabled={backDisabled || !onBack}
        className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! flex h-10 items-center gap-1 rounded-xl border px-4 text-sm font-medium whitespace-nowrap disabled:opacity-40"
      >
        <ChevronLeft className="size-4" /> Back
      </Button>

      <Button
        type="button"
        onClick={onContinue}
        disabled={continueDisabled}
        className="flex h-10 items-center gap-1 rounded-xl bg-[#FFB8E8]! px-5 text-sm font-medium whitespace-nowrap text-[#1c1b29]! hover:bg-[#ffa6e2]!"
      >
        {isLoading && <Spinner className="size-4" />}
        {continueLabel} {showContinueArrow && <ChevronRight className="size-4" />}
      </Button>
    </div>
  );
};
