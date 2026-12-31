import { Check, Minus } from "lucide-react";

import { cn } from "@/lib/utils";

export type WeekState = "CHECK" | "READY" | "DRAFT" | "SENT" | "MISSING" | "NO_LESSON";

const STATE_TONES: Record<WeekState, { dot: string; text: string }> = {
  CHECK: { dot: "bg-[#FFD166] text-[#4A3500]", text: "text-bg-basic-amber-strong" },
  READY: { dot: "bg-[#ABEFC6] text-[#053321]", text: "text-bg-basic-green-strong" },
  DRAFT: { dot: "bg-[#D6C2FF] text-[#2E1660]", text: "text-text-muted" },
  SENT: { dot: "bg-[#ABEFC6] text-[#053321]", text: "text-bg-basic-green-strong" },
  MISSING: { dot: "bg-[#F7A1A8] text-[#1c1b29]", text: "text-bg-basic-red-strong" },
  NO_LESSON: { dot: "bg-bg-state-soft text-text-subtle", text: "text-text-muted" },
};

export type WeekItem = { week: number; topic: string; state: WeekState; label: string };

/** Every week of the term in the file, with what is left to do in each. */
export const WeekList = ({ weeks, current, onChange }: { weeks: WeekItem[]; current: number; onChange: (week: number) => void }) => (
  <nav
    aria-label="Weeks in your file"
    className="border-border-default bg-bg-default flex gap-1 overflow-x-auto rounded-2xl border p-2.5 lg:w-60 lg:shrink-0 lg:flex-col"
  >
    {weeks.map(({ week, topic, state, label }) => (
      <button
        key={week}
        type="button"
        aria-current={current === week ? "step" : undefined}
        aria-label={`Week ${week}, ${topic}, ${label}`}
        onClick={() => onChange(week)}
        className={cn(
          "flex min-h-14 w-52 shrink-0 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left lg:w-full",
          current === week ? "bg-bg-badge-blue" : "hover:bg-bg-muted",
        )}
      >
        <span className={cn("flex size-7.5 shrink-0 items-center justify-center rounded-full text-xs font-semibold", STATE_TONES[state].dot)}>
          {state === "SENT" ? <Check className="size-4" /> : state === "NO_LESSON" ? <Minus className="size-4" /> : week}
        </span>
        <span className="min-w-0">
          <span className="text-text-default block truncate text-sm font-semibold">{topic}</span>
          <span className={cn("block text-xs", STATE_TONES[state].text)}>
            Week {week} · {label}
          </span>
        </span>
      </button>
    ))}
  </nav>
);
