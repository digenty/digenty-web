"use client";
import { StudentTermAttendance, Term } from "@/api/types";
import { PastelCard, PastelCards } from "@/components/PastelCard";
import { CalendarCheck, ChartColumn, CircleAlert, Users } from "lucide-react";
import { DataTable } from "@/components/DataTable";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetTermSheet } from "@/hooks/queryHooks/useAttendance";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TermSheetCard } from "./TermSheetCard";
import { generateColumns } from "./TermSheetColumns";
import { TermSheetHeader } from "./TermSheetHeader";
import { ClassAttendanceWrapper } from "../ClassAttendanceWrapper";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { getApiErrorMessage } from "@/lib/apiError";
import { countSessionsTaken, getMarkedAttendance } from "@/lib/attendance";

export const TermSheet = () => {
  const path = usePathname();
  const router = useRouter();
  const classGroup = path.split("/")[3] ?? "";
  const armId = path.split("/")[4] ?? "";

  useBreadcrumb([
    { label: "Attendance Management", url: "/staff/attendance" },
    { label: "Class Attendance", url: "/staff/attendance" },
    { label: "Term Sheet", url: "" },
  ]);

  const [page, setPage] = useState(1);
  const [activeWeek, setActiveWeek] = useState<string | undefined>();
  const [activeStudent, setActiveStudent] = useState<number>();
  const [termSelected, setTermSelected] = useState<Term | null>(null);
  const [activeSession, setActveSesion] = useState<string | null>(null);

  const pageSize = 10;

  const { data, isPending, isError, error } = useGetTermSheet(Number(armId), termSelected?.termId);

  useEffect(() => {
    if (data) {
      setActiveWeek(data.data[0]?.weeks[0]?.week);
    }
  }, [data]);

  const termRows: StudentTermAttendance[] = data?.data ?? [];
  // Count only the sessions that were marked, as the class card does.
  const markedRows = termRows.map(getMarkedAttendance);
  const totalMarked = markedRows.reduce((sum, row) => sum + row.marked, 0);
  const totalPresent = markedRows.reduce((sum, row) => sum + row.present, 0);
  const averageAttendance = totalMarked ? (totalPresent / totalMarked) * 100 : 0;
  const belowThreshold = markedRows.filter(row => row.marked > 0 && row.percentage < 75).length;

  return (
    <ClassAttendanceWrapper armId={Number(armId)} isLoading={isPending}>
      {isError && (
        <div className="flex h-80 items-center justify-center pt-15">
          <ErrorComponent
            title="Couldn't load the class term sheet"
            description={getApiErrorMessage(error, "This is our problem, we are looking into it so as to serve you better")}
            buttonText="Retry"
            retryFailed
          />
        </div>
      )}
      {isPending && !isError && <Skeleton className="bg-bg-input-soft mx-4 mt-8 hidden h-100 w-full md:mx-8 md:block" />}

      {/* <div className="space-y-6"> */}
      <div className="md:pr-30">
        {!isError && data && (
          <TermSheetHeader
            classname={classGroup.replaceAll("-", " ")}
            termWeeks={data ? data?.data[0]?.weeks : []}
            activeWeek={activeWeek}
            setActiveWeek={setActiveWeek}
            termSelected={termSelected}
            activeSession={activeSession}
            setActiveSession={setActveSesion}
            setTermSelected={setTermSelected}
          />
        )}
      </div>

      {!isPending && !isError && data.data.length > 0 && (
        <PastelCards className="mt-4 px-4 md:px-8">
          <PastelCard tone="pink" title="Students" icon={<Users />} value={data.data.length} footer="In this class" />
          <PastelCard tone="yellow" title="Average attendance" icon={<ChartColumn />} value={`${averageAttendance.toFixed(0)}%`} footer="This term" />
          <PastelCard tone="blue" title="Sessions recorded" icon={<CalendarCheck />} value={countSessionsTaken(termRows)} footer="So far this term" />
          <PastelCard tone="lilac" title="Below 75%" icon={<CircleAlert />} value={belowThreshold} footer="Students to follow up" />
        </PastelCards>
      )}

      {!isPending && !isError && data.data.length === 0 && (
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent
            title="No Attendance record"
            description="No term sheet to display. Mark attendance to generate a term sheet"
            buttonText="Mark Attendance"
            onClick={() => router.back()}
          />
        </div>
      )}

      {!isPending && !isError && data.data.length > 0 && (
        <div className="mt-6 overflow-x-clip">
          <div className="hidden px-4 md:block md:px-8">
            <DataTable
              columns={generateColumns({ weeks: data.data[0].weeks, totalStudents: data.data.length })}
              data={data.data}
              totalCount={data.data.length}
              page={page}
              setCurrentPage={setPage}
              pageSize={pageSize}
              showPagination={false}
              fullBorder
              classNames={{
                table: "table-fixed w-max",
                tableWrapper: "w-screen pr-30",
              }}
            />
          </div>

          <div className="block space-y-3 px-4 md:hidden">
            {data.data.map((student: StudentTermAttendance) => {
              const days = student.weeks.find(wk => wk.week === activeWeek)?.days;
              return (
                <TermSheetCard
                  key={student.studentId}
                  student={student}
                  days={days}
                  activeStudent={activeStudent}
                  setActiveStudent={setActiveStudent}
                />
              );
            })}
          </div>
        </div>
      )}
      {/* </div> */}
    </ClassAttendanceWrapper>
  );
};
