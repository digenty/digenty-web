"use client";

import { DeleteBin, Edit } from "@digenty/icons";
import { Parent } from "@/api/types";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { ContactDetail } from "@/components/StudentAndParent/ContactDetail";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { canManageStudentParentRecords } from "@/lib/permissions/students-and-parents";
import { useParentStore } from "@/store/useParentStore";
import { ColumnDef, Row } from "@tanstack/react-table";
import { EyeIcon, MoreHorizontalIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { PersonAvatar } from "../PersonAvatar";

import { formatPersonName } from "@/lib/utils";

const headerClass = "text-text-muted text-xs font-medium";

const RenderOptions = (row: Row<Parent>) => {
  const router = useRouter();
  const { setOpenDelete, setParentIds } = useParentStore();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="focus-visible:ring-0 focus-visible:outline-none">
        <MoreHorizontalIcon className="text-icon-default-muted size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-bg-card border-border-default text-text-default py-2.5 shadow-sm">
        <DropdownMenuItem onClick={() => router.push(`/staff/student-and-parent-record/parents/${row.original.id}`)} className="gap-2.5 px-3">
          <EyeIcon className="text-icon-default-subtle size-4" />
          <span>View parent profile</span>
        </DropdownMenuItem>

        <PermissionCheck permissionUtility={canManageStudentParentRecords}>
          <DropdownMenuItem onClick={() => router.push(`/staff/student-and-parent-record/parents/${row.original.id}/edit`)} className="gap-2.5 px-3">
            <Edit fill="var(--color-icon-default-subtle)" className="size-4" />
            <span>Edit parent profile</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="border-border-default bg-border-default" />

          <DropdownMenuItem
            onClick={() => {
              setOpenDelete(true);
              setParentIds([row.original.id]);
            }}
            className="gap-2.5 px-3"
          >
            <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
            <span className="text-icon-destructive">Delete parent profile</span>
          </DropdownMenuItem>
        </PermissionCheck>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const parentColumns: ColumnDef<Parent>[] = [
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
    header: () => <div className={headerClass}>Id</div>,
  },
  {
    accessorKey: "name",
    header: () => <div className={headerClass}>Parent</div>,
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <PersonAvatar id={row.original.id} firstName={row.original.firstName} lastName={row.original.lastName} image={row.original.image} />
        <p className="text-text-default cursor-pointer truncate text-sm font-medium">
          {formatPersonName(`${row.original.firstName} ${row.original.lastName}`)}
        </p>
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
    size: 300,
  },
  {
    accessorKey: "gender",
    header: () => <div className={headerClass}>Gender</div>,
    cell: ({ row }) => (
      <span className="text-text-muted cursor-pointer text-sm font-normal capitalize">
        {row.original.gender ? row.original.gender.toLowerCase() : "--"}
      </span>
    ),
    size: 110,
  },
  {
    accessorKey: "phoneNumber",
    header: () => <div className={headerClass}>Phone Number</div>,
    cell: ({ row }) => (
      <span className="text-text-default cursor-pointer text-sm font-normal">
        <ContactDetail value={row.original.phoneNumber} />
      </span>
    ),
    size: 160,
  },
  {
    accessorKey: "emailAddress",
    header: () => <div className={headerClass}>Email Address</div>,
    cell: ({ row }) => (
      <span className="text-text-muted cursor-pointer text-sm font-normal">
        <ContactDetail value={row.original.email} />
      </span>
    ),
    size: 220,
  },
  {
    id: "children",
    header: () => <div className={headerClass}>Children</div>,
    cell: ({ row }) => {
      const students = row.original.linkedStudents ?? [];
      if (students.length === 0) return <span className="text-text-muted text-sm">—</span>;
      return (
        <div className="cursor-pointer">
          <p className="text-text-default text-sm font-medium">{formatPersonName(students[0].fullName)}</p>
          {students.length > 1 && <p className="text-text-muted text-xs">+{students.length - 1} more</p>}
        </div>
      );
    },
    size: 180,
  },
  {
    accessorKey: "branch",
    header: () => <div className={headerClass}>Branch</div>,
    cell: ({ row }) =>
      row.original.branch ? (
        <span className="bg-bg-basic-purple-subtle text-text-default cursor-pointer rounded-md px-2 py-0.5 text-xs">{row.original.branch}</span>
      ) : (
        <span className="text-text-muted text-sm">—</span>
      ),
    size: 150,
  },
  {
    id: "actions",
    header: () => <div className={headerClass}></div>,
    cell: ({ row }) => RenderOptions(row),
    // size: 150,
  },
];
