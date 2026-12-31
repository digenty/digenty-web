"use client";

import { useRetryFailed } from "@/hooks/useRetryFailed";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, RotateCw } from "lucide-react";
import { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { Skeleton } from "../ui/skeleton";

export type PastelCardTone = "pink" | "yellow" | "blue" | "lilac" | "coral" | "green";

// Fixed pastel fills (not themed) so the dark text stays readable in light and dark mode alike.
const TONE_CLASSES: Record<PastelCardTone, string> = {
  pink: "bg-[#FFB8E8]",
  yellow: "bg-[#FFD166]",
  blue: "bg-[#C7DCFF]",
  lilac: "bg-[#D6C2FF]",
  coral: "bg-[#F7A1A8]",
  green: "bg-[#ABEFC6]",
};

export type PastelCardBadge = {
  label: string;
  /** "up" / "down" add an arrow and a green / red text colour. Omit for a plain badge. */
  trend?: "up" | "down";
};

export type PastelCardProps = {
  title: ReactNode;
  value: ReactNode;
  tone: PastelCardTone;
  /** Small caption bottom-left, e.g. "This term". */
  footer?: ReactNode;
  /** White pill bottom-right, e.g. a percentage or a "Review" tag. */
  badge?: PastelCardBadge;
  loading?: boolean;
  /** The figure couldn't be loaded. Shows that, with a Retry button, instead of a zero that looks real. */
  error?: boolean;
  /** The main text of `value` when it isn't plain text, so its size can be fitted to the card. */
  valueText?: string;
  /** Icon shown in a white tile at the top right. Its fill is forced dark so it reads on the white tile in dark mode too. */
  icon?: ReactNode;
  /** Makes the whole card a toggle, e.g. a tile that filters the list below it. */
  onClick?: () => void;
  selected?: boolean;
  className?: string;
};

// Widest a character gets at this weight, as a share of the font size. Lets a long amount shrink to fit instead of being cut off.
const CHAR_WIDTH = 0.62;
const fitTo = (text?: string) => ({ "--fit": text ? `${(100 / (text.length * CHAR_WIDTH)).toFixed(2)}cqi` : "100rem" }) as CSSProperties;

/** A pastel summary tile: title, big value, and a footer line with an optional badge. */
export const PastelCard = ({ title, value, tone, footer, badge, loading, error, valueText, icon, onClick, selected, className }: PastelCardProps) => {
  const retry = useRetryFailed();
  const text = valueText ?? (typeof value === "string" || typeof value === "number" ? String(value) : undefined);

  return (
    <div
      {...(onClick && {
        role: "button",
        tabIndex: 0,
        "aria-pressed": selected,
        onClick,
        onKeyDown: (event: KeyboardEvent) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          onClick();
        },
      })}
      className={cn(
        "flex min-w-0 flex-col justify-between gap-6 rounded-2xl p-4 text-[#1c1b29] md:p-5",
        TONE_CLASSES[tone],
        onClick && "focus-visible:ring-border-highlight cursor-pointer focus-visible:ring-2 focus-visible:outline-none",
        selected && "ring-2 ring-[#1c1b29] ring-inset",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="min-w-0 text-sm font-medium break-words">{title}</span>
        {icon && (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#1c1b29] [&_path[fill]]:fill-[#1c1b29]! [&_svg]:size-4 [&_svg[fill]]:fill-[#1c1b29]!">
            {icon}
          </span>
        )}
      </div>

      {loading ? (
        <Skeleton className="h-9 w-28 rounded-md bg-white/50" />
      ) : error ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-sm font-semibold md:text-base">Couldn&apos;t load</span>
          <button
            type="button"
            onClick={event => {
              event.stopPropagation();
              retry();
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium"
          >
            <RotateCw className="size-3" /> Retry
          </button>
        </div>
      ) : (
        <div className="@container">
          <h3
            style={fitTo(text)}
            className="text-[length:clamp(0.875rem,var(--fit),1.5rem)] leading-tight font-semibold tracking-tight break-words md:text-[length:clamp(0.875rem,var(--fit),2.25rem)]"
          >
            {value}
          </h3>
        </div>
      )}

      {(footer || badge) && !error && (
        <div className="flex items-center gap-2 text-xs">
          {footer && (typeof footer === "string" ? <span className="min-w-0">{footer}</span> : <div className="min-w-0 flex-1">{footer}</div>)}
          {badge && !loading && (
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-0.5 rounded-full bg-white px-2 py-0.5 font-medium",
                badge.trend === "up" && "text-emerald-600",
                badge.trend === "down" && "text-red-600",
              )}
            >
              {badge.trend === "up" && <ArrowUp className="size-3" />}
              {badge.trend === "down" && <ArrowDown className="size-3" />}
              {badge.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

/** Responsive grid for a row of PastelCards (2 per row on mobile, 4 on large screens). */
export const PastelCards = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("grid w-full grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4", className)}>{children}</div>
);
