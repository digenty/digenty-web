"use client";
import { AttendanceSession, StudentAttendance, Term } from "@/api/types";
import { PastelCard, PastelCards } from "@/components/PastelCard";
import { Clock, UserCheck, Users, UserX } from "lucide-react";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateAttendanceSheet, useGetAllAttendance, useGetArmAttendance } from "@/hooks/queryHooks/useAttendance";
import { useGetAttendanceSettingsByLevel } from "@/hooks/queryHooks/useAttendanceSettings";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { format, isValid, parseISO } from "date-fns";
import { usePathname, useSearchParams } from "next/navigation";
import { getDefaultTermDate, isDateInTerm } from "@/lib/term";
import { useEffect, useRef, useState } from "react";
import { AttendanceTable } from "./AttendanceTable";
import { ClassAttendanceHeader } from "./ClassAttendanceHeader";
import { ClassAttendanceWrapper } from "./ClassAttendanceWrapper";
import { toast } from "@/components/Toast";
import { getApiErrorReason } from "@/lib/apiError";

export type AttendanceMarkList = { studentId: number; isPresent: boolean }[];

export interface SessionSlot {
  session: AttendanceSession;
  label: string;
  attendanceId?: number;
  students: StudentAttendance[];
  isLoading: boolean;
  attendanceList: AttendanceMarkList;
  setAttendanceList: React.Dispatch<React.SetStateAction<AttendanceMarkList>>;
}

