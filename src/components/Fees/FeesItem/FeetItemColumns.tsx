"use client";
import { DeleteBin, Edit, FileCopy, SendPlaneFill } from "@digenty/icons";
import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ColumnDef, Row } from "@tanstack/react-table";
import { EyeIcon, MoreHorizontalIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { FeeItemProp } from "./feeItemType";
import { getStatusBadge } from "@/components/Status";
import { useRouter } from "next/navigation";
import { useDeleteFeeItem, useDuplicateFeeItem, useGetFeeItemById, usePublishFee } from "@/hooks/queryHooks/useFee";
import { toast } from "sonner";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canDeleteFees, canManageFees } from "@/lib/permissions/fees";
import { getApiErrorReason } from "@/lib/apiError";
import { ConfirmDelete } from "@/components/ConfirmDelete";

const RenderOptions = ({ row }: { row: Row<FeeItemProp> }) => {
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const router = useRouter();
  const { mutate: deleteFeeItem, isPending: deleting } = useDeleteFeeItem();
  const { mutate: duplicateFeeItem, isPending: duplicating } = useDuplicateFeeItem();

  const { mutate: publishFee, isPending: publishing } = usePublishFee();
  const [justPublished, setJustPublished] = useState(false);

  const id = row.original.feeItemId;
  // The list endpoint has no `published` flag, so read it from the detail endpoint once the menu is opened
  const { data: detail, isLoading: checkingStatus } = useGetFeeItemById(id, open);
  const isPublished = detail?.published === true || justPublished;

  const handlePublish = (evt: React.MouseEvent) => {
    evt.stopPropagation();
    publishFee(id, {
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

  const handleDuplicate = (evt: React.MouseEvent) => {
    evt.stopPropagation();
    duplicateFeeItem(id, {
      onSuccess: result => {
        toast.success("Fee item duplicated");
        router.push(`/staff/fees/fee-item/${result.feeItemId}`);
      },
      onError: (error: unknown) => toast.error("Failed to duplicate fee item", { description: getApiErrorReason(error) }),
    });
  };

  const handleDelete = () => {
    deleteFeeItem(id, {
      onSuccess: () => {
        toast.success("Fee item deleted");
        setConfirmOpen(false);
      },
      onError: (error: unknown) => toast.error("Failed to delete fee item", { description: getApiErrorReason(error) }),
    });
  };

  return (
    <>
      <ConfirmDelete
        open={confirmOpen}
        setOpen={setConfirmOpen}
        title="Delete Fee Item?"
        actionLabel="Delete Fee Item"
        isPending={deleting}
        onConfirm={handleDelete}
      >
        You are about to permanently delete {row.original.feeName}. This action cannot be undone.
      </ConfirmDelete>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger onClick={evt => evt.stopPropagation()} className="focus-visible:ring-0 focus-visible:outline-none">
          <MoreHorizontalIcon className="text-icon-default-muted size-4" />
        </DropdownMenuTrigger>

        <DropdownMenuContent className="bg-bg-card border-border-default text-text-default py-2.5 shadow-sm">
          <DropdownMenuItem
            onClick={evt => {
              evt.stopPropagation();
              router.push(`/staff/fees/fee-item/${id}`);
            }}
            className="hover:bg-bg-state-soft-hover! gap-2.5 px-3"
          >
            <EyeIcon className="text-icon-default-subtle size-4" />
            <span>View fee item</span>
          </DropdownMenuItem>
          <PermissionCheck permissionUtility={canManageFees}>
            <DropdownMenuItem
              onClick={evt => {
                evt.stopPropagation();
                router.push(`/staff/fees/fee-item/${id}/edit`);
              }}
              className="hover:bg-bg-state-soft-hover! gap-2.5 px-3"
            >
              <Edit fill="var(--color-icon-default-subtle)" className="size-4" />
              <span>Edit fee item</span>
            </DropdownMenuItem>
          </PermissionCheck>
          <PermissionCheck permissionUtility={canManageFees}>
            <DropdownMenuItem
              onClick={handlePublish}
              disabled={publishing || isPublished || checkingStatus}
              className="hover:bg-bg-state-soft-hover! gap-2.5 px-3"
            >
              <SendPlaneFill fill="var(--color-icon-default-subtle)" className="size-4" />
              <span>{isPublished ? "Published" : publishing ? "Publishing..." : "Publish fee item"}</span>
            </DropdownMenuItem>
          </PermissionCheck>
          <DropdownMenuItem onClick={handleDuplicate} disabled={duplicating} className="hover:bg-bg-state-soft-hover! gap-2.5 px-3">
            <FileCopy fill="var(--color-icon-default-subtle)" className="size-4" />
            <span>{duplicating ? "Duplicating..." : "Duplicate fee item"}</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="border-border-default bg-border-default" />
          <PermissionCheck permissionUtility={canDeleteFees}>
            <DropdownMenuItem
              onClick={evt => {
                evt.stopPropagation();
                setOpen(false);
                setConfirmOpen(true);
              }}
              className="hover:bg-bg-state-destructive-hover! hover:text-text-white-default! gap-2.5 px-3"
            >
              <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
              <span className="text-icon-destructive">Delete fee item</span>
            </DropdownMenuItem>
          </PermissionCheck>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

export const FeeItemsColumns: ColumnDef<FeeItemProp>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex justify-center">
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || table.getIsSomePageRowsSelected()}
          onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex justify-center">
        <Checkbox checked={row.getIsSelected()} onCheckedChange={value => row.toggleSelected(!!value)} aria-label="Select row" />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
    size: 30,
  },

  {
    accessorKey: "feeName",
    header: () => <div className="text-text-muted text-sm font-medium">Fee Name</div>,
    cell: ({ row }) => <span className="text-text-default text-sm font-medium">{row.original.feeName}</span>,
    size: 100,
  },
  {
    accessorKey: "required",
    header: () => <div className="text-text-muted text-sm font-medium"></div>,
    cell: ({ row }) => <span className="">{getStatusBadge(row.original.required ? "Required" : "Optional")}</span>,
  },

  {
    accessorKey: "quantity",
    header: () => <div className="text-text-muted text-sm font-medium">Quantity</div>,
    cell: ({ row }) => (
      <Badge className="bg-bg-badge-default! border-border-default text-text-subtle rounded-md border text-xs font-medium">
        {row.original.quantity}
      </Badge>
    ),
    size: 120,
  },

  {
    accessorKey: "amount",
    header: () => <div className="text-text-muted text-sm font-medium">Amount</div>,
    cell: ({ row }) => <div className="text-text-default text-sm font-medium">₦{row.original.amount.toLocaleString()}</div>,
    size: 140,
  },

  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => <RenderOptions row={row} />,
    size: 60,
  },
];
