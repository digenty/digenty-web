"use client";

import { Eye, Notification2 } from "@digenty/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Subject } from ".";
import { Avatar } from "@/components/Avatar";
import { useClassesStore } from "@/store/classes";
import { usePathname, useRouter } from "next/navigation";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";

export const ClassOverviewCard = ({ subject, classId }: { subject: Subject; classId: number }) => {
  const { setOpenNotifyTeacher } = useClassesStore();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="border-border-darker bg-bg-default shadow-light w-full overflow-hidden rounded-2xl border text-sm">
      <div className="border-border-darker flex items-center justify-between border-b px-3 py-[8.5px]">
        <p className="text-text-muted font-medium">Subject</p>
        <p className="text-text-default font-medium">{subject.subjectName}</p>
      </div>

      <div className="border-border-darker flex items-center justify-between border-b px-3 py-[9px]">
        <p className="text-text-muted font-medium">Teacher</p>
        <div className="flex items-center gap-2">
          <Avatar className="size-5" url="" />
          <span className="text-text-default cursor-pointer pl-0 text-sm">{subject.subjectTeacherName ?? "--"}</span>
        </div>
      </div>

      <div className="border-border-darker flex items-center justify-between border-b px-3 py-[9px]">
        <p className="text-text-muted font-medium">Status</p>
        <p className="text-text-default font-medium">
          <span
            className={cn(
              "border-border-default rounded-md border px-2 py-0.5 text-xs",
              subject?.status === "SUBMITTED"
                ? "bg-bg-badge-green text-bg-basic-green-strong"
                : subject?.status === "IN_PROGRESS"
                  ? "bg-bg-badge-orange text-bg-basic-orange-strong"
                  : subject?.status === "REQUESTED_EDIT_ACCESS"
                    ? "bg-bg-badge-red text-bg-basic-red-strong"
                    : "bg-bg-badge-red text-bg-basic-red-strong",
            )}
          >
            {subject?.status?.toLowerCase() ?? "Not Submitted"}
          </span>
        </p>
      </div>

      <div className="flex justify-between gap-4 px-3 py-2">
        <PermissionCheck permissionUtility={canManageClassesAndSubjects}>
          <Button
            className="border-border-darker bg-bg-state-secondary text-text-default h-8! flex-1 rounded-md border px-1.5! font-medium"
            onClick={() => setOpenNotifyTeacher(true)}
          >
            <Notification2 fill="var(--color-icon-default-muted)" className="size-4" />
            <span className="text-text-default">Notify Teacher</span>
          </Button>
        </PermissionCheck>

        <Button
          className="border-border-darker bg-bg-state-secondary text-text-default h-8! flex-1 rounded-md border px-1.5! font-medium"
          onClick={() => router.push(`${pathname}/subjects/${subject.subjectId}/class/${classId}`)}
        >
          <Eye fill="var(--color-icon-default-muted)" className="size-4" />
          <span className="text-text-default">View</span>
        </Button>
      </div>
    </div>
  );
};
