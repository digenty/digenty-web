"use client";

import { DeleteBin, Edit, UserMinus } from "@digenty/icons";
import { Student } from "@/api/types";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn, formatPersonName } from "@/lib/utils";
import { useStudentStore } from "@/store/student";
import { ColumnDef, Row } from "@tanstack/react-table";
import { EyeIcon, MoreHorizontalIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PersonAvatar } from "../PersonAvatar";

import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageStudentParentRecords } from "@/lib/permissions/students-and-parents";

const RenderOptions = (row: Row<Student>) => {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const { setOpenWithdraw, setOpenDelete, setStudentIdsToDelete, setStudentIdsToWithdraw } = useStudentStore();

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger onClick={evt => evt.stopPropagation()} className="focus-visible:ring-0 focus-visible:outline-none">
        <MoreHorizontalIcon className="text-icon-default-muted size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-bg-card border-border-default text-text-default py-2.5 shadow-sm">
        <DropdownMenuItem onClick={() => router.push(`/staff/student-and-parent-record/students/${row.original.id}`)} className="gap-2.5 px-3">
          <EyeIcon className="text-icon-default-subtle size-4" />
          <span>View student profile</span>
        </DropdownMenuItem>
        <PermissionCheck permissionUtility={canManageStudentParentRecords}>
          <DropdownMenuItem
            onClick={evt => {
              evt.stopPropagation();
              router.push(`/staff/student-and-parent-record/students/${row.original.id}/edit`);
            }}
            className="gap-2.5 px-3"
          >
            <Edit fill="var(--color-icon-default-subtle)" className="size-4" />
            <span>Edit student profile</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="border-border-default bg-border-default" />
          <DropdownMenuItem
            onClick={() => {
              setOpenWithdraw(true);
              setStudentIdsToWithdraw([row.original.id]);
            }}
            className="gap-2.5 px-3"
          >
            <UserMinus fill="var(--color-icon-default-subtle)" className="size-4" />
            <span>Withdraw student</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              setOpenDelete(true);
              setStudentIdsToDelete([row.original.id]);
            }}
            className="gap-2.5 px-3"
          >
            <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
            <span className="text-icon-destructive">Delete student profile</span>
          </DropdownMenuItem>
        </PermissionCheck>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const STATUS_STYLES: Record<string, { pill: string; dot: string }> = {
  ACTIVE: { pill: "bg-bg-basic-green-subtle", dot: "bg-bg-basic-green-accent" },
  INACTIVE: { pill: "bg-bg-state-soft", dot: "bg-bg-basic-gray-accent" },
  GRADUATED: { pill: "bg-bg-basic-blue-subtle", dot: "bg-bg-basic-blue-accent" },
  WITHDRAWN: { pill: "bg-bg-basic-orange-subtle", dot: "bg-bg-basic-orange-accent" },
  SUSPENDED: { pill: "bg-bg-basic-red-subtle", dot: "bg-bg-basic-red-accent" },
};

const StatusPill = ({ status }: { status?: string }) => {
  const style = STATUS_STYLES[status ?? ""] ?? STATUS_STYLES.INACTIVE;
  return (
    <span className={cn("text-text-default inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", style.pill)}>
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {(status ?? "").toLowerCase()}
    </span>
  );
};

const headerClass = "text-text-muted text-xs font-medium";

export const columns: ColumnDef<Student>[] = [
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
    size: 100,
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "id",
    header: () => <div className="text-text-muted text-sm font-medium">Id</div>,
  },
  {
    accessorKey: "name",
    header: () => <div className={headerClass}>Student</div>,
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <PersonAvatar id={row.original.id} firstName={row.original.firstName} lastName={row.original.lastName} image={row.original.image} />
        <div className="min-w-0">
          <p className="text-text-default cursor-pointer truncate text-sm font-medium">
            {formatPersonName(`${row.original.firstName} ${row.original.lastName}`)}
          </p>
          <p className="text-text-muted truncate text-xs">{row.original.admissionNumber}</p>
        </div>
        {row.original.tags
          ?.filter(Boolean)
          .slice(0, 2)
          .map((tag, index) => (
            <span
              key={`${tag}-${index}`}
              className="bg-bg-badge-cyan text-bg-basic-cyan-strong border-border-default rounded-lg border px-2 py-0.5 text-xs"
            >
              {tag}
            </span>
          ))}
      </div>
    ),
    size: 320,
  },
  {
    accessorKey: "class",
    header: () => <div className={headerClass}>Class</div>,
    cell: ({ row }) => (
      <span className="text-text-default cursor-pointer text-sm font-normal">
        {row.original.class}
        {row.original.arm ? ` ${row.original.arm}` : ""}
      </span>
    ),
    size: 140,
  },
  {
    accessorKey: "gender",
    header: () => <div className={headerClass}>Gender</div>,
    cell: ({ row }) => <span className="text-text-muted cursor-pointer text-sm font-normal capitalize">{row.original.gender?.toLowerCase()}</span>,
    size: 110,
  },
  {
    id: "parent",
    header: () => <div className={headerClass}>Parent / Guardian</div>,
    cell: ({ row }) => {
      const parent = row.original.linkedParents?.[0];
      if (!parent) return <span className="text-text-muted text-sm">—</span>;
      return (
        <div className="cursor-pointer">
          <p className="text-text-default text-sm font-medium">{formatPersonName(parent.fullName)}</p>
          {parent.relationship && <p className="text-text-muted text-xs capitalize">{parent.relationship.toLowerCase()}</p>}
        </div>
      );
    },
    size: 200,
  },
  {
    accessorKey: "phoneNumber",
    header: () => <div className={headerClass}>Phone</div>,
    cell: ({ row }) => <span className="text-text-default cursor-pointer text-sm font-normal">{row.original.phoneNumber || "—"}</span>,
    size: 160,
  },
  {
    accessorKey: "studentStatus",
    header: () => <div className={headerClass}>Status</div>,
    cell: ({ row }) => <StatusPill status={row.original.studentStatus} />,
    size: 120,
  },
  {
    id: "actions",
    header: () => <div className={headerClass}></div>,
    cell: ({ row }) => RenderOptions(row),
  },
];
