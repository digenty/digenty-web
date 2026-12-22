"use client";

import { BillingHistoryDto, SubscriptionStatus } from "@/api/subscription";
import { DataTable } from "@/components/DataTable";
import { AddFill, AlertFill, ListCheck, VipDiamond } from "@digenty/icons";
import { Modal } from "@/components/Modal";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageSettings } from "@/lib/permissions/settings";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { useCancelSubscription, useGetBillingHistory, useGetCurrentSubscription, useRenewSubscription } from "@/hooks/queryHooks/useSubscription";
import { useIsMobile } from "@/hooks/useIsMobile";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BillingHistoryRow, billingStatusLabel, subscriptionStatusLabel } from "./type";
import { MobileDrawer } from "@/components/MobileDrawer";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { Spinner } from "@/components/ui/spinner";
import { getApiErrorReason } from "@/lib/apiError";

const PAGE_SIZE = 10;

const STATUS_PILL: Record<SubscriptionStatus, string> = {
  ACTIVE: "bg-white text-[#1B7A4B]",
  PENDING: "bg-white text-[#9A6700]",
  EXPIRED: "bg-white text-[#B42318]",
  CANCELLED: "bg-white text-[#B42318]",
};

const PAY_PILL: Record<string, string> = {
  Paid: "bg-[#E3F6EA] text-[#1B7A4B]",
  Failed: "bg-[#FFE3E1] text-[#B42318]",
  Pending: "bg-[#FFF1CC] text-[#9A6700]",
};

