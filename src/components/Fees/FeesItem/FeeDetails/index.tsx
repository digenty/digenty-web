"use client";

import { getRetryErrorProps, getApiErrorReason, getApiErrorMessage } from "@/lib/apiError";
import { DeleteBin, Edit, SendPlaneFill } from "@digenty/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetFeeItemById, useDeleteFeeItem, usePublishFee } from "@/hooks/queryHooks/useFee";
import { BackLink } from "@/components/BackLink";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy, Building2, Check, Info } from "lucide-react";
import Link from "next/link";
import { PastelCard, PastelCards } from "@/components/PastelCard";
import type { FeeItemDetailResponse } from "@/api/fee";
import { useDuplicateFeeItem } from "@/hooks/queryHooks/useFee";
import { EmptyFeeState } from "../../EmptyFeeState";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canDeleteFees, canManageFees } from "@/lib/permissions/fees";

export const FeeItemDetail = () => {
  const router = useRouter();
  const params = useParams();
  const id = Number(params?.id);

  const { data, isPending, isError, error, refetch } = useGetFeeItemById(id);
  const item = data as FeeItemDetailResponse | undefined;
  const { mutate: deleteFeeItem, isPending: deleting } = useDeleteFeeItem();
  const { mutate: duplicateFeeItem, isPending: duplicating } = useDuplicateFeeItem();
  const errorMessage = getApiErrorMessage(error, "Failed to load fee item details. Please try again.");

  useEffect(() => {
    if (isError) toast.error("Failed to load fee item details", { description: getApiErrorReason(error) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isError]);

  const { mutate: publishFee, isPending: publishing } = usePublishFee();
  const [justPublished, setJustPublished] = useState(false);
  const isPublished = item?.published === true || justPublished;

  const handlePublish = () => {
    if (!item?.feeItemId) return;
    publishFee(item.feeItemId, {
      onSuccess: data => {
        const billedCount = data.studentsBilled != null ? ` — ${data.studentsBilled} student(s) billed` : "";
        toast.success(`${data.message}${billedCount}`);
        if (data.warning) {
          toast.warning(data.warning, {
            description: data.armsSkipped?.length ? `Skipped: ${data.armsSkipped.join(", ")}` : undefined,
          });
        }
        setJustPublished(true);
      },
      onError: (error: unknown) => toast.error("Failed to publish fee", { description: getApiErrorReason(error) }),
    });
  };

  useBreadcrumb([
    { label: "Fees", url: "/staff/fees" },
    { label: "Fee Items", url: "/staff/fees?tab=Fee Items" },
    { label: item?.feeName ?? "Fee Item", url: `/staff/fees/fee-item/${id}` },
  ]);

  const handleDelete = () => {
    deleteFeeItem(id, {
      onSuccess: () => {
        toast.success("Fee item deleted");
        router.push("/staff/fees?tab=Fee Items");
      },
      onError: (error: unknown) => toast.error("Failed to delete fee item", { description: getApiErrorReason(error) }),
    });
  };

  const amountDisplay = () => {
    if (!item) return "—";
    if (item.minAmount != null && item.maxAmount != null && item.minAmount !== item.maxAmount) {
      return `₦${item.minAmount.toLocaleString()} - ₦${item.maxAmount.toLocaleString()}`;
    }
    return `₦${(item.amount ?? item.minAmount ?? 0).toLocaleString()}`;
  };

  const totalClasses = item?.appliedClasses?.reduce((acc, g) => acc + g.classes.length, 0) ?? 0;

  if (isPending) {
    return (
      <div className="mx-auto flex w-full max-w-225 flex-col gap-6 px-4 py-3 md:px-8">
        <div className="md:hidden">
          <BackLink href="/staff/fees?tab=Fee Items" />
        </div>
        <Skeleton className="bg-bg-input-soft h-8 w-48" />
        <Skeleton className="bg-bg-input-soft h-36 w-full rounded-2xl" />
        <Skeleton className="bg-bg-input-soft h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col px-4 py-3 pb-8 md:px-8">
        <div className="md:hidden">
          <BackLink href="/staff/fees?tab=Fee Items" />
        </div>
        <div className="flex items-center justify-center">
          <ErrorComponent title="Could not load fee item" {...getRetryErrorProps(error, errorMessage, () => refetch())} />
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex flex-col px-4 py-3 pb-8 md:px-8">
        <div className="md:hidden">
          <BackLink href="/staff/fees?tab=Fee Items" />
        </div>
        <div className="flex items-center justify-center">
          <EmptyFeeState buttonText="Go back" url="/staff/fees" title="No fee details" description="Fee item not found" />;
        </div>
      </div>
    );
  }

  const outlineBtn =
    "border-border-default bg-bg-default text-text-default hover:bg-bg-state-secondary-hover! h-10! gap-1.5 rounded-xl border px-4 font-medium";

  return (
    <div className="mx-auto flex w-full max-w-350 flex-col gap-5 px-4 py-6 md:px-8">
      <div className="md:hidden">
        <BackLink href="/staff/fees?tab=Fee Items" />
      </div>

      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 space-y-1">
          <p className="text-text-muted text-xs">
            <Link href="/staff/fees" className="hover:text-text-default">
              Fees
            </Link>{" "}
            /{" "}
            <Link href="/staff/fees?tab=Fee Items" className="hover:text-text-default">
              Fee Items
            </Link>{" "}
            / {item.feeName}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">{item.feeName}</h1>
            <Badge
              className={`rounded-full border-transparent px-2.5 text-xs font-medium ${
                item.active ? "bg-bg-badge-green text-bg-basic-green-strong" : "bg-bg-badge-default text-text-subtle"
              }`}
            >
              {item.active ? "Active" : "Inactive"}
            </Badge>
            <Badge
              className={`rounded-full border-transparent px-2.5 text-xs font-medium ${
                item.required ? "bg-bg-badge-blue text-bg-basic-blue-strong" : "bg-bg-badge-fuchsia text-bg-basic-fuchsia-strong"
              }`}
            >
              {item.required ? "Required" : "Optional"}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            disabled={duplicating}
            className={outlineBtn}
            onClick={() =>
              duplicateFeeItem(id, {
                onSuccess: result => {
                  toast.success("Fee item duplicated");
                  router.push(`/staff/fees/fee-item/${result.feeItemId}`);
                },
                onError: (error: unknown) => toast.error("Failed to duplicate fee item", { description: getApiErrorReason(error) }),
              })
            }
          >
            <Copy className="size-4" /> {duplicating ? "Duplicating..." : "Duplicate"}
          </Button>
          <PermissionCheck permissionUtility={canManageFees}>
            <Button className={outlineBtn} onClick={() => router.push(`/staff/fees/fee-item/${id}/edit`)}>
              <Edit fill="var(--color-icon-default)" className="size-4" /> Edit fee
            </Button>
          </PermissionCheck>
          <Button
            onClick={handlePublish}
            disabled={publishing || isPublished}
            className={
              isPublished
                ? "bg-bg-basic-green-accent text-text-white-default h-10! gap-1.5 rounded-xl px-4 font-medium disabled:opacity-100"
                : "h-10! gap-1.5 rounded-xl bg-[#FFB8E8] px-4 font-medium text-[#1c1b29] hover:bg-[#ffa6e2]! disabled:opacity-40"
            }
          >
            {isPublished ? <Check className="size-4" /> : <SendPlaneFill fill="#1c1b29" className="size-4" />}
            {isPublished ? "Published" : publishing ? "Publishing..." : "Publish fee"}
          </Button>
          {/* <PermissionCheck permissionUtility={canDeleteFees}>
            <Button
              onClick={handleDelete}
              disabled={deleting}
              className="bg-bg-state-destructive! hover:bg-bg-state-destructive-hover! text-text-white-default h-8! rounded-md"
            >
              <DeleteBin fill="var(--color-icon-white-default)" />
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </PermissionCheck> */}
        </div>
      </div>

      {!isPublished && (
        <div className="flex items-center gap-3 rounded-2xl bg-[#FFF3C4] px-4 py-3 text-sm text-[#4a3b00]">
          <Info className="size-4 shrink-0" />
          <p>
            Not yet published. Publishing adds this fee to invoices for the {totalClasses} class{totalClasses === 1 ? "" : "es"} it applies to
            {item.branches?.length === 1 ? ` at ${item.branches[0].branchName}` : ""}.
          </p>
        </div>
      )}

      {/* Summary */}
      <PastelCards>
        <PastelCard
          tone="blue"
          title="Amount"
          value={amountDisplay()}
          footer={item.minAmount !== item.maxAmount ? "Varies by class" : "Same for all classes"}
        />
        <PastelCard tone="lilac" title="Quantity" value={item.quantity} footer="Per student" />
        <PastelCard
          tone="pink"
          title="Term & Session"
          value={item.termLabel}
          footer={item.academicYear ? `${item.academicYear} session` : undefined}
        />
        <PastelCard
          tone="yellow"
          title="Applies to"
          value={`${totalClasses} class${totalClasses === 1 ? "" : "es"}`}
          footer={`${item.branches?.length ?? 0} branch${(item.branches?.length ?? 0) === 1 ? "" : "es"}`}
        />
      </PastelCards>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        {/* Applied Classes */}
        <div className="border-border-default bg-bg-default shadow-light flex flex-col gap-5 rounded-2xl border p-5 md:p-6">
          <h2 className="text-text-default text-lg font-semibold">
            Applied Classes <span className="text-text-muted font-normal">{totalClasses}</span>
          </h2>
          {(item.appliedClasses?.length ?? 0) === 0 && <p className="text-text-muted text-sm">This fee has not been applied to any class yet.</p>}
          {item.appliedClasses?.map(group => (
            <div key={group.branchId} className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="text-icon-default-subtle size-4" />
                <span className="text-text-default font-semibold">{group.branchName}</span>
                <span className="text-text-muted">· {group.classes.length} classes</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {group.classes.map((c, i) => (
                  <div
                    key={`${c.classId}-${c.armId ?? i}`}
                    className="border-border-default flex items-center justify-between gap-2 rounded-xl border px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-text-default truncate text-sm font-semibold">
                        {c.className}
                        {c.armName ? ` ${c.armName}` : ""}
                      </p>
                      <p className="text-text-muted text-xs">{c.type === "DEPARTMENT" ? "Department" : "Class"}</p>
                    </div>
                    <span className="text-text-default shrink-0 text-sm font-semibold">₦{c.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-5">
          {/* Details */}
          <div className="border-border-default bg-bg-default shadow-light flex flex-col gap-4 rounded-2xl border p-5 md:p-6">
            <h2 className="text-text-default text-lg font-semibold">Details</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-text-muted text-xs">Fee type</span>
                <span className="text-text-default text-sm font-medium">{item.required ? "Required" : "Optional"}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-text-muted text-xs">Status</span>
                <span className="text-text-default text-sm font-medium">{item.active ? "Active" : "Inactive"}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-text-muted text-xs">Part payment</span>
                <span className="text-text-default text-sm font-medium">{item.allowPartPayment ? "Allowed" : "Not allowed"}</span>
              </div>
              {item.allowPartPayment && item.minimumPartPayment > 0 && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-text-muted text-xs">Minimum initial payment</span>
                  <span className="text-text-default text-sm font-medium">₦{item.minimumPartPayment.toLocaleString()}</span>
                </div>
              )}
              <div className="flex flex-col gap-0.5">
                <span className="text-text-muted text-xs">Reminders</span>
                <span className="text-text-default text-sm font-medium">{item.sendReminders === false ? "Off" : "On"}</span>
              </div>
              {item.publishedAt && (
                <div className="flex flex-col gap-0.5">
                  <span className="text-text-muted text-xs">Published</span>
                  <span className="text-text-default text-sm font-medium">{new Date(item.publishedAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Applied Branches */}
          {(item.branches?.length ?? 0) > 0 && (
            <div className="border-border-default bg-bg-default shadow-light flex flex-col gap-4 rounded-2xl border p-5 md:p-6">
              <h2 className="text-text-default text-lg font-semibold">
                Applied Branches <span className="text-text-muted font-normal">{item.branches.length}</span>
              </h2>
              {item.branches.map(b => {
                const count = item.appliedClasses?.find(g => g.branchId === b.branchId)?.classes.length ?? 0;
                return (
                  <div key={b.branchId} className="border-border-default flex items-center gap-3 rounded-xl border p-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-[#DCE8FF]">
                      <Building2 className="size-4 text-[#1c1b29]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-text-default truncate text-sm font-semibold">{b.branchName}</p>
                      <p className="text-text-muted text-xs">
                        {count} of {totalClasses} classes
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
