import { Term } from "@/api/types";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { getErrorStateProps } from "@/lib/apiError";
import { MobileDrawer } from "@/components/MobileDrawer";
import { StudentResult } from "@/components/StudentResult";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetStudentReport, useGetStudentResultHistory } from "@/hooks/queryHooks/useStudent";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { Calendar } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

const termsOptions = ["24/25 Third Term", "24/25 Second Term", "24/25 First Term"];

export default function StudentAcademicRecord({ studentId, armId }: { studentId: number; armId: number | null }) {
  const [termSelected, setTermSelected] = useState<Term | null>(null);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [historyTermId, setHistoryTermId] = useState<number | null>(null);

  const user = useLoggedInUser();
  const { data: terms, isPending: loadingTerms } = useGetTerms(user.schoolId);
  const { data: historyData } = useGetStudentResultHistory(studentId);

  // When the backend lists every term this student has results for (all sessions), pick from that list:
  // each entry carries the arm the student was in back then. Otherwise fall back to the current session only.
  const history = useMemo(() => historyData ?? [], [historyData]);
  const historyMode = history.length > 0;
  const historyByTerm = useMemo(() => {
    const groups = new Map<string, typeof history>();
    history.forEach(item => groups.set(item.sessionName, [...(groups.get(item.sessionName) ?? []), item]));
    return Array.from(groups.entries());
  }, [history]);
  const selectedHistory = history.find(item => item.termId === historyTermId) ?? history[0] ?? null;

  const reportTermId = historyMode ? selectedHistory?.termId : termSelected?.termId;
  const reportArmId = historyMode ? selectedHistory?.armId : armId;
  const { data: reportData, isPending: loadingReport, isError, error } = useGetStudentReport({ studentId, termId: reportTermId, armId: reportArmId });

  useEffect(() => {
    if (terms) {
      const activeTerm = terms.data.terms.find((term: Term) => term.isActiveTerm);
      setTermSelected(activeTerm);
      setActiveSession(terms.data.academicSessionName);
    }
  }, [setActiveSession, setTermSelected, terms]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-text-default text-lg font-semibold">Academic Records</h2>
        {/* <Select value={termSelected} onValueChange={setTermSelected}>
          <SelectTrigger className="border-border-darker h-8 w-auto border focus-visible:ring-0">
            <SelectValue>
              <div className="flex items-center gap-2">
                <Calendar className="text-icon-black-muted size-4" />
                <span className="text-text-default text-sm font-semibold">{termSelected}</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="bg-bg-card border-border-default">
            {termsOptions.map(term => (
              <SelectItem key={term} value={term} className="text-text-default text-sm font-semibold">
                {term}
              </SelectItem>
            ))}
          </SelectContent>
        </Select> */}

        {historyMode && selectedHistory && (
          <Select value={String(selectedHistory.termId)} onValueChange={value => setHistoryTermId(Number(value))}>
            <SelectTrigger className="border-border-darker h-8! w-fit border focus-visible:ring-0">
              <Calendar className="text-icon-black-muted size-4" />
              <span className="text-text-default text-sm font-medium capitalize">
                {selectedHistory.sessionName} {selectedHistory.term.toLowerCase()} · {selectedHistory.classArmName}
              </span>
            </SelectTrigger>
            <SelectContent className="bg-bg-card border-border-default">
              {historyByTerm.map(([sessionName, items]) => (
                <SelectGroup key={sessionName}>
                  <SelectLabel className="text-text-muted text-xs">{sessionName}</SelectLabel>
                  {items.map(item => (
                    <SelectItem key={item.termId} value={String(item.termId)} className="text-text-default text-sm font-medium capitalize">
                      {item.term.toLowerCase()} · {item.classArmName}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        )}

        <div className={historyMode ? "hidden" : "hidden md:block"}>
          {!terms || loadingTerms ? (
            <Skeleton className="bg-bg-input-soft h-9 w-full" />
          ) : (
            <Select
              onValueChange={value => {
                const term = terms.data.terms?.find((term: Term) => term.termId === Number(value));
                setTermSelected(term);
              }}
            >
              <SelectTrigger className="border-border-darker h-8! w-fit border focus-visible:ring-0">
                <Calendar className="text-icon-black-muted size-4" />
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
          )}
        </div>

        <div className={historyMode ? "hidden" : "md:hidden"}>
          <Button className="bg-bg-state-soft block size-7 rounded-md p-1.5 md:hidden" onClick={() => setIsFilterOpen(true)}>
            <Image src="/icons/open-filter-modal.svg" alt="filter icon" width={20} height={20} />
          </Button>

          <MobileDrawer open={isFilterOpen} setIsOpen={setIsFilterOpen} title="Filter">
            <div className="flex w-full flex-col gap-4 px-4 py-4">
              {!terms || loadingTerms ? (
                <Skeleton className="bg-bg-input-soft h-9 w-full" />
              ) : (
                <div className="flex flex-col gap-2">
                  {terms.data.terms.map((term: Term) => (
                    <Button
                      onClick={() => {
                        setTermSelected(term);
                        setIsFilterOpen(false);
                      }}
                      key={term.termId}
                      className="text-text-default justify-start text-sm font-medium capitalize"
                    >
                      {activeSession} {term.term.toLowerCase()}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </MobileDrawer>
        </div>
      </div>

      {isError && (
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent title="Could not get Student's report" {...getErrorStateProps(error)} />
        </div>
      )}
      {loadingReport && <Skeleton className="bg-bg-input-soft h-100 w-full" />}

      {!loadingReport && !isError && !reportData && (
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent title="No Student's report" description="No report for this student yet" />
        </div>
      )}

      {/* Student result table */}
      {!loadingReport && !isError && reportData && (
        <div className="md:px-25 lg:px-35 xl:px-40">
          <StudentResult
            studentReport={reportData?.data}
            termSelected={historyMode && selectedHistory ? { term: selectedHistory.term } : termSelected}
          />
        </div>
      )}
    </div>
  );
}
