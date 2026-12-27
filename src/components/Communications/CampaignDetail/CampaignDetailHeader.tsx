"use client";

import { getCampaignStatusBadge } from "../StatusBadge";
import { ArrowGoBack, CloseCircle, DeleteBin, Edit, FileCopy } from "@digenty/icons";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CampaignDetailDto } from "@/api/campaign";
import { toast } from "@/components/Toast";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import {
  useCancelCampaignSchedule,
  useDeleteCampaign,
  useDuplicateCampaign,
  useGetCampaign,
  usePayForCampaign,
  useResendCampaign,
} from "@/hooks/queryHooks/useCampaign";
import { useGetUserProfile } from "@/hooks/queryHooks/useProfile";

import { BackLink } from "@/components/BackLink";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canDeleteCommunication, canManageCommunication } from "@/lib/permissions/communication";
import { Button } from "../../ui/button";
import { DeleteCampaignModal } from "../DeleteCampaignModal";
import { canResend, extractPaymentUrl } from "../types";
import { getApiErrorMessage } from "@/lib/apiError";

type CampaignDetailHeaderProps = {
  campaign: CampaignDetailDto;
};

export const CampaignDetailHeader = ({ campaign }: CampaignDetailHeaderProps) => {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: profile, isLoading: isUserLoading } = useGetUserProfile();
  const userEmail: string | undefined = profile?.data?.email;
  const { refetch: refetchCampaign } = useGetCampaign(campaign.id);
  const deleteMutation = useDeleteCampaign();
  const duplicateMutation = useDuplicateCampaign();
  const resendMutation = useResendCampaign();
  const payMutation = usePayForCampaign();
  const cancelScheduleMutation = useCancelCampaignSchedule();

  useBreadcrumb([
    { label: "Communications", url: "/staff/communications" },
    { label: "Campaign Details", url: "" },
  ]);

  const handleDelete = () => {
    deleteMutation.mutate(campaign.id, {
      onSuccess: () => {
        toast({ title: "Campaign deleted", description: campaign.title, type: "success" });
        setDeleteOpen(false);
        router.push("/staff/communications");
      },
      onError: (error: unknown) =>
        toast({ title: "Failed to delete campaign", description: getApiErrorMessage(error, "Please try again."), type: "error" }),
    });
  };

  const handlePay = () => {
    if (!userEmail) {
      toast({ title: "Unable to process payment", description: "User email not available. Please try again.", type: "error" });
      return;
    }
    payMutation.mutate(
      { id: campaign.id, payload: { email: userEmail, callbackUrl: `${window.location.origin}/staff/communications/${campaign.id}` } },
      {
        onSuccess: response => {
          const url = extractPaymentUrl(response);
          if (url) {
            window.location.href = url;
            return;
          }
          toast({ title: "Payment initiated", description: campaign.title, type: "success" });
          refetchCampaign();
        },
        onError: (error: unknown) => toast({ title: "Payment failed", description: getApiErrorMessage(error, "Please try again."), type: "error" }),
      },
    );
  };

  const handleResend = () => {
    resendMutation.mutate(
      { id: campaign.id, payload: { email: userEmail, callbackUrl: `${window.location.origin}/staff/communications/${campaign.id}` } },
      {
        onSuccess: response => {
          const url = extractPaymentUrl(response);
          if (url) {
            window.location.href = url;
            return;
          }
          toast({ title: "Campaign resent", description: campaign.title, type: "success" });
        },
        onError: (error: unknown) =>
          toast({ title: "Failed to resend campaign", description: getApiErrorMessage(error, "Please try again."), type: "error" }),
      },
    );
  };

  const handleDuplicate = () => {
    duplicateMutation.mutate(campaign.id, {
      onSuccess: created => {
        toast({ title: "Campaign duplicated", description: campaign.title, type: "success" });
        if (created?.id) router.push(`/staff/communications/${created.id}/edit`);
      },
      onError: (error: unknown) =>
        toast({ title: "Failed to duplicate campaign", description: getApiErrorMessage(error, "Please try again."), type: "error" }),
    });
  };

  const handleCancelSchedule = () => {
    cancelScheduleMutation.mutate(campaign.id, {
      onSuccess: () => toast({ title: "Schedule cancelled", description: campaign.title, type: "success" }),
      onError: (error: unknown) =>
        toast({ title: "Failed to cancel schedule", description: getApiErrorMessage(error, "Please try again."), type: "error" }),
    });
  };

  return (
    <>
      <div className="mb-2 md:hidden">
        <BackLink href="/staff/communications" />
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0 space-y-1">
          <button
            type="button"
            onClick={() => router.push("/staff/communications")}
            className="text-text-muted hover:text-text-default hidden w-fit cursor-pointer text-sm md:block"
          >
            ← Communications
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">{campaign.title}</h1>
            {getCampaignStatusBadge(campaign.status)}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PermissionCheck permissionUtility={canDeleteCommunication}>
            <Button
              aria-label="Delete campaign"
              onClick={() => setDeleteOpen(true)}
              className="bg-bg-default border-border-default text-text-default flex size-10 items-center justify-center rounded-xl border p-0"
            >
              <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
            </Button>
          </PermissionCheck>

          {(campaign.status === "PENDING_PAYMENT" || campaign.status === "DRAFT") && !campaign.paid && campaign.totalCost > 0 && (
            <Button
              onClick={handlePay}
              disabled={payMutation.isPending || isUserLoading || !userEmail}
              className="flex h-10 items-center gap-1 rounded-xl bg-[#FFB8E8] px-4 text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]!"
            >
              {payMutation.isPending ? "Processing…" : `Pay ₦${campaign.totalCost.toLocaleString()}`}
            </Button>
          )}

          {campaign.status === "SCHEDULED" && (
            <Button
              onClick={handleCancelSchedule}
              disabled={cancelScheduleMutation.isPending}
              className="bg-bg-default text-text-default border-border-default flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium"
            >
              <CloseCircle fill="var(--color-icon-default-muted)" className="size-4" />
              Cancel Schedule
            </Button>
          )}

          {canResend(campaign.status) && (
            <Button
              onClick={handleResend}
              disabled={resendMutation.isPending}
              className="bg-bg-default text-text-default border-border-default flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium"
            >
              <ArrowGoBack fill="var(--color-icon-default-muted)" className="size-4" />
              Resend
            </Button>
          )}
          <PermissionCheck permissionUtility={canManageCommunication}>
            <Button
              onClick={handleDuplicate}
              disabled={duplicateMutation.isPending}
              className="bg-bg-default text-text-default border-border-default flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium"
            >
              <FileCopy fill="var(--color-icon-default-muted)" className="size-4" />
              Duplicate
            </Button>
          </PermissionCheck>
          <PermissionCheck permissionUtility={canManageCommunication}>
            <Button
              onClick={() => router.push(`/staff/communications/${campaign.id}/edit`)}
              className="bg-bg-default text-text-default border-border-default flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium"
            >
              <Edit fill="var(--color-icon-default-muted)" className="size-4" />
              Edit
            </Button>
          </PermissionCheck>
        </div>
      </div>

      <DeleteCampaignModal open={deleteOpen} setOpen={setDeleteOpen} onDelete={handleDelete} loading={deleteMutation.isPending} />
    </>
  );
};
