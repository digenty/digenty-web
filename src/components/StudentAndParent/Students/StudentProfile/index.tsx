"use client";
import { formatPersonName, getYearDifference } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { DeleteBin, Edit, UserMinus, WarningIcon } from "@digenty/icons";
import { useEffect, useState } from "react";
import { BackLink } from "@/components/BackLink";
import { Avatar } from "../../../Avatar";
import { Button } from "../../../ui/button";
import { DialogDescription } from "../../../ui/dialog";

import { Modal } from "../../../Modal";
import { Checkbox } from "../../../ui/checkbox";
import StudentTabs from "./StudentTabs";
import { usePathname, useRouter } from "next/navigation";
import { useDeleteStudents, useGetStudent, useWithdrawStudents } from "@/hooks/queryHooks/useStudent";
import { Skeleton } from "../../../ui/skeleton";
import { Student } from "@/api/types";
import { useStudentStore } from "@/store/student";
import { toast } from "../../../Toast";
import { Spinner } from "../../../ui/spinner";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import StatusBadge from "@/components/StatusBadge";
import { Tooltip } from "@/components/Tooltip";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { getErrorStateProps, getApiErrorReason } from "@/lib/apiError";

const ProfileTile = ({ label, value, tone, capitalize }: { label: string; value: string; tone: string; capitalize?: boolean }) => (
  <div className={`${tone} min-w-0 rounded-2xl px-4 py-3 text-[#1c1b29]`}>
    <p className="text-xs">{label}</p>
    <p className={`mt-1 truncate text-lg font-semibold ${capitalize ? "capitalize" : ""}`}>{value}</p>
  </div>
);

