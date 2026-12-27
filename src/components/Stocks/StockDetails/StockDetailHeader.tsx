"use client";

import { DeleteBin, Edit } from "@digenty/icons";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Modal } from "@/components/Modal";
import { toast } from "@/components/Toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useDeleteStock } from "@/hooks/queryHooks/useStock";
import { canDeleteStock, canManageStock } from "@/lib/permissions/stock";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";

import { StockDetailResponse } from "./type";
import { getApiErrorReason } from "@/lib/apiError";

type Props = {
  stock?: StockDetailResponse | null;
};

export const StockDetailHeader = ({ stock }: Props) => {
  const router = useRouter();
  const { mutate: deleteStock, isPending: deleting } = useDeleteStock();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const name = stock?.name ?? stock?.itemName ?? "Stock";
  const description = stock?.description ?? "";
  const categoryName = stock?.category?.name ?? stock?.categoryName ?? "";
  const image = stock?.imagePath || stock?.image || "/images/noImage.png";

  const handleDelete = () => {
    if (!stock?.id) return;
    deleteStock(stock.id, {
      onSuccess: () => {
        toast({ title: "Stock deleted", type: "success" });
        router.push("/staff/stock");
      },
      onError: (error: unknown) => {
        toast({ title: "Could not delete stock", description: getApiErrorReason(error), type: "error" });
      },
    });
  };

  return (
    <>
      {confirmDelete && (
        <Modal
          open={confirmDelete}
          setOpen={setConfirmDelete}
          title="Delete Stock?"
          ActionButton={
            <Button
              onClick={handleDelete}
              disabled={deleting}
              className="text-text-white-default bg-bg-state-destructive hover:bg-bg-state-destructive-hover! h-7! rounded-md px-2 py-1 text-sm"
            >
              {deleting ? <Spinner /> : "Delete Stock"}
            </Button>
          }
        >
          <div className="px-4 py-4">
            <p className="text-text-subtle text-sm">
              Are you sure you want to permanently delete <span className="text-text-default font-medium">{name}</span>? This action cannot be undone.
            </p>
          </div>
        </Modal>
      )}

      <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Image src={image} alt="stock image" width={64} height={64} className="size-16 rounded-2xl bg-[#DCE8FF] object-cover" />
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <div className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">{name}</div>
              {categoryName && (
                <Badge className="bg-bg-badge-lime text-bg-basic-lime-strong rounded-full border-transparent px-2.5 font-medium">
                  {categoryName}
                </Badge>
              )}
            </div>
            {description && <div className="text-text-subtle text-sm">{description}</div>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <PermissionCheck permissionUtility={canDeleteStock}>
            <Button
              onClick={() => setConfirmDelete(true)}
              disabled={!stock?.id}
              className="border-border-default text-text-destructive bg-bg-default! hover:bg-bg-state-secondary-hover! h-10! gap-1.5 rounded-xl border px-4 text-sm font-medium"
            >
              <DeleteBin fill="var(--color-icon-destructive)" className="size-4" /> Delete
            </Button>
          </PermissionCheck>
          <PermissionCheck permissionUtility={canManageStock}>
            <Button
              onClick={() => stock?.id && router.push(`/staff/stock/add-stock?id=${stock.id}`)}
              className="border-border-default text-text-default bg-bg-default! hover:bg-bg-state-secondary-hover! h-10! gap-1.5 rounded-xl border px-4 text-sm font-medium"
            >
              <Edit fill="var(--color-icon-default)" className="size-4" /> Edit item
            </Button>
          </PermissionCheck>
        </div>
      </div>
    </>
  );
};
