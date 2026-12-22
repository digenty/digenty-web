"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export const CARD = "border-border-default bg-bg-default shadow-light flex flex-col gap-5 rounded-2xl border p-4 md:p-6";
export const FIELD = "bg-bg-default! border-border-default text-text-default h-11 w-full rounded-xl border px-3 text-sm disabled:opacity-100";
export const READ_FIELD =
  "border-border-default text-text-default flex h-11 w-full items-center rounded-xl border bg-[#F6F8FC] px-3 text-sm dark:bg-white/5";
export const OUTLINE_BTN =
  "bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 shrink-0 rounded-xl border px-4 text-sm font-medium";
export const PINK_BTN = "h-10 shrink-0 rounded-xl bg-[#FFB8E8]! px-4 text-sm font-medium text-[#1c1b29]! hover:bg-[#ffa6e2]!";

export const CardHeader = ({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) => (
  <div className="flex items-start justify-between gap-3">
    <div>
      <h2 className="text-lg font-semibold md:text-xl">{title}</h2>
      <p className="text-text-muted text-sm">{subtitle}</p>
    </div>
    {action}
  </div>
);

export const FieldBlock = ({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) => (
  <div className="flex min-w-0 flex-col gap-1.5">
    <span className="text-text-default text-sm font-medium">{label}</span>
    {children}
    {error ? <p className="text-text-destructive text-xs">{error}</p> : hint ? <p className="text-text-muted text-xs">{hint}</p> : null}
  </div>
);

/** Rounded segmented picker (grey track, white active segment). */
export const Segmented = ({
  options,
  value,
  onChange,
  disabled,
  label,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label: string;
}) => (
  <div
    role="radiogroup"
    aria-label={label}
    className="hide-scrollbar flex w-full gap-1 overflow-x-auto rounded-2xl bg-[#F3F4F8] p-1.5 dark:bg-white/5"
  >
    {options.map(option => {
      const active = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={active}
          disabled={disabled}
          onClick={() => onChange(option.value)}
          className={cn(
            "h-9 min-w-12 shrink-0 rounded-xl px-4 text-sm font-medium whitespace-nowrap transition-all disabled:cursor-not-allowed",
            active ? "bg-bg-default text-text-default shadow-light" : "text-text-muted hover:text-text-default",
            disabled && !active && "opacity-60",
          )}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);

export const ToggleRow = ({ title, hint, children }: { title: string; hint: string; children: ReactNode }) => (
  <div className="border-border-default flex items-center justify-between gap-4 border-t pt-4 first:border-t-0 first:pt-0">
    <div>
      <div className="text-text-default text-sm font-medium md:text-base">{title}</div>
      <div className="text-text-muted text-sm">{hint}</div>
    </div>
    {children}
  </div>
);
