"use client";
import { formatPersonName } from "@/lib/utils";

import { DeleteBin, Edit, WarningIcon } from "@digenty/icons";
import { useState } from "react";
import { BackLink } from "@/components/BackLink";
import { Avatar } from "../../../Avatar";
import { Button } from "../../../ui/button";
import { DialogDescription } from "../../../ui/dialog";

import { Parent } from "@/api/types";
import { useDeleteParents, useGetParent } from "@/hooks/queryHooks/useParent";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useQueryClient } from "@tanstack/react-query";
import { studentKeys } from "@/queries/student";
import { useParentStore } from "@/store/useParentStore";
import { usePathname, useRouter } from "next/navigation";

import { Modal } from "../../../Modal";
import { toast } from "../../../Toast";
import { Checkbox } from "../../../ui/checkbox";
import { Skeleton } from "../../../ui/skeleton";
import { Spinner } from "../../../ui/spinner";
import { Biodata } from "./Biodata";
import { LinkedChildren } from "./LinkedChildren";
import StatusBadge from "@/components/StatusBadge";
import Link from "next/link";
import { ArrowLeft, Phone } from "lucide-react";
import { describeChildrenAfterParentDelete } from "../../deleteCopy";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageStudentParentRecords } from "@/lib/permissions/students-and-parents";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { getErrorStateProps, getApiErrorReason } from "@/lib/apiError";

const ProfileTile = ({ label, value, tone, capitalize }: { label: string; value: string; tone: string; capitalize?: boolean }) => (
  <div className={`${tone} min-w-0 rounded-2xl px-4 py-3 text-[#1c1b29]`}>
    <p className="truncate text-xs">{label}</p>
    <p className={`mt-1 truncate text-lg font-semibold ${capitalize ? "capitalize" : ""}`}>{value}</p>
  </div>
);

