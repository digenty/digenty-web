"use client";

import { DiaryEntry, DiaryEntryType } from "@/api/diary";
import { PastelCard, PastelCardTone } from "@/components/PastelCard";
import { CircleCheck, Clock, MessageSquare, Users } from "lucide-react";
import { getApiErrorMessage } from "@/lib/apiError";
import { cn } from "@/lib/utils";
import { DIARY_ENTRY_TYPE_CONFIG } from "@/queries/diary";

const safeDate = (value: string | number | Date | null | undefined) => {
  if (!value) return null;
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
};

export const formatLongDate = (value: string | null | undefined) => {
  const date = safeDate(value);
  if (!date) return "—";
  return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};

export const formatDayAndMonth = (value: string | null | undefined) => {
  const date = safeDate(value);
  if (!date) return "—";
  return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
};

export const formatShortDate = (value: string | null | undefined) => {
  const date = safeDate(value);
  if (!date) return "—";
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
};

export const formatTime = (value: string | null | undefined) => {
  const date = safeDate(value);
  if (!date) return "—";
  return date.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });
};

export const formatDateTime = (value: string | null | undefined) => {
  const date = safeDate(value);
  if (!date) return "—";
  return `${date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}, ${formatTime(value)}`;
};

export const toISODate = (date: Date) => {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60 * 1000).toISOString().slice(0, 10);
};

export const startOfWeek = (date: Date) => {
  const result = new Date(date);
  const day = result.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  result.setDate(result.getDate() + diff);
  result.setHours(0, 0, 0, 0);
  return result;
};

type DotBadgeProps = {
  label: string;

  dot?: string;
  className?: string;
};

export const DotBadge = ({ label, dot, className }: DotBadgeProps) => (
  <span
    className={cn(
      "border-border-default text-text-default inline-flex w-fit shrink-0 items-center gap-1.5 rounded-md border px-2 py-[3px] text-xs leading-4 font-medium whitespace-nowrap",
      className,
    )}
  >
    {dot && <span className={cn("size-1.5 shrink-0 rounded-full", dot)} aria-hidden />}
    {label}
  </span>
);

export const EntryTypeBadge = ({ type, dueDate }: { type: DiaryEntryType; dueDate?: string | null }) => {
  const config = DIARY_ENTRY_TYPE_CONFIG[type];
  const label = config.requiresDueDate && dueDate ? `${config.label} · due ${formatShortDate(dueDate)}` : config.label;
  return <DotBadge label={label} dot={config.dot} className={config.badge} />;
};

export const sortEntries = <T extends Pick<DiaryEntry, "position">>(entries: T[]) => [...entries].sort((a, b) => a.position - b.position);

export type StatSwatch = "blue" | "green" | "amber" | "pink";

const SWATCH_TONE: Record<StatSwatch, PastelCardTone> = { blue: "blue", green: "yellow", amber: "lilac", pink: "pink" };

const SWATCH_ICON: Record<StatSwatch, React.ReactNode> = {
  blue: <Users />,
  green: <CircleCheck />,
  amber: <Clock />,
  pink: <MessageSquare />,
};

export const StatCard = ({
  label,
  value,
  swatch,
  Icon,
  progress,
  error,
}: {
  label: string;
  value: string;
  swatch: StatSwatch;
  Icon?: () => React.ReactNode;
  progress?: { value: number; total: number };
  error?: boolean;
}) => (
  <PastelCard
    className="flex-1"
    tone={SWATCH_TONE[swatch]}
    title={label}
    value={value}
    error={error}
    icon={Icon ? <Icon /> : SWATCH_ICON[swatch]}
    footer={
      progress ? (
        <div className="w-full [&>div]:bg-white/60">
          <ProgressBar value={progress.value} total={progress.total} tone="bg-[#1c1b29]" />
        </div>
      ) : undefined
    }
  />
);

export const ProgressBar = ({ value, total, tone = "bg-bg-basic-green-accent" }: { value: number; total: number; tone?: string }) => {
  const percent = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div
      className="bg-bg-basic-gray-alpha-10 h-1.5 w-full overflow-hidden rounded-full"
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={cn("h-full rounded-full transition-[width]", tone)} style={{ width: `${percent}%` }} />
    </div>
  );
};

export const DiaryCard = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("border-border-default bg-bg-default shadow-light w-full overflow-hidden rounded-2xl border", className)}>{children}</div>
);

export const DiaryCardHeader = ({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) => (
  <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-3">
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <p className="text-text-default text-sm leading-5 font-semibold">{title}</p>
      {description && <p className="text-text-muted text-xs leading-4">{description}</p>}
    </div>
    {action}
  </div>
);

export const getDiaryErrorMessage = (error: unknown) => getApiErrorMessage(error, "Please try again.");
