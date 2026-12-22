"use client";
import { BackButton } from "@/components/BackButton";
import { BookOpen, CircleAlert, CircleCheck, Clock } from "lucide-react";
import { DataTable } from "@/components/DataTable";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { getErrorStateProps } from "@/lib/apiError";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetClassTeachersInClass } from "@/hooks/queryHooks/useClass";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useClassesStore } from "@/store/classes";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ClassPermissionWrapper } from "../ClassPermissionWrapper";
import { PastelCard, PastelCards } from "@/components/PastelCard";
import { ClassOverviewCard } from "./ClassOverviewCard";
import { ClassOverviewHeader } from "./ClassOverviewHeader";
import { columns } from "./Columns";
import { NotifyTeacher } from "./NotifyTeacher";

export interface Subject {
  subjectId: number;
  subjectName: string;
  subjectTeacherName: string;
  status: "IN_PROGRESS" | "NOT_SUBMITTED" | "SUBMITTED" | "REQUESTED_EDIT_ACCESS";
}

export const ClassOverview = () => {
  useBreadcrumb([
    { label: "Classes and Subjects", url: "/staff/classes-and-subjects" },
    { label: "My Classes", url: "/staff/classes-and-subjects?tab=classes" },
    { label: "My Class", url: "" },
  ]);

  const { openNotifyTeacher } = useClassesStore();
  const pathname = usePathname();
  const armId = pathname.split("/")[5];
  const searchParams = useSearchParams();
  const classArmName = searchParams.get("classArmName")?.replaceAll("-", " ") || "";

  const [page, setPage] = useState(1);

  const { data, isFetching, isError, error } = useGetClassTeachersInClass(Number(armId));
  const pageSize = data?.data?.pageable?.pageSize;

  const classTeachersData = data?.data?.data?.subjectReportResponseDtoList ?? [];

  const countStatus = (...statuses: Subject["status"][]) => classTeachersData.filter((s: Subject) => statuses.includes(s.status)).length;

  return (
    <ClassPermissionWrapper armId={Number(armId)} isLoading={isFetching}>
      <div className="space-y-6 px-4 py-6 md:px-8">
        {openNotifyTeacher && <NotifyTeacher />}
        <div className="md:hidden">
          <BackButton />
        </div>
        <ClassOverviewHeader classArmName={classArmName} classId={data?.data?.data?.classId} />

        {!isError && (
          <PastelCards>
            <PastelCard
              tone="pink"
              title="Subjects"
              icon={<BookOpen />}
              value={classTeachersData.length}
              loading={isFetching}
              footer="In this class"
            />
            <PastelCard
              tone="yellow"
              title="Submitted"
              icon={<CircleCheck />}
              value={countStatus("SUBMITTED")}
              loading={isFetching}
              footer="Reports in"
            />
            <PastelCard
              tone="blue"
              title="In progress"
              icon={<Clock />}
              value={countStatus("IN_PROGRESS")}
              loading={isFetching}
              footer="Being entered"
            />
            <PastelCard
              tone="lilac"
              title="Not submitted"
              icon={<CircleAlert />}
              value={countStatus("NOT_SUBMITTED", "REQUESTED_EDIT_ACCESS")}
              loading={isFetching}
              footer="Needs attention"
            />
          </PastelCards>
        )}

        {isFetching && <Skeleton className="bg-bg-input-soft mt-4 h-100 w-full" />}

        {isError && (
          <div className="flex h-80 items-center justify-center">
            <ErrorComponent title="Could not get Class Subjects" {...getErrorStateProps(error)} />
          </div>
        )}

        {!isFetching && !isError && classTeachersData.length === 0 && (
          <div className="flex h-80 items-center justify-center">
            {/* TODO: Link this button to creating subjects page */}
            <ErrorComponent title="No Subjects" description="No subjects for this class yet" buttonText="Assign subjects to class" url="" />
          </div>
        )}

        <div className="">
          {!isFetching && !isError && classTeachersData.length > 0 && (
            <>
              <div className="border-border-default bg-bg-default shadow-light hidden rounded-2xl border p-5 md:block">
                <DataTable
                  columns={columns(Number(data?.data?.data?.classId))}
                  data={classTeachersData}
                  totalCount={classTeachersData?.length}
                  page={page}
                  setCurrentPage={setPage}
                  pageSize={pageSize}
                  showPagination={false}
                  headerBg
                  classNames={{ tableWrapper: "rounded-xl", tableHeadCell: "h-11", tableBodyCell: "py-3" }}
                />
              </div>

              <div className="flex flex-col gap-4 md:hidden">
                {classTeachersData?.map((subject: Subject) => (
                  <ClassOverviewCard key={subject.subjectId} subject={subject} classId={Number(armId)} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </ClassPermissionWrapper>
  );
};
