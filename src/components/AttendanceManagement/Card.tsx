"use client";
import { ArrowOpenRight, NumStudentIcon, TimeFill } from "@digenty/icons";
import { cn, formatRelativeDate } from "@/lib/utils";
import { useRouter } from "next/navigation";

import { Button } from "../ui/button";
import { useCreateAttendanceSheet, useGetTermSheet } from "@/hooks/queryHooks/useAttendance";
import { StudentTermAttendance, Term } from "@/api/types";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { getTermPhase, isDateInTerm } from "@/lib/term";
import { useGetAttendanceSettingsByLevel } from "@/hooks/queryHooks/useAttendanceSettings";
import { toast } from "../Toast";
import { Spinner } from "../ui/spinner";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageAttendance } from "@/lib/permissions/attendance";
import { getApiErrorReason } from "@/lib/apiError";

interface CardProps {
  classname: string;
  totalStudents: string;
  teacherName: string;
  lastUpdate: Date | null;
  attendancePercentage: number;
  viewLabel?: string;
  armId: number;
  levelId?: number;
}

/** Counts how many students were present / absent on the latest day of the term sheet that has any attendance marked. */
const getLatestDayCounts = (students?: StudentTermAttendance[]) => {
  if (!students?.length) return undefined;

  const marksByDate = new Map<string, (boolean | null)[][]>();
  students.forEach(student =>
    student.weeks.forEach(week =>
      week.days.forEach(day => {
        const marks = day.sessions.map(session => session.isPresent);
        if (marks.every(mark => mark === null)) return;
        const list = marksByDate.get(day.date) ?? [];
        list.push(marks);
        marksByDate.set(day.date, list);
      }),
    ),
  );

  const latest = [...marksByDate.keys()].sort().pop();
  if (!latest) return undefined;

  const marks = marksByDate.get(latest) ?? [];
  const present = marks.filter(day => day.some(mark => mark === true)).length;
  const absent = marks.filter(day => !day.some(mark => mark === true) && day.some(mark => mark === false)).length;
  return { present, absent, date: latest };
};

export function Card({ classname, totalStudents, teacherName, lastUpdate, attendancePercentage, viewLabel = "Open", armId, levelId }: CardProps) {
  const router = useRouter();
  const { mutate, isPending } = useCreateAttendanceSheet();
  const { data: attendanceSettings } = useGetAttendanceSettingsByLevel(levelId);
  const sessionsPerDay: 1 | 2 = attendanceSettings?.data?.sessionsPerDay ?? 1;

  const { schoolId } = useLoggedInUser();
  const { data: terms } = useGetTerms(schoolId);
  const activeTerm: Term | undefined = terms?.data?.terms?.find((term: Term) => term.isActiveTerm);

  const taken = Boolean(lastUpdate);
  // Present / absent come from the term sheet: the most recent day that has any mark, counted per student.
  const { data: termSheet } = useGetTermSheet(armId, undefined, taken);
  const dayCounts = getLatestDayCounts(termSheet?.data);
  const present = dayCounts?.present;
  const absent = dayCounts?.absent;

  const openSheet = () => {
    // Today is outside the term, so the server won't start a new register. Open the last one that was taken instead.
    if (!isDateInTerm(new Date(), activeTerm)) {
      if (dayCounts?.date) {
        router.push(`/staff/attendance/${classname.split(" ").join("-")}/${armId}/attendance-sheet/view?date=${dayCounts.date.slice(0, 10)}`);
      } else {
        toast({
          title: getTermPhase(activeTerm) === "ended" ? "This term has ended" : "This term hasn't started",
          description: "No attendance was taken for this class, so there is no register to open.",
          type: "warning",
        });
      }
      return;
    }

    mutate(
      {
        armId,
        ...(sessionsPerDay === 2 ? { attendanceSession: "MORNING" as const } : {}),
      },
      {
        onError: error => {
          toast({
            title: "Could not create or update attendance sheet",
            description: getApiErrorReason(error),
            type: "error",
          });
        },
        onSuccess: data => {
          toast({
            title: "Getting the sheet ready....",
            type: "success",
          });

          router.push(`/staff/attendance/${classname.split(" ").join("-")}/${armId}/attendance-sheet/${data.data.id}`);
        },
      },
    );
  };

  const viewTermSheet = () => {
    router.push(`/staff/attendance/${classname.split(" ").join("-")}/${armId}/term-sheet`);
  };

  const relativeUpdate = lastUpdate ? formatRelativeDate(lastUpdate) : null;

  const updateStyles =
    relativeUpdate === "Today"
      ? "bg-bg-badge-green text-bg-basic-green-strong"
      : relativeUpdate === "Yesterday"
        ? "bg-bg-badge-orange text-bg-basic-orange-strong"
        : "bg-bg-badge-default text-text-muted";

  const updateIconColor =
    relativeUpdate === "Today"
      ? "var(--color-bg-basic-green-strong)"
      : relativeUpdate === "Yesterday"
        ? "var(--color-bg-basic-orange-strong)"
        : "var(--color-text-muted)";

  return (
    <li
      className={cn(
        "bg-bg-default shadow-light flex flex-col gap-4 rounded-2xl border p-4 md:p-5",
        taken ? "border-border-default" : "border-[#FFB8E8] ring-1 ring-[#FFB8E8]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-text-default truncate text-lg font-semibold">{classname}</p>
          <p className="text-text-muted mt-1 truncate text-sm">{teacherName || "No class teacher assigned"}</p>
        </div>
        <span className="bg-bg-state-soft text-text-muted flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs">
          <NumStudentIcon fill="var(--color-icon-default-muted)" /> {totalStudents} student{totalStudents !== "1" && "s"}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className={`${updateStyles} flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium`}>
          <TimeFill fill={updateIconColor} /> {relativeUpdate ? `Last updated ${relativeUpdate}` : "Not taken yet"}
        </p>
        {taken && <span className="text-text-default text-2xl font-semibold">{attendancePercentage.toFixed(0)}%</span>}
      </div>

      <div className="bg-bg-state-soft h-2 w-full overflow-hidden rounded-full">
        {taken && <div className="h-full rounded-full bg-[#FCD366]" style={{ width: `${Math.min(100, attendancePercentage)}%` }} />}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-[#FFF3C9] px-3 py-2 text-[#1c1b29]">
          <p className="text-xs">Present</p>
          <p className="text-lg font-semibold">{present ?? "—"}</p>
        </div>
        <div className="rounded-xl bg-[#FDE4E4] px-3 py-2 text-[#1c1b29]">
          <p className="text-xs">Absent</p>
          <p className="text-lg font-semibold">{absent ?? "—"}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <PermissionCheck permissionUtility={canManageAttendance}>
          <Button
            onClick={openSheet}
            className={cn(
              "flex h-10 flex-1 items-center justify-center gap-2 rounded-xl p-2",
              taken ? "border-border-darker bg-bg-state-secondary text-text-default border" : "bg-[#FFB8E8] text-[#1c1b29] hover:bg-[#ffa6e2]!",
            )}
          >
            {isPending && <Spinner />}
            <span className="text-sm font-medium">{taken ? viewLabel : "Take attendance"}</span>
            <ArrowOpenRight fill={taken ? "var(--color-icon-default-muted)" : "#1c1b29"} className="size-3" />
          </Button>
        </PermissionCheck>

        <Button
          onClick={viewTermSheet}
          className="border-border-darker bg-bg-state-secondary text-text-default flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border p-2"
        >
          <span className="text-sm font-medium">View report</span>
        </Button>
      </div>
    </li>
  );
}
