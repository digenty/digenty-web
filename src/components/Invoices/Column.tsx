import { BallPen, DeleteBin, Edit, Notification2 } from "@digenty/icons";
import { ColumnDef, Row } from "@tanstack/react-table";
import { Checkbox } from "../ui/checkbox";
import { canDeleteInvoiceStatus, formatInvoiceStatus, InvoicesOverviewTableProps, UNNAMED_STUDENT } from "./types";
import { ConfirmDelete } from "../ConfirmDelete";
import { Avatar } from "../Avatar";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { EyeIcon, MoreHorizontalIcon } from "lucide-react";
import { getBadge } from "../StudentAndParent/Students/StudentProfile/StudentInvoiceTable";
import { toast } from "@/components/Toast";
import { useSendInvoiceReminder, useDeleteInvoice } from "@/hooks/queryHooks/useInvoice";
import { useRouter } from "next/navigation";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canDeleteInvoices, canManageInvoices } from "@/lib/permissions/invoices";
import { getApiErrorReason } from "@/lib/apiError";

const RenderOptions = (row: Row<InvoicesOverviewTableProps>) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { mutate: sendReminder, isPending: sendingReminder } = useSendInvoiceReminder();
  const { mutate: deleteInvoice, isPending: deletingInvoice } = useDeleteInvoice();

  const handleSendReminder = (id: string) => {
    sendReminder(id, {
      onSuccess: () => toast({ title: "Reminder sent successfully", type: "success" }),
      onError: (error: unknown) => {
        toast({ title: "Failed to send reminder", description: getApiErrorReason(error), type: "error" });
      },
    });
  };

  const handleDelete = (id: string) => {
    deleteInvoice(id, {
      onSuccess: () => {
        toast({ title: "Invoice deleted", type: "success" });
        setConfirmOpen(false);
      },
      onError: (error: unknown) => {
        toast({ title: "Failed to delete invoice", description: getApiErrorReason(error), type: "error" });
      },
    });
  };

  const deletable = canDeleteInvoiceStatus(row.original.status);

  return (
    <>
      <ConfirmDelete
        open={confirmOpen}
        setOpen={setConfirmOpen}
        title="Delete Invoice?"
        actionLabel="Delete Invoice"
        isPending={deletingInvoice}
        onConfirm={() => handleDelete(row.original.invoiceId)}
      >
        You are about to permanently delete invoice {row.original.invoiceNumber} for {row.original.studentName?.trim() || "an unnamed student"}. This
        action cannot be undone.
      </ConfirmDelete>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger onClick={evt => evt.stopPropagation()} className="focus-visible:ring-0 focus-visible:outline-none">
          <MoreHorizontalIcon className="text-icon-default-muted size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="bg-bg-card border-border-default text-text-default py-2.5 shadow-sm">
          <DropdownMenuItem
            onClick={evt => {
              evt.stopPropagation();
              router.push(`/staff/invoices/${row.original.invoiceId}`);
            }}
            className="hover:bg-bg-state-ghost-hover! cursor-pointer gap-2.5 px-3"
          >
            <EyeIcon className="text-icon-default-subtle size-4" />
            <span>View invoice</span>
          </DropdownMenuItem>

          <PermissionCheck permissionUtility={canManageInvoices}>
            <DropdownMenuItem
              onClick={evt => {
                evt.stopPropagation();
                router.push(`/staff/invoices/edit-invoice?id=${row.original.invoiceId}`);
              }}
              className="hover:bg-bg-state-ghost-hover! gap-2.5 px-3"
            >
              <Edit fill="var(--color-icon-default-subtle)" className="size-4" />
              <span>Edit invoice</span>
            </DropdownMenuItem>
          </PermissionCheck>

          <PermissionCheck permissionUtility={canManageInvoices}>
            <DropdownMenuItem
              onClick={evt => {
                evt.stopPropagation();
                router.push(`/staff/invoices/add-payment?invoiceId=${row.original.invoiceId}`);
              }}
              className="hover:bg-bg-state-ghost-hover! cursor-pointer gap-2.5 px-3"
            >
              <BallPen fill="var(--color-icon-default-subtle)" className="size-4" />
              <span>Record payment</span>
            </DropdownMenuItem>
          </PermissionCheck>

          <DropdownMenuItem
            disabled={sendingReminder}
            onClick={() => handleSendReminder(row.original.invoiceId)}
            className="hover:bg-bg-state-ghost-hover! cursor-pointer gap-2.5 px-3"
          >
            <Notification2 fill="var(--color-icon-default-subtle)" className="size-4" />
            <span>{sendingReminder ? "Sending..." : "Send reminder"}</span>
          </DropdownMenuItem>

          <PermissionCheck permissionUtility={canDeleteInvoices}>
            <DropdownMenuSeparator className="border-border-default bg-border-default" />

            <DropdownMenuItem
              disabled={deletingInvoice || !deletable}
              onClick={evt => {
                evt.stopPropagation();
                setOpen(false);
                setConfirmOpen(true);
              }}
              className="cursor-pointer gap-2.5 px-3"
            >
              <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
              <span className="text-icon-destructive">
                {deletable ? "Delete invoice" : `Can't delete: ${formatInvoiceStatus(row.original.status).toLowerCase()}`}
              </span>
            </DropdownMenuItem>
          </PermissionCheck>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

export const InvoiceOverviewTableColumns: ColumnDef<InvoicesOverviewTableProps>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || table.getIsSomePageRowsSelected()}
          onCheckedChange={(value: boolean) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Checkbox checked={row.getIsSelected()} onCheckedChange={(value: boolean) => row.toggleSelected(!!value)} aria-label="Select row" />
      </div>
    ),
    size: 26,
    enableSorting: false,
    enableHiding: false,
  },
  {
    id: "invoiceId",
    accessorKey: "invoiceId",
    header: () => <div className="text-text-muted text-sm font-medium">Invoice ID</div>,
    cell: ({ row }) => <div className="text-text-default text-sm font-medium">{row.original.invoiceNumber}</div>,
    size: 55,
  },
  {
    accessorKey: "studentName",
    header: () => <div className="text-text-muted text-sm font-medium">Student Name</div>,
    cell: ({ row }) => (
      <div className="flex items-center justify-between gap-4 lg:pr-10">
        <div className="flex items-center gap-2">
          <Avatar className="size-5" url="" />
          <span className="text-text-default cursor-pointer pl-0 text-sm font-medium">{row.original.studentName?.trim() || UNNAMED_STUDENT}</span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "amount",
    header: () => <div className="text-text-muted text-sm font-medium">Amount</div>,
    cell: ({ row }) => <span className="text-text-default cursor-pointer text-sm font-medium">₦{row.original.amount.toLocaleString()}</span>,
    size: 150,
  },
  {
    accessorKey: "status",
    header: () => <div className="text-text-muted text-sm font-medium">Status</div>,
    cell: ({ row }) => (
      <span className="text-text-muted cursor-pointer text-sm font-normal">{getBadge(formatInvoiceStatus(row.original.status))}</span>
    ),
    size: 32,
  },
  {
    accessorKey: "lastActivity",
    header: () => <div className="text-text-muted text-sm font-medium">Last Activity</div>,
    cell: ({ row }) => (
      <span className="text-text-muted cursor-pointer text-sm font-normal">
        {row.original.lastActivity ? new Date(row.original.lastActivity).toLocaleDateString() : "-"}
      </span>
    ),
    size: 32,
  },
  {
    id: "actions",
    header: () => <div className="text-text-muted cursor-pointer text-sm font-medium"></div>,
    cell: ({ row }) => RenderOptions(row),
    size: 11,
  },
];
