import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const STEPS = ["Add your files", "AI reads them", "Check your notes"];

export const UploadSteps = ({ current }: { current: 1 | 2 | 3 }) => (
  <ol aria-label="Steps" className="flex flex-wrap gap-x-6 gap-y-3">
    {STEPS.map((label, index) => {
      const step = index + 1;
      const isCurrent = step === current;
      return (
        <li
          key={label}
          aria-current={isCurrent ? "step" : undefined}
          className={cn("flex items-center gap-2.5 text-sm", isCurrent ? "text-text-default font-semibold" : "text-text-muted font-medium")}
        >
          <span
            className={cn(
              "flex size-7 items-center justify-center rounded-full text-xs font-semibold",
              step < current ? "bg-[#ABEFC6] text-[#053321]" : isCurrent ? "bg-[#D6C2FF] text-[#1c1b29]" : "bg-bg-state-soft",
            )}
          >
            {step < current ? <Check className="size-4" /> : step}
          </span>
          <span className={cn(!isCurrent && "hidden md:inline")}>{label}</span>
        </li>
      );
    })}
  </ol>
);
