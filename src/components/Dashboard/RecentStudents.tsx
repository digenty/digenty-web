"use client";

import { ErrorComponent } from "../Error/ErrorComponent";
import { getErrorStateProps } from "@/lib/apiError";
import { Student } from "@/api/types";
import { useGetStudents } from "@/hooks/queryHooks/useStudent";
import { formatPersonName, toTitleCase } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { Avatar } from "../Avatar";
import { Skeleton } from "../ui/skeleton";

const LIMIT = 5;

export const RecentStudents = ({ branchId }: { branchId: number | null }) => {
  const router = useRouter();
  const { data, isLoading, isError, error } = useGetStudents({ limit: LIMIT, branchId: branchId ?? undefined });
  const students: Student[] = (data?.pages[0]?.content ?? []).filter(Boolean).slice(0, LIMIT);

  return (
    <div className="border-border-default bg-bg-default shadow-light rounded-2xl border">
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h3 className="text-text-default text-base font-medium">Students</h3>
        <button
          type="button"
          onClick={() => router.push("/staff/student-and-parent-record")}
          className="text-text-muted hover:text-text-default cursor-pointer text-xs"
        >
          View all
        </button>
      </div>

      <div className="overflow-x-auto px-3 pb-3">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="bg-bg-input-soft text-text-muted text-left text-xs">
              <th className="rounded-l-lg px-3 py-2.5 font-medium">Name</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
              <th className="px-3 py-2.5 font-medium">Email address</th>
              <th className="rounded-r-lg px-3 py-2.5 font-medium">Class</th>
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              Array.from({ length: LIMIT }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={4} className="px-3 py-3">
                    <Skeleton className="bg-bg-input-soft h-9 w-full rounded-md" />
                  </td>
                </tr>
              ))}

            {isError && (
              <tr>
                <td colSpan={4} className="px-3 py-8">
                  <ErrorComponent title="Couldn't load students" {...getErrorStateProps(error, "Something went wrong while loading the students.")} />
                </td>
              </tr>
            )}

            {!isLoading && !isError && students.length === 0 && (
              <tr>
                <td colSpan={4} className="text-text-muted px-3 py-10 text-center text-sm">
                  No students yet
                </td>
              </tr>
            )}

            {students.map(student => (
              <tr
                key={student.id}
                onClick={() => router.push(`/staff/student-and-parent-record/students/${student.id}`)}
                className="border-border-default hover:bg-bg-input-soft/60 cursor-pointer border-b last:border-b-0"
              >
                <td className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-9" url={student.image ?? ""} />
                    <div className="min-w-0">
                      <p className="text-text-default truncate font-medium">{formatPersonName(`${student.firstName} ${student.lastName}`)}</p>
                      <p className="text-text-muted truncate text-xs">{student.admissionNumber}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <span className="bg-bg-basic-green-subtle text-text-default inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs">
                    <span className="bg-bg-basic-green-accent size-1.5 rounded-full" />
                    {toTitleCase(student.studentStatus ?? "")}
                  </span>
                </td>
                <td className="text-text-subtle max-w-48 truncate px-3 py-3">{student.email || "—"}</td>
                <td className="px-3 py-3">
                  <span className="bg-bg-basic-purple-subtle text-text-default rounded-md px-2 py-0.5 text-xs">
                    {student.class}
                    {student.arm ? ` ${student.arm}` : ""}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