const PayPill = ({ status }: { status: string }) => (
  <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium", PAY_PILL[status] ?? "text-text-muted bg-[#F3F4F8]")}>
    {status}
  </span>
);

const toRow = (dto: BillingHistoryDto): BillingHistoryRow => ({
  period: `${format(dto.periodStart, "MMM dd, yyyy")} – ${format(dto.periodEnd, "MMM dd, yyyy")}`,
  plan: dto.planName,
  status: billingStatusLabel[dto.status] ?? dto.status,
  amount: dto.amount,
});

const BillingHistoryMobileCard = ({ row }: { row: BillingHistoryRow }) => (
  <div className="border-border-default bg-bg-default overflow-hidden rounded-2xl border">
    <div className="flex items-center justify-between gap-3 bg-[#F6F8FC] px-4 py-3 dark:bg-white/5">
      <span className="text-text-default text-sm font-medium">{row.period}</span>
      <button type="button" className="text-text-muted cursor-pointer" aria-label="Actions">
        <MoreHorizontal className="h-4 w-4" />
      </button>
    </div>
    <div className="border-border-default flex items-center justify-between border-t px-4 py-3">
      <span className="text-text-muted text-sm">Plan</span>
      <span className="text-text-default text-sm">{row.plan}</span>
    </div>
    <div className="border-border-default flex items-center justify-between border-t px-4 py-3">
      <span className="text-text-muted text-sm">Status</span>
      <PayPill status={row.status} />
    </div>
    <div className="border-border-default flex items-center justify-between border-t px-4 py-3">
      <span className="text-text-muted text-sm">Amount</span>
      <span className="text-text-default text-sm">₦{row.amount.toLocaleString()}</span>
    </div>
  </div>
);

interface CancelSubscriptionModalProps {
  open: boolean;
  setOpen: (v: boolean) => void;
  subscriptionId: number;
}

const CancelSubscriptionModal = ({ open, setOpen, subscriptionId }: CancelSubscriptionModalProps) => {
  const isMobile = useIsMobile();
  const { mutate: cancel, isPending } = useCancelSubscription();

  const handleConfirm = () => {
    cancel(subscriptionId, {
      onSuccess: () => {
        toast({
          title: "Subscription cancelled",
          description: "You have successfully cancelled your subscription",
          type: "success",
        });
        setOpen(false);
      },
      onError: (error: unknown) => {
        toast({
          title: "Failed to cancel subscription",
          description: getApiErrorReason(error),
          type: "error",
        });
      },
    });
  };

  return (
    <>
      {!isMobile ? (
        <Modal
          open={open}
          setOpen={setOpen}
          title="Cancel Subscription"
          ActionButton={
            <Button
              onClick={handleConfirm}
              disabled={isPending}
              className="bg-bg-state-destructive hover:bg-bg-state-destructive-hover! text-text-white-default h-10 rounded-xl px-4 text-sm font-medium"
            >
              {isPending ? "Cancelling…" : "Yes, cancel"}
            </Button>
          }
        >
          <div className="flex flex-col gap-4 p-4">
            <div className="flex gap-3 rounded-xl bg-[#FFE3E1] p-3">
              <AlertFill fill="var(--color-icon-destructive)" className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-text-subtle text-xs leading-relaxed">
                Cancelling your subscription will end your access to all paid features at the end of the current billing period. This action cannot be
                undone.
              </p>
            </div>
            <p className="text-text-default text-sm">Are you sure you want to cancel your subscription?</p>
          </div>
        </Modal>
      ) : (
        <MobileDrawer open={open} setIsOpen={setOpen} title="Cancel Subscription">
          <div className="flex flex-col gap-4 p-4">
            <div className="flex gap-3 rounded-xl bg-[#FFE3E1] p-3">
              <AlertFill fill="var(--color-icon-destructive)" className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-text-subtle text-xs leading-relaxed">
                Cancelling your subscription will end your access to all paid features at the end of the current billing period. This action cannot be
                undone.
              </p>
            </div>
            <p className="text-text-default text-sm">Are you sure you want to cancel your subscription?</p>
          </div>

          <DrawerFooter className="border-border-default border-t">
            <div className="flex justify-between">
              <DrawerClose asChild>
                <Button className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 rounded-xl border px-4 text-sm font-medium">
                  Keep Subscription
                </Button>
              </DrawerClose>

              <Button
                onClick={handleConfirm}
                disabled={isPending}
                className="bg-bg-state-destructive hover:bg-bg-state-destructive-hover! text-text-white-default h-10! rounded-xl px-4 text-sm font-medium"
              >
                {isPending && <Spinner className="text-text-white-default" />}
                {isPending ? "Cancelling…" : "Yes, cancel"}
              </Button>
            </div>
          </DrawerFooter>
        </MobileDrawer>
      )}
    </>
  );
};

const billingColumns: ColumnDef<BillingHistoryRow>[] = [
  {
    accessorKey: "period",
    header: () => <div className="text-text-muted text-sm font-medium">Period</div>,
    cell: ({ row }) => <div className="text-text-default text-sm font-medium">{row.original.period}</div>,
  },
  {
    accessorKey: "plan",
    header: () => <div className="text-text-muted text-sm font-medium">Plan</div>,
    cell: ({ row }) => <div className="text-text-default text-sm capitalize">{row.original.plan && row.original.plan.toLowerCase()}</div>,
  },
  {
    accessorKey: "status",
    header: () => <div className="text-text-muted text-sm font-medium">Status</div>,
    cell: ({ row }) => <PayPill status={row.original.status} />,
  },
  {
    accessorKey: "amount",
    header: () => <div className="text-text-muted text-sm font-medium">Amount</div>,
    cell: ({ row }) => <div className="text-text-default text-sm">₦{row.original.amount.toLocaleString()}</div>,
  },
  // {
  //   accessorKey: "actions",
  //   header: () => <div />,
  //   cell: () => (
  //     <div className="flex items-center gap-6">
  //       <button className="cursor-pointer" aria-label="View">
  //         <Eye fill="var(--color-icon-default-muted)" />
  //       </button>
  //       <button className="cursor-pointer" aria-label="Download">
  //         <Download2 fill="var(--color-icon-default-muted)" />
  //       </button>
  //     </div>
  //   ),
  // },
];

export const SubscriptionDashboard = () => {
  const [page, setPage] = useState(1);
  const [cancelOpen, setCancelOpen] = useState(false);

  const { data: subscription, isLoading: isLoadingSubscription } = useGetCurrentSubscription();
  const { data: billing, isLoading: isLoadingBilling } = useGetBillingHistory({ page: page - 1, size: PAGE_SIZE });
  const { mutate: renew, isPending: isRenewing } = useRenewSubscription();

  const studentCapacityUsed = subscription?.data?.activeStudentCount ?? 0;
  const studentCapacityTotal = subscription?.data?.studentCapacity ?? 0;
  const percentUsed = studentCapacityTotal > 0 ? Math.min(100, (studentCapacityUsed / studentCapacityTotal) * 100) : 0;

  const billingRows = useMemo(() => billing?.data?.content?.map(toRow) ?? [], [billing]);

  const isActive = subscription?.data?.status === "ACTIVE";
  const isInactive = subscription?.data?.status === "EXPIRED" || subscription?.data?.status === "CANCELLED";

  const handleRenew = () => {
    if (!subscription) return;
    renew(subscription.data?.subscriptionId, {
      onSuccess: ({ authorizationUrl }) => {
        window.location.href = authorizationUrl;
      },
      onError: (error: unknown) => {
        toast({
          title: "Failed to initiate renewal",
          description: getApiErrorReason(error),
          type: "error",
        });
      },
    });
  };

  const planName = subscription?.data?.planName ? subscription.data.planName.toLowerCase() : "";
  const isFull = studentCapacityTotal > 0 && studentCapacityUsed >= studentCapacityTotal;
  const status = subscription?.data?.status as SubscriptionStatus | undefined;
  const endDate = subscription?.data?.endDate ? format(new Date(subscription.data.endDate), "d MMM yyyy") : null;

  return (
    <div className="flex flex-col gap-4">
      {subscription && cancelOpen && (
        <CancelSubscriptionModal open={cancelOpen} setOpen={setCancelOpen} subscriptionId={subscription?.data?.subscriptionId} />
      )}

      <section className="relative flex flex-col gap-5 overflow-hidden rounded-2xl bg-[#14131F] p-4 text-white md:p-6">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-[#FFB8E8]/20 blur-3xl" />
        {isLoadingSubscription || !subscription ? (
          <div className="flex flex-col gap-3">
            <div className="h-4 w-24 animate-pulse rounded bg-white/20" />
            <div className="h-8 w-40 animate-pulse rounded bg-white/20" />
            <div className="h-24 w-full animate-pulse rounded-2xl bg-white/10" />
          </div>
        ) : (
          <>
            <div className="relative flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-medium tracking-wide text-white/60 uppercase">Your plan</div>
                <div className="mt-1 text-4xl font-semibold tracking-tight capitalize">{planName}</div>
                {endDate && (
                  <div className="text-sm text-white/70">
                    {isInactive ? "ended" : "renews"} {endDate}
                  </div>
                )}
              </div>
              <span className={cn("shrink-0 rounded-full px-3 py-1 text-xs font-medium", status ? STATUS_PILL[status] : STATUS_PILL.PENDING)}>
                {status ? (subscriptionStatusLabel[status] ?? status) : ""}
              </span>
            </div>

            <div className="bg-bg-default text-text-default relative flex flex-col gap-3 rounded-2xl p-4 md:p-5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-base font-semibold">Student places</span>
                <span className="text-text-muted text-sm">
                  <span className="text-text-default text-2xl font-semibold">{studentCapacityUsed}</span> of {studentCapacityTotal} used
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#EEF0F5] dark:bg-white/10">
                <div
                  className={cn("h-full rounded-full transition-all", isFull ? "bg-[#EF4444]" : percentUsed > 85 ? "bg-[#F59E0B]" : "bg-[#22C55E]")}
                  style={{ width: `${percentUsed}%` }}
                />
              </div>
              {isFull && <p className="text-sm text-[#B42318]">Full — new students can&apos;t be admitted until you add places.</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isActive && (
                <>
                  <PermissionCheck permissionUtility={canManageSettings}>
                    <Button
                      asChild
                      variant="ghost"
                      className="h-9 gap-2 rounded-lg bg-[#FFB8E8]! px-4! text-sm font-medium whitespace-nowrap text-[#1c1b29]! hover:bg-[#ffa6e2]!"
                    >
                      <Link href="/staff/settings/subscription/add-students">
                        <AddFill fill="#1c1b29" className="size-3.5" />
                        Add student places
                      </Link>
                    </Button>
                  </PermissionCheck>
                  <PermissionCheck permissionUtility={canManageSettings}>
                    <Button
                      asChild
                      variant="ghost"
                      className="h-9 gap-2 rounded-lg border-0 bg-white! px-4! text-sm font-medium whitespace-nowrap text-[#1c1b29]! hover:bg-white/90!"
                    >
                      <Link href="/staff/settings/subscription/upgrade">
                        <VipDiamond fill="#1c1b29" className="size-4" />
                        Change plan
                      </Link>
                    </Button>
                  </PermissionCheck>
                </>
              )}
              {isInactive && (
                <PermissionCheck permissionUtility={canManageSettings}>
                  <Button
                    variant="ghost"
                    onClick={handleRenew}
                    disabled={isRenewing}
                    className="h-9 gap-2 rounded-lg bg-[#FFB8E8]! px-4! text-sm font-medium whitespace-nowrap text-[#1c1b29]! hover:bg-[#ffa6e2]!"
                  >
                    <VipDiamond fill="#1c1b29" className="size-4" />
                    {isRenewing ? "Redirecting…" : "Renew plan"}
                  </Button>
                </PermissionCheck>
              )}
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <Button
                asChild
                variant="ghost"
                className="h-9 gap-2 rounded-lg border border-white/25 bg-transparent! px-4! text-sm font-medium whitespace-nowrap text-white! hover:bg-white/10!"
              >
                <Link href="/staff/settings/subscription/plans">
                  <ListCheck fill="#ffffff" className="size-4" />
                  See all plans
                </Link>
              </Button>
              {isActive && (
                <PermissionCheck permissionUtility={canManageSettings}>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setCancelOpen(true)}
                    className="h-9 gap-2 rounded-lg border border-[#F87171]/40 bg-[#F87171]/10! px-4! text-sm font-medium whitespace-nowrap text-[#FCA5A5]! hover:bg-[#F87171]/20!"
                  >
                    Cancel plan
                  </Button>
                </PermissionCheck>
              )}
            </div>
          </>
        )}
      </section>

      <section className="border-border-default bg-bg-default shadow-light flex flex-col gap-4 rounded-2xl border p-4 md:p-6">
        <h2 className="text-lg font-semibold md:text-xl">Payments</h2>
        <div className="hidden md:block">
          <DataTable
            columns={billingColumns}
            data={billingRows}
            totalCount={billing?.data?.totalElements ?? 0}
            page={page}
            setCurrentPage={setPage}
            pageSize={PAGE_SIZE}
            loadingContent={isLoadingBilling}
            fullBorder={false}
          />
        </div>
        <div className="flex flex-col gap-3 md:hidden">
          {billingRows.length === 0 && !isLoadingBilling ? (
            <p className="text-text-muted text-sm">No billing history yet.</p>
          ) : (
            billingRows.map((row, idx) => <BillingHistoryMobileCard key={`${row.period}-${idx}`} row={row} />)
          )}
        </div>
      </section>
    </div>
  );
};
