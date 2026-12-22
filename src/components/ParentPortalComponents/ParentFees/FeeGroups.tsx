"use client";

import { useState } from "react";
import { PendingFeeItem } from "@/api/parent-fees";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { CheckboxCircleFill } from "@digenty/icons";
import { InstallmentSchedule } from "./InstallmentSchedule";
import { FEE_GROUPS, FeeGroupKey, GroupedFee, getFeeGroup, groupFees, isFeeOverdue, isFeeSelectable } from "./feeGrouping";

const naira = (value: number) => `₦${value.toLocaleString()}`;

const FeeRow = ({
  fee,
  pendingFee,
  selectable,
  checked,
  onToggle,
}: {
  fee: GroupedFee;
  pendingFee?: PendingFeeItem;
  selectable: boolean;
  checked: boolean;
  onToggle: (id: number) => void;
}) => {
  const [showInstalments, setShowInstalments] = useState(false);
  const group = getFeeGroup(fee);
  const isOptionalExtra = group === "OPTIONAL";
  const percent = fee.amount ? Math.min((fee.amountPaid / fee.amount) * 100, 100) : 0;
  const overdue = isFeeOverdue(fee);
  const hasInstalments = !!pendingFee?.installments?.length;
  const canSelect = selectable && isFeeSelectable(fee, pendingFee);

  return (
    <div
      className={cn(
        "border-border-default flex flex-col gap-3 rounded-md border p-4 transition-colors",
        checked && "border-border-informative bg-bg-input-soft",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          {canSelect && (
            <Checkbox
              checked={checked}
              onCheckedChange={() => onToggle(fee.studentFeeItemId)}
              className="pdf-ignore mt-0.5 rounded-sm"
              aria-label={`Select ${fee.name} to pay`}
            />
          )}
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-text-default text-sm font-medium">{fee.name}</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge className="bg-bg-badge-gray text-bg-basic-gray-strong rounded-md text-[10px] font-medium">
                {fee.required ? "Required" : "Optional"}
              </Badge>
              {pendingFee?.paymentMode === "INSTALLMENT" && (
                <Badge className="bg-bg-badge-blue text-bg-basic-blue-strong rounded-md text-[10px] font-medium">Pay in parts</Badge>
              )}
              {overdue && <Badge className="bg-bg-badge-red text-bg-basic-red-strong rounded-md text-[10px] font-medium">Overdue</Badge>}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end">
          {group === "PAID" ? (
            <span className="text-text-success flex items-center gap-1 text-sm font-medium">
              <CheckboxCircleFill fill="var(--color-bg-basic-green-accent)" className="size-4" /> Paid
            </span>
          ) : (
            <>
              <span className="text-text-default text-sm font-semibold">{naira(fee.balance)}</span>
              <span className="text-text-muted text-xs">{isOptionalExtra ? "if you add it" : "left to pay"}</span>
            </>
          )}
        </div>
      </div>

      {group !== "UNPAID" && !isOptionalExtra && (
        <div className="flex flex-col gap-1.5">
          <div className="bg-border-default h-1.5 w-full overflow-hidden rounded-full">
            <div className="bg-bg-basic-green-accent h-full transition-all duration-500 ease-in-out" style={{ width: `${percent}%` }} />
          </div>
          <div className="text-text-muted flex justify-between text-xs">
            <span>
              Paid {naira(fee.amountPaid)} of {naira(fee.amount)}
            </span>
            {group === "PARTIAL" && <span>{Math.round(percent)}%</span>}
          </div>
        </div>
      )}

      {(group === "UNPAID" || isOptionalExtra) && (
        <div className="text-text-muted flex justify-between text-xs">
          <span>Total {naira(fee.amount)}</span>
          {fee.dueDate && <span>Due {fee.dueDate}</span>}
        </div>
      )}

      {!!fee.amountPendingReview && fee.amountPendingReview > 0 && (
        <div className="bg-bg-badge-orange text-bg-basic-orange-strong rounded-md px-2.5 py-1.5 text-xs">
          {naira(fee.amountPendingReview)} sent. Waiting for the school to confirm.
        </div>
      )}

      {hasInstalments && pendingFee && (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setShowInstalments(open => !open)}
            className="text-text-informative pdf-ignore w-fit text-xs font-medium underline"
          >
            {showInstalments ? "Hide instalments" : "See instalments"}
          </button>
          {showInstalments && <InstallmentSchedule fee={pendingFee} />}
        </div>
      )}
    </div>
  );
};

/**
 * The invoice's fees sorted into "Not paid yet", "Part paid" and "Fully paid", so a parent sees at a glance what still needs money.
 * Fully paid is folded away by default when there is still something to pay, since it needs no action.
 */
export const FeeGroups = ({
  fees,
  pendingById,
  selectable,
  selectedIds,
  onToggle,
  onSelectGroup,
  onFilterChange,
}: {
  fees: GroupedFee[];
  pendingById: Map<number, PendingFeeItem>;
  selectable: boolean;
  selectedIds: Set<number>;
  onToggle: (id: number) => void;
  onSelectGroup: (ids: number[], select: boolean) => void;
  /** Tells the parent which filter pill is active, so it can e.g. disable paying while only fully paid fees are shown. */
  onFilterChange?: (filter: FeeGroupKey | "ALL") => void;
}) => {
  const [filter, setFilter] = useState<FeeGroupKey | "ALL">("ALL");
  const [paidOpen, setPaidOpen] = useState(false);
  const groups = groupFees(fees);
  const hasUnsettled = groups.UNPAID.length + groups.PARTIAL.length > 0;
  const showsHint = (key: FeeGroupKey) => key === "OPTIONAL";

  if (fees.length === 0) return <p className="text-text-muted text-xs">No fees for this term</p>;

  const pills: { key: FeeGroupKey | "ALL"; label: string; count: number }[] = [
    { key: "ALL", label: "All", count: fees.length },
    ...FEE_GROUPS.map(group => ({ key: group.key, label: group.title, count: groups[group.key].length })),
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="pdf-ignore hide-scrollbar flex gap-2 overflow-x-auto" role="tablist" aria-label="Filter fees">
        {pills.map(pill => (
          <button
            key={pill.key}
            type="button"
            role="tab"
            aria-selected={filter === pill.key}
            disabled={pill.count === 0 && pill.key !== "ALL"}
            onClick={() => {
              setFilter(pill.key);
              onFilterChange?.(pill.key);
            }}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-40",
              filter === pill.key
                ? "bg-bg-state-primary text-text-white-default border-transparent"
                : "border-border-default text-text-muted hover:bg-bg-state-ghost-hover",
            )}
          >
            {pill.label} <span className="opacity-80">({pill.count})</span>
          </button>
        ))}
      </div>

      {FEE_GROUPS.filter(group => (filter === "ALL" || filter === group.key) && groups[group.key].length > 0).map(group => {
        const items = groups[group.key];
        const left = items.reduce((sum, fee) => sum + fee.balance, 0);
        const foldable = group.key === "PAID" && filter === "ALL" && hasUnsettled;
        const open = !foldable || paidOpen;
        const selectableIds = items.filter(fee => isFeeSelectable(fee, pendingById.get(fee.studentFeeItemId))).map(fee => fee.studentFeeItemId);
        const allSelected = selectableIds.length > 0 && selectableIds.every(id => selectedIds.has(id));

        return (
          <section key={group.key} className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => foldable && setPaidOpen(o => !o)}
                className={cn("flex min-w-0 items-center gap-2 text-left", foldable ? "cursor-pointer" : "cursor-default")}
                aria-expanded={open}
              >
                <span className={cn("size-2.5 shrink-0 rounded-full", group.dot)} />
                <span className="text-text-default text-sm font-semibold">{group.title}</span>
                <span className="text-text-muted text-xs">
                  {items.length} {items.length === 1 ? "fee" : "fees"}
                  {group.key !== "PAID" && group.key !== "OPTIONAL" && ` · ${naira(left)} left`}
                </span>
                {foldable && <span className="text-text-informative pdf-ignore text-xs font-medium underline">{open ? "Hide" : "Show"}</span>}
              </button>

              {selectable && selectableIds.length > 1 && open && (
                <button
                  type="button"
                  onClick={() => onSelectGroup(selectableIds, !allSelected)}
                  className="text-text-informative pdf-ignore shrink-0 text-xs font-medium underline"
                >
                  {allSelected ? "Clear all" : "Select all"}
                </button>
              )}
            </div>

            {open && showsHint(group.key) && <p className="text-text-muted -mt-1 text-xs">{group.hint}</p>}

            {open && (
              <div className="flex flex-col gap-2">
                {items.map(fee => (
                  <FeeRow
                    key={fee.studentFeeItemId}
                    fee={fee}
                    pendingFee={pendingById.get(fee.studentFeeItemId)}
                    selectable={selectable}
                    checked={selectedIds.has(fee.studentFeeItemId)}
                    onToggle={onToggle}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
