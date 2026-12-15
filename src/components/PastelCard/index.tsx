import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp } from "lucide-react";
import { ReactNode } from "react";
import { Skeleton } from "../ui/skeleton";

export type PastelCardTone = "pink" | "yellow" | "blue" | "lilac";

// Fixed pastel fills (not themed) so the dark text stays readable in light and dark mode alike.
const TONE_CLASSES: Record<PastelCardTone, string> = {
  pink: "bg-[#FFB8E8]",
  yellow: "bg-[#FFD166]",
  blue: "bg-[#C7DCFF]",
  lilac: "bg-[#D6C2FF]",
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
  /** Icon shown in a white tile at the top right. Its fill is forced dark so it reads on the white tile in dark mode too. */
  icon?: ReactNode;
  className?: string;
};

/** A pastel summary tile: title, big value, and a footer line with an optional badge. */
export const PastelCard = ({ title, value, tone, footer, badge, loading, icon, className }: PastelCardProps) => (
  <div className={cn("flex min-w-0 flex-col justify-between gap-6 rounded-2xl p-4 text-[#1c1b29] md:p-5", TONE_CLASSES[tone], className)}>
    <div className="flex items-start justify-between gap-2">
      <span className="truncate text-sm font-medium">{title}</span>
      {icon && (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#1c1b29] [&_path[fill]]:fill-[#1c1b29]! [&_svg]:size-4 [&_svg[fill]]:fill-[#1c1b29]!">
          {icon}
        </span>
      )}
    </div>

    {loading ? (
      <Skeleton className="h-9 w-28 rounded-md bg-white/50" />
    ) : (
      <h3 className="truncate text-2xl font-semibold tracking-tight md:text-4xl">{value}</h3>
    )}

    {(footer || badge) && (
      <div className="flex items-center gap-2 text-xs">
        {footer && (typeof footer === "string" ? <span className="truncate">{footer}</span> : <div className="min-w-0 flex-1">{footer}</div>)}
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

/** Responsive grid for a row of PastelCards (2 per row on mobile, 4 on large screens). */
export const PastelCards = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("grid w-full grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4", className)}>{children}</div>
);
