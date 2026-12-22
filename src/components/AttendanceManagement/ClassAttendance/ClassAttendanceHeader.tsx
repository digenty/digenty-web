"use client";

import { Calendar, ListCheck } from "@digenty/icons";
import { toast } from "@/components/Toast";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { Spinner } from "@/components/ui/spinner";
import { useMarkAllAttendance, useMarkAttendance } from "@/hooks/queryHooks/useAttendance";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { canManageAttendance } from "@/lib/permissions/attendance";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { PageTrail } from "@/components/PageTrail";
import { CheckIcon, XIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import React, { useState } from "react";

import { Button } from "../../ui/button";
import { Calendar as AttendanceCalendar } from "../../ui/calendar";
import { Select, SelectContent, SelectTrigger, SelectValue } from "../../ui/select";

import { Term } from "@/api/types";
import { SessionSlot } from ".";
import { getApiErrorReason } from "@/lib/apiError";

export const ClassAttendanceHeader = ({
  classArmName,
  slots,
  date,
  setDate,
  activeTerm,
}: {
  classArmName: string;
  slots: SessionSlot[];
  date: Date;
  setDate: React.Dispatch<React.SetStateAction<Date>>;
  activeTerm?: Term;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const armId = pathname.split("/")[4] ?? "";

  const { mutateAsync: saveAttendanceAsync, isPending: savePending } = useMarkAttendance();
  const { mutateAsync: markAllAsync, isPending: markAllPending } = useMarkAllAttendance();

  const [isSaving, setIsSaving] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [isAllPresent, setIsAllPresent] = useState(false);

  const saving = isSaving || savePending;
  const markingAll = isMarkingAll || markAllPending;

  useBreadcrumb([
    { label: "Attendance Management", url: "/staff/attendance" },
    { label: `${classArmName} Attendance`, url: "" },
  ]);

  const [open, setOpen] = React.useState(false);

  const handleSaveAttendance = async () => {
    const readySlots = slots.filter(slot => slot.attendanceId);
    const blockedSlots = slots.filter(slot => !slot.attendanceId);

    if (readySlots.length === 0) {
      toast({ title: "Please wait", description: "The attendance sheet is still being prepared", type: "error" });
      return;
    }

    setIsSaving(true);
    try {
      const results = await Promise.allSettled(
        readySlots.map(slot => saveAttendanceAsync({ attendanceId: slot.attendanceId as number, studentAttendanceList: slot.attendanceList })),
      );

      const failedSlots = readySlots.filter((_, index) => results[index].status === "rejected");
      const unsavedLabels = [...blockedSlots, ...failedSlots].map(slot => slot.label);

      if (unsavedLabels.length === 0) {
        toast({ title: "Attendance saved successfully", type: "success" });
      } else if (failedSlots.length === readySlots.length) {
        const firstFailure = results.find((result): result is PromiseRejectedResult => result.status === "rejected");
        toast({ title: "Failed to save attendance", description: getApiErrorReason(firstFailure?.reason), type: "error" });
      } else {
        toast({
          title: "Attendance partially saved",
          description: `Could not save: ${unsavedLabels.join(", ")}. The rest was saved successfully.`,
          type: "error",
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkAllAttendance = async (isPresent: boolean) => {
    setIsAllPresent(isPresent);
    slots.forEach(slot => slot.setAttendanceList(slot.students.map(student => ({ studentId: student.studentId, isPresent }))));

    setIsMarkingAll(true);
    try {
      await Promise.all(
        slots.map(slot =>
          markAllAsync({
            armId: Number(armId),
            date: format(date, "yyyy-MM-dd"),
            isPresent,
            ...(slot.session === "FULL_DAY" ? {} : { attendanceSession: slot.session }),
          }),
        ),
      );
      toast({ title: `All students marked as ${isPresent ? "Present" : "Absent"}`, type: "success" });
    } catch (error) {
      toast({ title: `Failed to mark all students ${isPresent ? "Present" : "Absent"}`, description: getApiErrorReason(error), type: "error" });
    } finally {
      setIsMarkingAll(false);
    }
  };

  const outline = "border-border-default bg-bg-default text-text-default flex h-10! items-center gap-2 rounded-xl border px-3.5";

  return (
    <div className="flex w-full flex-col gap-4 px-4 pt-6 md:px-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <PageTrail items={[{ label: "Attendance", href: "/staff/attendance" }, { label: classArmName }]} className="mb-1" />
          <h2 className="text-text-default line-clamp-1 text-2xl font-semibold tracking-tight capitalize md:text-3xl">{classArmName}</h2>
        </div>

        <div className="hide-scrollbar max-w-full overflow-x-auto">
          <div className="flex w-max items-center gap-2 md:w-auto">
            <Button onClick={() => router.push(`/staff/attendance/${classArmName.split(" ").join("-")}/${armId}/term-sheet`)} className={outline}>
              <ListCheck fill="var(--color-icon-default-muted)" className="size-3.5" />
              <span className="text-sm font-medium">See Term Sheet</span>
            </Button>

            <Select open={open} onOpenChange={setOpen} defaultValue="Today">
              <SelectTrigger className="border-border-default bg-bg-default h-10! w-fit rounded-xl border px-3.5 focus-visible:ring-0">
                <SelectValue>
                  <div className="flex items-center gap-2">
                    <Calendar fill="var(--color-icon-default-muted )" className="size-4" />
                    <span className="text-text-default text-sm font-medium"> {date ? format(date, "PP") : "Today"}</span>
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-border-default">
                <AttendanceCalendar
                  className="text-text-default"
                  mode="single"
                  selected={date}
                  onSelect={selected => {
                    const newDate = selected as Date;
                    setDate(newDate);
                    setOpen(false);
                  }}
                  disabled={[
                    { dayOfWeek: [0, 6] },
                    ...(activeTerm?.startDate ? [{ before: new Date(activeTerm.startDate) }] : []),
                    ...(activeTerm?.endDate ? [{ after: new Date(activeTerm.endDate) }] : []),
                  ]}
                />
              </SelectContent>
            </Select>

            <PermissionCheck permissionUtility={canManageAttendance}>
              <Button
                onClick={handleSaveAttendance}
                disabled={saving}
                className="flex h-10! items-center gap-2 rounded-xl bg-[#FFB8E8] px-4 text-[#1c1b29] hover:bg-[#ffa6e2]!"
              >
                {saving && <Spinner />}
                <span className="text-sm font-medium">Save</span>
              </Button>
            </PermissionCheck>
          </div>
        </div>
      </div>

      <div className="hide-scrollbar flex max-w-full gap-2 overflow-x-auto">
        <PermissionCheck permissionUtility={canManageAttendance}>
          <Button disabled={markingAll} onClick={() => handleMarkAllAttendance(true)} className={cn(outline, "shrink-0")}>
            {markingAll && isAllPresent ? <Spinner /> : <CheckIcon className="text-icon-default-muted size-4" />}
            <span className="text-sm font-medium">Mark All Present</span>
          </Button>
          <Button disabled={markingAll} onClick={() => handleMarkAllAttendance(false)} className={cn(outline, "shrink-0")}>
            {markingAll && !isAllPresent ? <Spinner /> : <XIcon className="text-icon-default-muted size-4" />}
            <span className="text-sm font-medium">Mark All Absent</span>
          </Button>
        </PermissionCheck>
      </div>
    </div>
  );
};
