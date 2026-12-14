"use client";

import { getRetryErrorProps, getApiErrorReason, getApiErrorMessage } from "@/lib/apiError";
import { AddFill, DeleteBin } from "@digenty/icons";
import { getStatusBadge } from "@/components/Status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteFeeItem, useGetFeeItems } from "@/hooks/queryHooks/useFee";
import { useGetClasses } from "@/hooks/queryHooks/useClass";
import { useGetArmsByClass } from "@/hooks/queryHooks/useArm";
import { BackLink } from "@/components/BackLink";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useMemo } from "react";
import { toast } from "sonner";
import type { ClassType } from "@/api/types";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canDeleteFees, canManageFees } from "@/lib/permissions/fees";

export const ClassFeeDetail = () => {
  const router = useRouter();
  const params = useParams();
  const classId = Number(params?.id);

  const { data: classesResp } = useGetClasses();
  const className = (classesResp?.data?.content as ClassType[] | undefined)?.find(c => c.id === classId)?.name ?? "Class Fees";

  const { data: armsResp, isLoading: loadingArms } = useGetArmsByClass(classId);
  const arms: { armId: number; armName: string }[] = useMemo(() => {
    const raw: { id: number; name: string }[] = Array.isArray(armsResp)
      ? armsResp
      : (((armsResp as { data?: unknown[] })?.data ?? (armsResp as { content?: unknown[] })?.content ?? []) as { id: number; name: string }[]);
    return raw.map(a => ({ armId: a.id, armName: a.name }));
  }, [armsResp]);

  const { data: items = [], isPending, isError, error, refetch } = useGetFeeItems({ classId });
  const { mutate: deleteFeeItem, isPending: deleting } = useDeleteFeeItem();
  const errorMessage = getApiErrorMessage(error, "Could not load fees for this class.");

  useEffect(() => {
    if (isError) toast.error("Could not load fees for this class", { description: getApiErrorReason(error) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isError]);

  useBreadcrumb([
    { label: "Fees", url: "/staff/fees" },
    { label: "Class Fees", url: "/staff/fees" },
    { label: className, url: `/staff/fees/${classId}` },
  ]);

  const subtotal = items.reduce((acc, item) => acc + item.amount * item.quantity, 0);

  const handleDelete = (feeItemId: number) => {
    deleteFeeItem(feeItemId, {
      onSuccess: () => toast.success("Fee removed from class"),
      onError: (error: unknown) => toast.error("Failed to remove fee", { description: getApiErrorReason(error) }),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-350 justify-center px-4 md:px-8">
      <div className="w-full max-w-4xl py-6">
        <div className="pb-3 md:hidden">
          <BackLink href="/staff/fees" />
        </div>
        <div className="mb-4 flex flex-col justify-between gap-4 md:mb-9 md:flex-row">
          <div>
            <p className="text-text-muted text-xs">Fees / Class Fees / {className}</p>
            <div className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">{className}</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <PermissionCheck permissionUtility={canManageFees}>
              <Button
                onClick={() => router.push(`/staff/fees/add-fee-to-class?classId=${classId}&className=${encodeURIComponent(className)}`)}
                className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-secondary-hover! h-10! rounded-xl border px-4 font-medium"
              >
                <AddFill fill="var(--color-icon-default-muted)" />
                Add Fee To This Class
              </Button>
            </PermissionCheck>
            {/* {loadingArms ? (
              <Skeleton className="bg-bg-input-soft h-8 w-40 rounded-md" />
            ) : (
              arms.map(arm => (
                <Button
                  key={arm.armId}
                  onClick={() =>
                    router.push(
                      `/staff/fees/add-fee-to-class?armId=${arm.armId}&armName=${encodeURIComponent(arm.armName)}&className=${encodeURIComponent(className)}`,
                    )
                  }
                  className="bg-bg-state-secondary! border-border-darker text-text-default hover:bg-bg-state-secondary-hover! invisible h-8! border font-medium shadow-sm!"
                >
                  <AddFill fill="var(--color-icon-default-muted)" />
                  Add Fee To {arm.armName}
                </Button>
              ))
            )} */}
          </div>
        </div>

        {isPending ? (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="bg-bg-input-soft h-16 w-full rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex items-center justify-center py-20">
            <ErrorComponent title="Could not load fees" {...getRetryErrorProps(error, errorMessage, () => refetch())} />
          </div>
        ) : items.length === 0 ? (
          <div className="text-text-muted flex items-center justify-center py-20 text-sm">No fees attached to this class yet.</div>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map(itm => (
              <div
                className="border-border-default bg-bg-default shadow-light flex items-center justify-between rounded-2xl border px-6 py-4"
                key={itm.feeItemId}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <div className="text-text-default text-base font-medium">{itm.feeName}</div>
                    <Badge className="bg-bg-state-secondary! border-border-default text-text-default rounded-md border">{itm.quantity}</Badge>
                  </div>
                  <div className="font-medium">{getStatusBadge(itm.required ? "Required" : "Optional")}</div>
                </div>
                <div className="flex items-center gap-7">
                  <div className="text-text-default text-base font-semibold">₦{itm.amount.toLocaleString()}</div>
                  {/* <PermissionCheck permissionUtility={canDeleteFees}>
                    <DeleteBin
                      onClick={() => !deleting && handleDelete(itm.feeItemId)}
                      fill="var(--color-icon-default-subtle)"
                      className="cursor-pointer"
                    />
                  </PermissionCheck> */}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between rounded-2xl bg-[#FFD166] px-6 py-4 text-[#1c1b29]">
              <div className="text-base font-semibold text-[#1c1b29]/70">Total</div>
              <div className="text-xl font-bold"> ₦{subtotal.toLocaleString()}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