export const ClassAttendance = () => {
  const path = usePathname();
  const armId = path.split("/")[4] ?? "";
  const classArmName = path.split("/")[3] ?? "";

  const dateParam = useSearchParams().get("date");
  const dateFromUrl = dateParam && isValid(parseISO(dateParam)) ? parseISO(dateParam) : undefined;
  const [date, setDate] = useState<Date>(dateFromUrl ?? new Date());
  const [fullDayList, setFullDayList] = useState<AttendanceMarkList>([]);
  const [morningList, setMorningList] = useState<AttendanceMarkList>([]);
  const [afternoonList, setAfternoonList] = useState<AttendanceMarkList>([]);
  const [sessionAttendanceIds, setSessionAttendanceIds] = useState<Partial<Record<AttendanceSession, number>>>({});
  const user = useLoggedInUser();

  const { data: terms, isError: termsFailed } = useGetTerms(user?.schoolId);
  const currentTerm = terms?.data?.terms?.find((term: Term) => term.isActiveTerm);

  // Outside the term there is no register for today, so start on the closest school day that can have one.
  const currentTermId = currentTerm?.termId;
  useEffect(() => {
    if (!currentTerm || dateFromUrl) return;
    setDate(prev => (isDateInTerm(prev, currentTerm) ? prev : getDefaultTermDate(currentTerm)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTermId]);

  const { data: allAttendance, isError: classesFailed } = useGetAllAttendance(undefined, currentTerm?.termId);
  const levelId = allAttendance?.data?.levels
    ?.flatMap((level: { levelId: number; classArms: { armId: number }[] }) =>
      level.classArms.map(arm => ({ armId: arm.armId, levelId: level.levelId })),
    )
    .find((arm: { armId: number }) => arm.armId === Number(armId))?.levelId;

  const { data: attendanceSettings, isPending: isLoadingAttendanceSettings } = useGetAttendanceSettingsByLevel(levelId);
  const sessionsPerDay: 1 | 2 = attendanceSettings?.data?.sessionsPerDay ?? 1;
  const isTwoSession = sessionsPerDay === 2;
  const sessionsNeeded: AttendanceSession[] = isTwoSession ? ["MORNING", "AFTERNOON"] : ["FULL_DAY"];
  // Wait for the real sessions-per-day setting before provisioning sheets, otherwise this
  // fires once for the default of 1 session and again once the actual value loads, and the
  // second create conflicts (409) with the sheet the first call already created for that date.
  const settingsReady = !!levelId && !isLoadingAttendanceSettings;

  const { mutate: createSheet } = useCreateAttendanceSheet();
  const requestedSheetsRef = useRef<Set<string>>(new Set());

  // Reset local marks and known sheet ids whenever the date changes.
  useEffect(() => {
    setFullDayList([]);
    setMorningList([]);
    setAfternoonList([]);
    setSessionAttendanceIds({});
  }, [date]);

  // Make sure a register exists for the selected date, for every session this level takes.
  useEffect(() => {
    // The server refuses registers dated outside the term, so existing ones are only read there.
    if (!armId || !settingsReady || !isDateInTerm(date, currentTerm)) return;

    sessionsNeeded.forEach(session => {
      const requestKey = `${armId}|${format(date, "yyyy-MM-dd")}|${session}`;
      // Guard against React Strict Mode's dev-only double-invoke firing this create twice
      // in a row, which would otherwise self-collide with the record it just created.
      if (requestedSheetsRef.current.has(requestKey)) return;
      requestedSheetsRef.current.add(requestKey);

      createSheet(
        {
          armId: Number(armId),
          date: format(date, "yyyy-MM-dd"),
          ...(session === "FULL_DAY" ? {} : { attendanceSession: session }),
        },
        {
          onSuccess: data => {
            setSessionAttendanceIds(prev => ({ ...prev, [session]: data?.data?.id }));
          },
          onError: (error: Error) => {
            // The roster fetch below now returns the sheet's id directly (attendanceId on
            // GetAttendanceByArmDto), so a sheet that already exists isn't a real failure —
            // only surface genuinely unexpected errors here.
            const reason = getApiErrorReason(error);
            if (reason?.toLowerCase().includes("already exist")) return;
            toast({
              title: `Could not prepare the ${session === "FULL_DAY" ? "" : session.toLowerCase() + " "}attendance sheet`,
              description: reason,
              type: "error",
            });
          },
        },
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [armId, date, isTwoSession, settingsReady]);

  const {
    data: fullDayData,
    isLoading: isLoadingFullDay,
    isError: fullDayFailed,
  } = useGetArmAttendance({
    armId: Number(armId),
    limit: 200,
    page: 0,
    date: format(date, "yyyy-MM-dd"),
    enabled: settingsReady && !isTwoSession,
  });

  const {
    data: morningData,
    isLoading: isLoadingMorning,
    isError: morningFailed,
  } = useGetArmAttendance({
    armId: Number(armId),
    limit: 200,
    page: 0,
    date: format(date, "yyyy-MM-dd"),
    session: "MORNING",
    enabled: settingsReady && isTwoSession,
  });

  const {
    data: afternoonData,
    isLoading: isLoadingAfternoon,
    isError: afternoonFailed,
  } = useGetArmAttendance({
    armId: Number(armId),
    limit: 200,
    page: 0,
    date: format(date, "yyyy-MM-dd"),
    session: "AFTERNOON",
    enabled: settingsReady && isTwoSession,
  });

  // Any of these failing leaves the register without data, which would otherwise look like endless loading or an empty class.
  const loadFailed =
    (termsFailed && !terms) ||
    (classesFailed && !allAttendance) ||
    (isTwoSession ? (morningFailed && !morningData) || (afternoonFailed && !afternoonData) : fullDayFailed && !fullDayData);
  const isLoading = (!loadFailed && !settingsReady) || (isTwoSession ? isLoadingMorning || isLoadingAfternoon : isLoadingFullDay);

  const slots: SessionSlot[] = isTwoSession
    ? [
        {
          session: "MORNING",
          label: "Morning",
          attendanceId: morningData?.data?.attendanceId ?? sessionAttendanceIds.MORNING,
          students: morningData?.data?.studentsPresent ?? [],
          isLoading: isLoadingMorning,
          attendanceList: morningList,
          setAttendanceList: setMorningList,
        },
        {
          session: "AFTERNOON",
          label: "Afternoon",
          attendanceId: afternoonData?.data?.attendanceId ?? sessionAttendanceIds.AFTERNOON,
          students: afternoonData?.data?.studentsPresent ?? [],
          isLoading: isLoadingAfternoon,
          attendanceList: afternoonList,
          setAttendanceList: setAfternoonList,
        },
      ]
    : [
        {
          session: "FULL_DAY",
          label: "Attendance",
          attendanceId: fullDayData?.data?.attendanceId ?? sessionAttendanceIds.FULL_DAY,
          students: fullDayData?.data?.studentsPresent ?? [],
          isLoading: isLoadingFullDay,
          attendanceList: fullDayList,
          setAttendanceList: setFullDayList,
        },
      ];

  const primarySlot = slots[0];
  const markFor = (studentId: number) => {
    const record = primarySlot?.attendanceList.find(s => s.studentId === studentId);
    return record ? record.isPresent : primarySlot?.students.find(s => s.studentId === studentId)?.isPresent;
  };

  const roster = slots.find(slot => slot.students.length > 0)?.students ?? slots[0]?.students ?? [];
  const hasNoStudents = !isLoading && roster.length === 0;
  const presentCount = roster.filter(s => markFor(s.studentId) === true).length;
  const absentCount = roster.filter(s => markFor(s.studentId) === false).length;
  const unmarkedCount = roster.length - presentCount - absentCount;
  const sessionLabel = slots.length > 1 ? primarySlot.label : format(date, "EEE, d MMM");

  return (
    <ClassAttendanceWrapper armId={Number(armId)} isLoading={isLoading}>
      <div className="space-y-6">
        <ClassAttendanceHeader
          classArmName={classArmName.split("-").join(" ")}
          slots={slots}
          date={date}
          setDate={setDate}
          activeTerm={currentTerm}
        />

        {!isLoading && !loadFailed && !hasNoStudents && (
          <PastelCards className="px-4 md:px-8">
            <PastelCard tone="pink" title="Students" icon={<Users />} value={roster.length} footer="In this class" />
            <PastelCard tone="yellow" title="Present" icon={<UserCheck />} value={presentCount} footer={sessionLabel} />
            <PastelCard tone="blue" title="Absent" icon={<UserX />} value={absentCount} footer={sessionLabel} />
            <PastelCard tone="lilac" title="Not marked" icon={<Clock />} value={unmarkedCount} footer="Still to mark" />
          </PastelCards>
        )}

        <div className="px-4 pb-10 md:px-8">
          {isLoading && <Skeleton className="bg-bg-input-soft h-200 w-full" />}

          {!isLoading && loadFailed && (
            <div className="flex h-80 items-center justify-center">
              <ErrorComponent
                title="Couldn't load the register"
                description="Something went wrong while loading this class. Please try again."
                buttonText="Retry"
                retryFailed
              />
            </div>
          )}

          {!isLoading && !loadFailed && hasNoStudents && (
            <div className="flex h-80 items-center justify-center">
              <ErrorComponent
                title="No Students in this arm yet"
                description="No students have been added to this arm"
                buttonText="Add a student"
                url="/staff/student-and-parent-record/add-student"
              />
            </div>
          )}

          {!isLoading && !loadFailed && !hasNoStudents && <AttendanceTable roster={roster} slots={slots} />}
        </div>
      </div>
    </ClassAttendanceWrapper>
  );
};
