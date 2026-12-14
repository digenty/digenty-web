"use client";
import { BackLink } from "@/components/BackLink";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { Modal } from "@/components/Modal";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DialogDescription } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useDeleteStudents, useGetPossibleDuplicates } from "@/hooks/queryHooks/useStudent";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { getApiErrorReason, getErrorStateProps } from "@/lib/apiError";
import {
  createdAgo,
  DELETE_BATCH_LIMIT,
  hasHistory,
  DeleteStudentsResult,
  PossibleDuplicateGroup,
  StudentMatch,
  studentFullName,
  studentPath,
  studentPlacement,
  suggestStudentToKeep,
} from "@/lib/studentDuplicates";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const Badge = ({ active, children }: { active: boolean; children: React.ReactNode }) => (
  <span
    className={cn(
      "rounded-md border px-1.5 py-0.5 text-xs font-medium",
      active
        ? "bg-bg-basic-emerald-subtle border-bg-basic-emerald-accent text-text-default"
        : "bg-bg-state-soft border-border-default text-text-muted",
    )}
  >
    {children}
  </span>
);

const formatDob = (dob: string | null) => {
  if (!dob) return "No date of birth";
  const date = new Date(dob);
  return Number.isNaN(date.getTime()) ? dob : format(date, "d MMM yyyy");
};

// Pre-select every row except the one to keep.
const preselect = (groups: PossibleDuplicateGroup[]) => {
  const ids = new Set<number>();
  for (const group of groups) {
    const keep = suggestStudentToKeep(group.students);
    group.students.forEach(s => s.studentId !== keep?.studentId && ids.add(s.studentId));
  }
  return ids;
};

