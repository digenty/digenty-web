"use client";

import { getRetryErrorProps, getApiErrorReason, getApiErrorMessage } from "@/lib/apiError";
import { DeleteBin, Edit } from "@digenty/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteFeeGroup, useGetFeeGroupById } from "@/hooks/queryHooks/useFee";
import { BackLink } from "@/components/BackLink";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect } from "react";
import { toast } from "sonner";
import type { FeeGroupDetailResponse } from "@/api/fee";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canDeleteFees, canManageFees } from "@/lib/permissions/fees";

export const FeeGroup = () => {
  const router = useRouter();
  const params = useParams();
  const id = Number(params?.id);

  const { data, isPending, isError, error, refetch } = useGetFeeGroupById(id);
  const group = data as FeeGroupDetailResponse | undefined;
  const { mutate: deleteFeeGroup, isPending: deleting } = useDeleteFeeGroup();
  const errorMessage = getApiErrorMessage(error, "Could not load this fee group.");

  useEffect(() => {
    if (isError) toast.error("Could not load this fee group", { description: getApiErrorReason(error) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isError]);

  useBreadcrumb([
    { label: "Fees", url: "/staff/fees" },
    { label: "Fee Groups", url: "/staff/fees?tab=Fee Groups" },
    { label: group?.name ?? "Fee Group", url: `/staff/fees/fee-group/${id}` },
  ]);

  const handleDelete = () => {
    deleteFeeGroup(id, {
      onSuccess: () => {
        toast.success("Fee group deleted");
        router.push("/staff/fees?tab=Fee Groups");
      },
      onError: (error: unknown) => toast.error("Failed to delete fee group", { description: getApiErrorReason(error) }),
    });
  };

  if (isPending) {
    return (
      <div className="mx-auto w-full px-4 py-3 md:px-30 lg:px-60">
        <div className="pb-3 md:hidden">
          <BackLink href="/staff/fees?tab=Fee Groups" />
        </div>
        <Skeleton className="bg-bg-input-soft mb-6 h-8 w-56" />
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="bg-bg-input-soft h-16 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !group) {
    return (
      <div>
        <div className="px-4 pt-3 md:hidden">
          <BackLink href="/staff/fees?tab=Fee Groups" />
        </div>
        <div className="flex items-center justify-center py-20">
          <ErrorComponent title="Could not load fee group" {...getRetryErrorProps(error, errorMessage, () => refetch())} />
        </div>
      </div>
    );
  }

  const items = group.items ?? [];

  return (
    <div className="mx-auto flex items-center justify-center">
      <div className="mx-auto w-full max-w-4xl px-4 py-6 md:px-8">
        <div className="pb-3 md:hidden">
          <BackLink href="/staff/fees?tab=Fee Groups" />
        </div>
        <div className="mb-4 flex flex-col justify-between gap-3 md:mb-9 md:flex-row">
          <div>
            <p className="text-text-muted text-xs">Fees / Fee Groups / {group.name}</p>
            <div className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">{group.name}</div>
            {group.description && <div className="text-text-muted mt-1 text-sm">{group.description}</div>}
            {group.branchName && <div className="text-text-subtle mt-1 text-sm">{group.branchName}</div>}
          </div>
          <div className="flex gap-2">
            <PermissionCheck permissionUtility={canManageFees}>
              <Button
                onClick={() => router.push(`/staff/fees/fee-group/${id}/edit`)}
                className="bg-bg-default! border-border-default hover:bg-bg-state-secondary-hover! text-text-default h-10! rounded-xl border px-4"
              >
                <Edit fill="var(--color-icon-default)" className="size-4" />
                Edit
              </Button>
            </PermissionCheck>
            {/* <PermissionCheck permissionUtility={canDeleteFees}>
              <Button
                onClick={handleDelete}
                disabled={deleting}
                className="bg-bg-state-secondary! border-border-darker hover:bg-bg-state-secondary-hover! h-8! w-8! border shadow-sm!"
              >
                <DeleteBin fill="var(--color-bg-state-destructive)" className="size-4" />
              </Button>
            </PermissionCheck> */}
          </div>
        </div>

        <div>
          <div className="flex flex-col gap-3">
            {items.length === 0 ? (
              <div className="text-text-muted text-sm">This fee group has no items.</div>
            ) : (
              items.map(itm => (
                <div
                  className="border-border-default bg-bg-default shadow-light flex items-center justify-between rounded-2xl border px-6 py-4"
                  key={itm.id}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <div className="text-text-default font-medium">{itm.itemName}</div>
                      <Badge className="bg-bg-state-secondary! border-border-default text-text-default size-5 rounded-md border">
                        {itm.quantity}
                      </Badge>
                    </div>
                    <Badge
                      className={`border-border-default rounded-md border text-xs font-medium ${
                        itm.optional ? "text-bg-basic-fuchsia-strong bg-bg-badge-fuchsia" : "text-bg-basic-blue-strong bg-bg-badge-blue"
                      }`}
                    >
                      {itm.optional ? "Optional" : "Required"}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-text-default text-base font-semibold">₦{itm.total.toLocaleString()}</div>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#FFD166] px-6 py-4 text-[#1c1b29]">
            <div className="font-semibold text-[#1c1b29]/70">Total</div>
            <div className="text-xl font-bold">₦{(group.totalAmount ?? 0).toLocaleString()}</div>
          </div>

          {group.allowPartPayment && (
            <div className="border-border-default bg-bg-default shadow-light mt-3 rounded-2xl border px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <span className="text-text-default text-sm font-medium">Part Payment Enabled</span>
                  <span className="text-text-muted text-xs">Parents can pay this fee in instalments</span>
                </div>
                {group.minimumPartPayment > 0 && (
                  <div className="text-right">
                    <span className="text-text-muted text-xs">Minimum initial payment</span>
                    <div className="text-text-default text-sm font-semibold">₦{group.minimumPartPayment.toLocaleString()}</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