export const ParentProfile = () => {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const parentId = pathname.split("/")[4] ?? "";

  const { openDelete, setOpenDelete, parentIds, setParentIds } = useParentStore();

  const [isChecked, setIsChecked] = useState(false);

  const { data, isPending, isError, error } = useGetParent(Number(parentId));
  const { mutate: deleteParents, isPending: deleting } = useDeleteParents(parentIds);

  useBreadcrumb([
    { label: "Student & Parent Record", url: "/staff/student-and-parent-record" },
    { label: "Parents", url: "/staff/student-and-parent-record?tab=Parents" },
    { label: "Parent", url: "" },
  ]);

  const toggleDelete = (isOpen: boolean) => {
    setOpenDelete(isOpen);
    if (!isOpen) setIsChecked(false);
  };

  const handleDeletion = () => {
    deleteParents(undefined, {
      onSuccess: data => {
        queryClient.invalidateQueries({ queryKey: studentKeys.all, refetchType: "active" });

        toast({
          title: "Successfully deleted parent",
          description: data?.data?.message ?? data?.message,
          type: "success",
        });
        toggleDelete(false);
        router.push("/staff/student-and-parent-record?tab=Parents");
      },
      onError: error => {
        toast({
          title: "Could not delete parent",
          description: getApiErrorReason(error),
          type: "error",
        });
      },
    });
  };

  if (isError) {
    return (
      <div className="base:px-20.5 mb-5 space-y-8 px-4 py-4">
        <BackLink href="/staff/student-and-parent-record?tab=Parents" />
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent title="Couldn't load parent" {...getErrorStateProps(error)} />
        </div>
      </div>
    );
  }

  if (!data || isPending) {
    return (
      <div className="base:px-20.5 mb-5 space-y-8 px-4 py-4">
        <div className="md:hidden">
          <BackLink href="/staff/student-and-parent-record?tab=Parents" />
        </div>
        <div className="flex items-center justify-between gap-12">
          <div className="flex items-center gap-6">
            <Skeleton className="bg-bg-input-soft size-12 rounded-full md:size-26.5" />
            <Skeleton className="bg-bg-input-soft h-20 w-45 rounded-md" />
          </div>
          <Skeleton className="bg-bg-input-soft h-10 w-100 rounded-md" />
        </div>
        <Skeleton className="bg-bg-input-soft h-10 w-100 rounded-md" />
        <Skeleton className="bg-bg-input-soft h-140 w-full rounded-md" />
      </div>
    );
  }

  const parent: Parent = data?.data;

  return (
    <div className="base:px-20.5 mb-5 px-4 py-4">
      <Link
        href="/staff/student-and-parent-record?tab=Parents"
        className="text-text-muted hover:text-text-default flex w-fit items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-3.5" /> Parent Records
      </Link>
      <div>
        <div className="mt-1 mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">Parent Profile</h2>

          <div className="flex flex-wrap items-center gap-2">
            {/* Phone numbers are hidden from view-only staff, so the call link is too. */}
            <PermissionCheck permissionUtility={canManageStudentParentRecords}>
              {parent.phoneNumber && (
                <a
                  href={`tel:${parent.phoneNumber.replace(/\s+/g, "")}`}
                  className="bg-bg-state-secondary border-border-darker text-text-default hover:bg-bg-state-secondary-hover flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium"
                >
                  <Phone className="size-4" /> Call
                </a>
              )}
            </PermissionCheck>
            <Button
              onClick={() => {
                setParentIds([parent.id]);
                setOpenDelete(true);
              }}
              className="bg-bg-state-secondary border-border-darker text-text-destructive h-10 gap-2 rounded-xl border px-4 text-sm font-medium"
            >
              {deleting ? <Spinner /> : <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />}
              Delete
            </Button>

            <Button
              onClick={() => router.push(`/staff/student-and-parent-record/parents/${parent.id}/edit`)}
              className="h-10 gap-2 rounded-xl bg-[#FFB8E8] px-4 text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]!"
            >
              <Edit fill="#1c1b29" className="size-4" /> Edit profile
            </Button>
          </div>
        </div>

        {/* Identity card */}
        <div className="border-border-default bg-bg-default shadow-light mb-6 flex flex-col gap-5 rounded-2xl border p-5 md:p-6 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4 md:gap-5">
            {parent.image ? (
              <Avatar className="size-16 md:size-24" url={parent.image} />
            ) : (
              <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#DCE8FF] text-xl font-semibold text-[#2754a8] md:size-24 md:text-3xl">
                {`${parent.firstName?.[0] ?? ""}${parent.lastName?.[0] ?? ""}`.toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-text-default text-xl font-semibold md:text-2xl">{formatPersonName(`${parent.firstName} ${parent.lastName}`)}</h3>
                {parent.relationship && (
                  <span className="bg-bg-basic-blue-subtle text-bg-basic-blue-strong rounded-full px-2.5 py-0.5 text-xs font-medium capitalize">
                    {parent.relationship.toLowerCase()}
                  </span>
                )}
                {parent.tags?.slice(0, 2).map((tag, index) => tag && <StatusBadge key={`${tag}-${index}`} status={tag} />)}
              </div>
              <p className="text-text-muted mt-1 text-sm">{parent.branch || "--"}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 lg:w-120">
            <ProfileTile tone="bg-[#FFE4F5]" label="Children linked" value={String(parent.linkedStudents?.length ?? 0)} />
            <ProfileTile tone="bg-[#FFF3C9]" label="Gender" value={parent.gender ? parent.gender.toLowerCase() : "--"} capitalize />
            <ProfileTile tone="bg-[#EBE3FF]" label="Nationality" value={parent.nationality || "--"} />
          </div>
        </div>

        {/* Delete open modal */}
        <Modal
          open={openDelete}
          setOpen={toggleDelete}
          title="Delete Parent?"
          className="block"
          ActionButton={
            <Button
              disabled={!isChecked || deleting}
              onClick={() => handleDeletion()}
              className={`hover:bg-bg-state-destructive-hover! h-7 rounded-md text-sm font-medium ${
                isChecked ? "bg-bg-state-destructive text-text-white-default" : "bg-bg-state-soft text-text-subtle"
              }`}
            >
              {deleting && <Spinner className="text-text-white-default" />}
              Delete Parent
            </Button>
          }
        >
          <div className="space-y-5 px-6 py-5">
            <DialogDescription className="text-text-subtle text-sm font-normal">
              Are you sure you want to permanently delete{" "}
              <span className="text-text-default font-medium">{formatPersonName(`${parent.firstName} ${parent.lastName}`)}</span>?
            </DialogDescription>

            <div className="bg-bg-basic-orange-subtle border-border-default text-text-subtle shadow-light flex items-center gap-3 rounded-sm border px-2.5 py-2.5 text-sm font-normal">
              <WarningIcon />
              <p>{describeChildrenAfterParentDelete(parent.linkedStudents ?? [])}</p>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox id="terms" checked={isChecked} onCheckedChange={(checked: boolean) => setIsChecked(checked)} />
              <label htmlFor="terms" className="text-text-subtle text-sm font-normal">
                I understand that deleting this parent is permanent and cannot be undone.
              </label>
            </div>
          </div>
        </Modal>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <LinkedChildren students={parent.linkedStudents ?? []} />
        <Biodata parent={parent} />
      </div>
    </div>
  );
};