export const PossibleDuplicates = () => {
  useBreadcrumb([
    { label: "Student & Parent Record", url: "/staff/student-and-parent-record" },
    { label: "Students", url: "/staff/student-and-parent-record?tab=Students" },
    { label: "Possible duplicates", url: "" },
  ]);

  const { data: allGroups, isPending, isError, error, refetch, isFetching } = useGetPossibleDuplicates();
  const groupKey = (g: PossibleDuplicateGroup) => `${g.name}|${g.students.map(s => s.studentId).join(",")}`;
  const groups = useMemo(() => allGroups?.filter(g => !dismissed.has(groupKey(g))), [allGroups, dismissed]);
  const { mutateAsync: deleteStudents, isPending: deleting } = useDeleteStudents([]);

  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  // "These are different children": hidden for this visit only, there is no backend call for it.
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [failures, setFailures] = useState<{ student: StudentMatch | undefined; studentId: number; reason: string }[]>([]);

  // Every (re)load starts from the suggestion again; rows that were deleted drop out of the list on their own.
  useEffect(() => {
    if (groups) setSelected(preselect(groups));
  }, [groups]);

  const byId = useMemo(() => new Map((groups ?? []).flatMap(g => g.students).map(s => [s.studentId, s])), [groups]);

  // Deleting every member of a group would remove the child altogether, so at least one must stay.
  const emptiedGroups = (groups ?? []).filter(g => g.students.every(s => selected.has(s.studentId)));
  const selectedIds = [...selected].filter(id => byId.has(id));
  const withHistory = selectedIds.map(id => byId.get(id)!).filter(hasHistory);

  const toggle = (id: number, checked: boolean) =>
    setSelected(prev => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });

  const handleDelete = async () => {
    const results: DeleteStudentsResult[] = [];
    try {
      for (let i = 0; i < selectedIds.length; i += DELETE_BATCH_LIMIT) {
        const res = await deleteStudents(selectedIds.slice(i, i + DELETE_BATCH_LIMIT));
        results.push((res?.data ?? res) as DeleteStudentsResult);
      }
    } catch (err) {
      toast({ title: "Could not delete selected students", description: getApiErrorReason(err), type: "error" });
    }

    setConfirmOpen(false);
    if (results.length === 0) return;

    const failed = results.flatMap(r => r.failed ?? []);
    setFailures(failed.map(f => ({ ...f, student: byId.get(f.studentId) })));
    toast({
      title: failed.length ? "Some students could not be deleted" : "Successfully deleted students",
      description: results
        .map(r => r.message)
        .filter(Boolean)
        .join(" "),
      type: failed.length ? "warning" : "success",
    });
    // useDeleteStudents already invalidated the list; this reloads it so the cards reflect what is left.
    refetch();
  };

  return (
    <div className="space-y-6 p-4 md:px-8 md:py-6">
      <Modal
        open={confirmOpen}
        setOpen={open => !deleting && setConfirmOpen(open)}
        title="Delete selected students?"
        className="block"
        ActionButton={
          <Button
            disabled={deleting}
            onClick={handleDelete}
            className="bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover! h-7 rounded-md text-sm font-medium"
          >
            {deleting && <Spinner className="text-text-white-default" />}
            Delete {selectedIds.length} student{selectedIds.length !== 1 && "s"}
          </Button>
        }
      >
        <div className="space-y-4 px-6 py-5">
          <DialogDescription className="text-text-subtle text-sm font-normal">
            Delete hides these students from every list and search, ends their class placement and frees their admission numbers.
          </DialogDescription>
          {withHistory.length > 0 && (
            <div className="bg-bg-basic-orange-subtle border-border-default text-text-subtle rounded-sm border px-2.5 py-2.5 text-sm font-normal">
              <p className="text-text-default font-medium">
                {withHistory.length === 1 ? "This copy has" : "These copies have"} records that will be hidden, not moved to the copy you keep:
              </p>
              <ul className="mt-1 list-disc pl-5">
                {withHistory.map(s => (
                  <li key={s.studentId}>
                    {studentFullName(s)} ({s.admissionNumber ?? "no admission number"}):{" "}
                    {[s.hasPayments && "payments", s.hasInvoices && "invoices", s.hasScores && "scores"].filter(Boolean).join(", ")}
                  </li>
                ))}
              </ul>
              <p className="mt-1">Usually the right answer is to keep that copy instead.</p>
            </div>
          )}
          <div className="bg-bg-basic-orange-subtle border-border-default text-text-subtle rounded-sm border px-2.5 py-2.5 text-sm font-normal">
            Their scores, invoices, payments and parent links stay on the deleted record. They are <strong>not</strong> moved to the copy you keep.
            Withdraw is different: it keeps the student in lists with the status Withdrawn.
          </div>
        </div>
      </Modal>

      <div className="space-y-2">
        <BackLink href="/staff/student-and-parent-record?tab=Students" />
        <h1 className="text-text-default text-lg font-semibold">Possible duplicates</h1>
        <p className="text-text-subtle text-sm">
          Students who share a first and last name. The copy to keep is not selected: we suggest the one with payments, then invoices, then scores,
          then the most parents, otherwise the oldest. Twins or children with a common name can appear here too; the decision is yours.
        </p>
      </div>

      {failures.length > 0 && (
        <div className="bg-bg-basic-orange-subtle border-border-default rounded-md border p-3 text-sm">
          <p className="text-text-default font-medium">These students could not be deleted</p>
          <ul className="text-text-subtle mt-1 list-disc pl-5">
            {failures.map(f => (
              <li key={f.studentId}>
                {f.student ? `${studentFullName(f.student)} (${f.student.admissionNumber ?? "no admission number"})` : `Student ${f.studentId}`}:{" "}
                {f.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {isPending ? (
        <div className="space-y-4">
          <Skeleton className="bg-bg-input-soft h-40 w-full" />
          <Skeleton className="bg-bg-input-soft h-40 w-full" />
        </div>
      ) : isError ? (
        <ErrorComponent title="Could not get possible duplicates" {...getErrorStateProps(error)} />
      ) : !groups || groups.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-text-default text-base font-medium">Nothing to clean up</p>
          <p className="text-text-muted text-sm">No students share the same name.</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {groups.map(group => {
              const emptied = emptiedGroups.includes(group);
              return (
                <section key={`${group.name}-${group.students[0]?.studentId}`} className="border-border-default bg-bg-card rounded-lg border">
                  <header className="border-border-default bg-bg-card-subtle flex items-center justify-between rounded-t-lg border-b px-4 py-2.5">
                    <h2 className="text-text-default text-sm font-semibold">{group.name}</h2>
                    <div className="flex items-center gap-3">
                      <span className="text-text-muted text-xs">{group.students.length} students</span>
                      <Button
                        type="button"
                        onClick={() => setDismissed(prev => new Set(prev).add(groupKey(group)))}
                        className="bg-bg-state-soft text-text-subtle hover:bg-bg-state-soft-hover! h-6 px-2 text-xs font-medium"
                      >
                        These are different children
                      </Button>
                    </div>
                  </header>
                  <ul className="divide-border-default divide-y">
                    {group.students.map(student => {
                      const keep = !selected.has(student.studentId);
                      return (
                        <li key={student.studentId} className="flex flex-wrap items-center gap-3 px-4 py-3">
                          <Checkbox
                            id={`dup-${student.studentId}`}
                            checked={selected.has(student.studentId)}
                            onCheckedChange={(checked: boolean) => toggle(student.studentId, checked)}
                            aria-label={`Delete ${studentFullName(student)} (${student.admissionNumber ?? "no admission number"})`}
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="text-text-default text-sm font-medium">
                              {student.admissionNumber ?? "No admission number"}
                              {keep && <span className="text-text-success ml-2 text-xs font-medium">Keep</span>}
                            </p>
                            <p className="text-text-subtle text-xs">
                              {studentPlacement(student)} · {formatDob(student.dateOfBirth)} · Created {createdAgo(student.createdAt)}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              <Badge active={student.hasScores}>Scores</Badge>
                              <Badge active={student.hasInvoices}>Invoices</Badge>
                              <Badge active={student.hasPayments}>Payments</Badge>
                              <Badge active={student.parentLinks > 0}>
                                {student.parentLinks} parent{student.parentLinks !== 1 && "s"}
                              </Badge>
                            </div>
                          </div>
                          <Link href={studentPath(student.studentId)} target="_blank" className="text-text-informative text-xs font-medium underline">
                            Open
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  {emptied && <p className="text-text-destructive px-4 pb-3 text-xs">Keep at least one copy of {group.name}.</p>}
                </section>
              );
            })}
          </div>

          <div className="border-border-default bg-bg-default sticky bottom-0 flex items-center justify-between border-t py-3">
            <span className="text-text-subtle text-sm">{selectedIds.length} selected</span>
            <Button
              disabled={selectedIds.length === 0 || emptiedGroups.length > 0 || deleting || isFetching}
              onClick={() => setConfirmOpen(true)}
              className="bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover! h-8 rounded-md px-3 text-sm font-medium"
            >
              Delete selected
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