export const StudentProfile = () => {
  const pathname = usePathname();
  const router = useRouter();
  const studentId = pathname.split("/")[4] ?? "";

  const {
    openWithdraw,
    setOpenWithdraw,
    openDelete,
    setOpenDelete,
    studentIdsToDelete,
    studentIdsToWithdraw,
    setStudentIdsToDelete,
    setStudentIdsToWithdraw,
  } = useStudentStore();

  const [isChecked, setIsChecked] = useState(false);

  const { data, isPending, isError, error } = useGetStudent(Number(studentId));
  const { mutate: withdrawStudents, isPending: withdrawing } = useWithdrawStudents(studentIdsToWithdraw);
  const { mutate: deleteStudents, isPending: deleting } = useDeleteStudents(studentIdsToDelete);

  useBreadcrumb([
    { label: "Student & Parent Record", url: "/staff/student-and-parent-record" },
    { label: "Students", url: "/staff/student-and-parent-record?tab=Students" },
    { label: "Student", url: "" },
  ]);

  const handleWithdrawal = () => {
    withdrawStudents(undefined, {
      onSuccess: data => {
        toast({
          title: "Successfully withdrawn student",
          description: data?.data?.message ?? data?.message,
          type: "success",
        });
        setOpenWithdraw(false);
      },
      onError: error => {
        toast({
          title: "Could not withdraw student",
          description: getApiErrorReason(error),
          type: "error",
        });
        setOpenWithdraw(false);
      },
    });
  };

  const studentName = formatPersonName(`${data?.data?.firstName ?? ""} ${data?.data?.lastName ?? ""}`).trim() || "student";

  const toggleDelete = (isOpen: boolean) => {
    setOpenDelete(isOpen);
    if (!isOpen) setIsChecked(false);
  };

  const handleDeletion = () => {
    deleteStudents(undefined, {
      onSuccess: data => {
        // One id was sent, but the backend can still answer 200 with that student in `failed`.
        const result = (data?.data ?? data) as { message?: string; failed?: { reason: string }[] };
        toggleDelete(false);
        if (result?.failed?.length) {
          toast({ title: "Could not delete student", description: result.failed[0].reason, type: "error" });
          return;
        }
        toast({ title: `Successfully deleted ${studentName}`, description: result?.message, type: "success" });
        router.push("/staff/student-and-parent-record?tab=Students");
      },
      onError: error => {
        toast({
          title: "Could not delete student",
          description: getApiErrorReason(error),
          type: "error",
        });
      },
    });
  };

  if (isError) {
    return (
      <div className="base:px-20.5 mb-5 space-y-8 px-4 py-4">
        <BackLink href="/staff/student-and-parent-record?tab=Students" />
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent title="Couldn't load student" {...getErrorStateProps(error)} />
        </div>
      </div>
    );
  }

  if (!data || isPending) {
    return (
      <div className="base:px-20.5 mb-5 space-y-8 px-4 py-4">
        <div className="md:hidden">
          <BackLink href="/staff/student-and-parent-record?tab=Students" />
        </div>
        <div className="flex items-center justify-between gap-12">
          <div className="flex items-center gap-6">
            <Skeleton className="bg-bg-input-soft size-12 rounded-full md:size-26.5" />
            <Skeleton className="bg-bg-input-soft h-20 w-45 rounded-md" />
          </div>
          <Skeleton className="bg-bg-input-soft h-10 w-100 rounded-md" />
        </div>
        <Skeleton className="bg-bg-input-soft h-10 w-100 rounded-md" />
        <Skeleton className="bg-bg-input-soft h-140 w-full rounded-md" />
      </div>
    );
  }

  const student: Student = data?.data;

  return (
    <div className="base:px-20.5 mb-5 px-4 py-4">
      <Link
        href="/staff/student-and-parent-record?tab=Students"
        className="text-text-muted hover:text-text-default flex w-fit items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-3.5" /> Student Records
      </Link>
      <div>
        <div className="mt-1 mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">Student Profile</h2>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => {
                setStudentIdsToWithdraw([student.id]);
                setOpenWithdraw(true);
              }}
              className="bg-bg-state-secondary border-border-darker text-text-default h-10 gap-2 rounded-xl border px-4 text-sm font-medium"
            >
              {withdrawing ? <Spinner /> : <UserMinus fill="var(--color-icon-default-subtle)" className="size-4" />}
              Withdraw
            </Button>

            <Button
              onClick={() => {
                setStudentIdsToDelete([student.id]);
                setOpenDelete(true);
              }}
              className="bg-bg-state-secondary border-border-darker text-text-destructive h-10 gap-2 rounded-xl border px-4 text-sm font-medium"
            >
              {deleting ? <Spinner /> : <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />}
              Delete
            </Button>

            <Button
              onClick={() => router.push(`/staff/student-and-parent-record/students/${student.id}/edit`)}
              className="h-10 gap-2 rounded-xl bg-[#FFB8E8] px-4 text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]!"
            >
              <Edit fill="#1c1b29" className="size-4" /> Edit profile
            </Button>
          </div>
        </div>

        {/* Identity card */}
        <div className="border-border-default bg-bg-default shadow-light mb-6 flex flex-col gap-5 rounded-2xl border p-5 md:p-6 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4 md:gap-5">
            {student.image ? (
              <Avatar className="size-16 md:size-24" url={student.image} />
            ) : (
              <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#FFD9F2] text-xl font-semibold text-[#9b1c6e] md:size-24 md:text-3xl">
                {`${student.firstName?.[0] ?? ""}${student.lastName?.[0] ?? ""}`.toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-text-default text-xl font-semibold md:text-2xl">
                  {formatPersonName(`${student.firstName} ${student.lastName}`)}
                </h3>
                <StatusBadge status={student.studentStatus} />
                {student.class && (
                  <span className="bg-bg-basic-blue-subtle text-bg-basic-blue-strong rounded-full px-2.5 py-0.5 text-xs font-medium">
                    {student.class} {student.arm}
                  </span>
                )}
                {student.tags.slice(0, 2).map((tag, index) => tag && <StatusBadge key={`${tag}-${index}`} status={tag} />)}
              </div>
              <p className="text-text-muted mt-1 text-sm">
                {student.admissionNumber ?? "--"}
                {student.branch ? ` · ${student.branch}` : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:w-135 lg:grid-cols-4">
            <ProfileTile tone="bg-[#FFE4F5]" label="Age" value={student.dateOfBirth ? `${getYearDifference(student.dateOfBirth)} yrs` : "--"} />
            <ProfileTile tone="bg-[#FFF3C9]" label="Gender" value={student.gender ? student.gender.toLowerCase() : "--"} capitalize />
            <ProfileTile
              tone="bg-[#E1ECFF]"
              label="Boarding"
              value={student.boardingStatus ? student.boardingStatus.toLowerCase() : "--"}
              capitalize
            />
            <ProfileTile tone="bg-[#EBE3FF]" label="Joined" value={student.joinedSchoolSession || "--"} />
          </div>
        </div>

        {/* Withdraw open modal  */}

        <Modal
          open={openWithdraw}
          className="block"
          setOpen={setOpenWithdraw}
          title="Withdraw Student?"
          ActionButton={
            <Button
              onClick={() => handleWithdrawal()}
              className={"bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover! h-7 rounded-md text-sm font-medium"}
            >
              {withdrawing && <Spinner className="text-text-white-default" />}
              Withdraw Student
            </Button>
          }
        >
          <div className="space-y-5 px-6 py-5">
            <DialogDescription className="text-text-subtle text-sm font-normal">
              Are you sure you want to withdraw <span className="text-text-default font-medium">{studentName}</span>?
            </DialogDescription>
            <div className="bg-bg-basic-orange-subtle shadow-light border-border-default text-text-subtle rounded-sm border px-2.5 py-2.5 text-sm font-normal">
              <p>
                Once withdrawn, the profile will remain in the system, but the student will no longer appear in active classes or reports. You can
                re-enroll the student later if needed.
              </p>
            </div>
          </div>
        </Modal>

        {/* Delete open modal */}
        <Modal
          open={openDelete}
          setOpen={toggleDelete}
          title="Delete Student?"
          className="block"
          ActionButton={
            <Button
              disabled={!isChecked || deleting}
              onClick={() => handleDeletion()}
              className={`hover:bg-bg-state-destructive-hover! h-7 rounded-md text-sm font-medium ${
                isChecked ? "bg-bg-state-destructive text-text-white-default" : "bg-bg-state-soft text-text-subtle"
              }`}
            >
              {deleting && <Spinner className="text-text-white-default" />}
              Delete Student
            </Button>
          }
        >
          <div className="space-y-5 px-6 py-5">
            <DialogDescription className="text-text-subtle text-sm font-normal">
              Are you sure you want to permanently delete <span className="text-text-default font-medium">{studentName}</span>’s profile? This action
              cannot be undone.
            </DialogDescription>

            <div className="bg-bg-basic-orange-subtle border-border-default text-text-subtle shadow-light flex items-center gap-3 rounded-sm border px-2.5 py-2.5 text-sm font-normal">
              <WarningIcon />
              <p>The student will be removed from every list and their class. Their scores, report cards and invoices are kept in your records.</p>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox id="terms" checked={isChecked} onCheckedChange={(checked: boolean) => setIsChecked(checked)} />
              <label htmlFor="terms" className="text-text-subtle text-sm font-normal">
                I understand that deleting this student is permanent and cannot be undone.
              </label>
            </div>
          </div>
        </Modal>
      </div>

      <StudentTabs student={student} />
    </div>
  );
};
