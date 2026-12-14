"use client";

import { Calendar } from "@digenty/icons";
import { PageTrail } from "@/components/PageTrail";
import { AttendanceWeek, Term } from "@/api/types";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { cn } from "@/lib/utils";
import React, { useEffect } from "react";

export const TermSheetHeader = ({
  classname,
  termWeeks,
  activeWeek,
  setActiveWeek,
  termSelected,
  setTermSelected,
  activeSession,
  setActiveSession,
}: {
  classname: string;
  termWeeks: AttendanceWeek[];
  activeWeek: string | undefined;
  setActiveWeek: (week: string) => void;
  termSelected: Term | null;
  setTermSelected: React.Dispatch<React.SetStateAction<Term | null>>;
  activeSession: string | null;
  setActiveSession: React.Dispatch<React.SetStateAction<string | null>>;
}) => {
  useBreadcrumb([
    { label: "Attendance Management", url: "/staff/attendance" },
    { label: `${classname.split("-").join(" ")} Attendance`, url: "" },
    { label: "Term Sheet", url: "" },
  ]);

  const user = useLoggedInUser();
  const { data: terms, isPending: loadingTerms } = useGetTerms(user.schoolId);

  useEffect(() => {
    if (terms && !termSelected) {
      const activeTerm = terms.data.terms.find((term: Term) => term.isActiveTerm);
      setTermSelected(activeTerm);
      setActiveSession(terms.data.academicSessionName);
    }
  }, [terms, termSelected, setTermSelected, setActiveSession]);

  return (
    <div className="flex w-full flex-col gap-4 px-4 pt-6 md:px-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <PageTrail items={[{ label: "Attendance", href: "/staff/attendance" }, { label: "Term Sheet" }]} className="mb-1" />
          <h2 className="text-text-default line-clamp-1 text-2xl font-semibold tracking-tight capitalize md:text-3xl">
            {classname.split("-").join(" ")}
          </h2>
        </div>

        {!terms || loadingTerms ? (
          <Skeleton className="bg-bg-input-soft h-10! w-40 shrink-0 rounded-xl" />
        ) : (
          <div className="shrink-0">
            <Select
              onValueChange={value => {
                const term = terms.data.terms?.find((term: Term) => term.termId === Number(value));
                setTermSelected(term);
              }}
            >
              <SelectTrigger className="border-border-default bg-bg-default h-10! w-fit rounded-xl border px-3.5 focus-visible:ring-0">
                <Calendar fill="var(--color-icon-default-muted )" className="size-4" />
                <span className="text-text-default text-sm font-medium capitalize">
                  {activeSession} {termSelected?.term.toLowerCase()}
                </span>
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-border-default">
                {terms.data.terms.map((term: Term) => (
                  <SelectItem key={term.termId} value={String(term.termId)} className="text-text-default text-sm font-medium capitalize">
                    {activeSession} {term.term.toLowerCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {termWeeks && termWeeks.length > 0 && (
        <div className="hide-scrollbar flex w-full gap-2 overflow-x-auto lg:hidden">
          {termWeeks?.map(week => (
            <span
              key={week.week}
              role="button"
              onClick={() => setActiveWeek(week.week)}
              className={cn(
                "bg-bg-default border-border-default text-text-subtle h-9 w-fit cursor-pointer rounded-full border px-4 py-1.5 text-sm text-nowrap",
                activeWeek === week.week && "border-[#DCE8FF] bg-[#DCE8FF] text-[#1c1b29]",
              )}
            >
              {week.week}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
