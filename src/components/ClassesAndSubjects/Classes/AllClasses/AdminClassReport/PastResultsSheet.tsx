"use client";

import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { StudentResult } from "@/components/StudentResult";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetStudentReport, useGetStudentResultHistory } from "@/hooks/queryHooks/useStudent";
import { getErrorStateProps } from "@/lib/apiError";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";

type PastResultsStudent = { id: number; name: string };

/**
 * Read-only record of one student's results in earlier sessions, opened from the class report.
 * The list of sessions and terms comes from the student's result history (`GET /report-card/student/{id}/history`),
 * and each term carries the arm the student was in back then.
 */
export const PastResultsSheet = ({
  open,
  setOpen,
  students,
  defaultStudentId,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  students: PastResultsStudent[];
  defaultStudentId?: number;
}) => {
  const [studentId, setStudentId] = useState<number | null>(defaultStudentId ?? null);
  const [sessionName, setSessionName] = useState<string | null>(null);
  const [termId, setTermId] = useState<number | null>(null);

  const activeStudentId = studentId ?? defaultStudentId ?? students[0]?.id;
  const { data: history, isPending: loadingHistory, isError: historyError, error: historyErr } = useGetStudentResultHistory(activeStudentId);

  const sessions = useMemo(() => {
    const groups = new Map<string, NonNullable<typeof history>>();
    (history ?? []).forEach(item => groups.set(item.sessionName, [...(groups.get(item.sessionName) ?? []), item]));
    return Array.from(groups.entries());
  }, [history]);

  // Newest session and its newest term are shown first, until the admin picks something else.
  const activeSessionName = sessionName && sessions.some(([name]) => name === sessionName) ? sessionName : (sessions[0]?.[0] ?? null);
  const termsOfSession = useMemo(() => sessions.find(([name]) => name === activeSessionName)?.[1] ?? [], [sessions, activeSessionName]);
  const selected = termsOfSession.find(item => item.termId === termId) ?? termsOfSession[0] ?? null;

  const {
    data: report,
    isPending: loadingReport,
    isError: reportError,
    error: reportErr,
  } = useGetStudentReport({ studentId: activeStudentId, termId: selected?.termId, armId: selected?.armId });

  const pickStudent = (id: number) => {
    setStudentId(id);
    setSessionName(null);
    setTermId(null);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="bg-bg-card w-full gap-0 overflow-y-auto sm:max-w-3xl">
        <SheetHeader className="border-border-default border-b">
          <SheetTitle className="text-text-default text-lg font-semibold">Past results</SheetTitle>
          <SheetDescription className="text-text-muted text-sm">
            A record of this student&apos;s results in earlier sessions. These can be viewed, not changed.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-5 p-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-text-muted text-xs font-medium">Student</span>
            <Select value={activeStudentId ? String(activeStudentId) : undefined} onValueChange={value => pickStudent(Number(value))}>
              <SelectTrigger className="border-border-darker h-9 w-full border focus-visible:ring-0 md:w-80">
                <span className="text-text-default text-sm font-medium">
                  {students.find(s => s.id === activeStudentId)?.name ?? "Select a student"}
                </span>
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-border-default max-h-72">
                {students.map(student => (
                  <SelectItem key={student.id} value={String(student.id)} className="text-text-default text-sm">
                    {student.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loadingHistory && <Skeleton className="bg-bg-input-soft h-24 w-full" />}

          {historyError && (
            <div className="flex h-60 items-center justify-center">
              <ErrorComponent title="Could not load past sessions" {...getErrorStateProps(historyErr)} />
            </div>
          )}

          {!loadingHistory && !historyError && sessions.length === 0 && (
            <div className="text-text-muted border-border-default rounded-md border border-dashed py-12 text-center text-sm">
              No results from earlier sessions for this student yet.
            </div>
          )}

          {sessions.length > 0 && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-text-muted text-xs font-medium">Session</span>
                <div className="flex flex-wrap gap-2">
                  {sessions.map(([name]) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        setSessionName(name);
                        setTermId(null);
                      }}
                      className={cn(
                        "rounded-full border px-3 py-1 text-sm font-medium",
                        name === activeSessionName
                          ? "bg-bg-state-primary text-text-white-default border-transparent"
                          : "border-border-darker text-text-default bg-bg-card",
                      )}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-text-muted text-xs font-medium">Term</span>
                <div className="flex flex-wrap gap-2">
                  {termsOfSession.map(item => (
                    <button
                      key={item.termId}
                      type="button"
                      onClick={() => setTermId(item.termId)}
                      className={cn(
                        "flex flex-col rounded-md border px-3 py-1.5 text-left",
                        item.termId === selected?.termId ? "border-border-highlight bg-bg-state-soft" : "border-border-default bg-bg-card",
                      )}
                    >
                      <span className="text-text-default text-sm font-medium capitalize">{item.term.toLowerCase()} term</span>
                      <span className="text-text-muted text-xs">
                        {item.classArmName}
                        {typeof item.overallPercentage === "number" && ` · ${item.overallPercentage}%`}
                        {typeof item.position === "number" && ` · position ${item.position}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {selected && reportError && (
            <div className="flex h-60 items-center justify-center">
              <ErrorComponent title="Could not load this report" {...getErrorStateProps(reportErr)} />
            </div>
          )}
          {selected && loadingReport && !reportError && <Skeleton className="bg-bg-input-soft h-100 w-full" />}
          {selected && !loadingReport && !reportError && report?.data && (
            <div className="border-border-default overflow-x-auto rounded-md border">
              <StudentResult studentReport={report.data} termSelected={{ term: selected.term }} />
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
