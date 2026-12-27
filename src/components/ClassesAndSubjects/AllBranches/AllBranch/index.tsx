"use client";

import { PageSkeleton } from "@/components/PageSkeleton";
import { Calendar, Filter } from "@digenty/icons";
import { Term } from "@/api/types";
import { BackButton } from "@/components/BackButton";
import { PageTrail } from "@/components/PageTrail";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { getErrorStateProps } from "@/lib/apiError";

import { MobileDrawer } from "@/components/MobileDrawer";
import { Button } from "@/components/ui/button";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAllBranchesDetails } from "@/hooks/queryHooks/useBranch";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import useDebounce from "@/hooks/useDebounce";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { useEffect, useMemo, useState } from "react";
import { usePersistedLoad, usePersistValue } from "@/hooks/usePersistedState";
import { AllBranchesTable } from "./AllBranchesTable";
import { OverviewStats } from "./OverviewStats";

type SavedView = { termSelected: Term | null; activeSession: string | null; searchQuery: string };

const STORAGE_KEY = "classes-subjects:all-branches-view";

// Wait for the saved view to be read before mounting, so the first fetch already uses the restored term and search.
export const AllBranches = () => {
  const { loaded, value } = usePersistedLoad<SavedView>(STORAGE_KEY);
  if (!loaded) return <PageSkeleton />;
  return <AllBranchesView saved={value} />;
};

const AllBranchesView = ({ saved }: { saved?: SavedView }) => {
  const user = useLoggedInUser();
  const schoolId = user?.schoolId;
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [termSelected, setTermSelected] = useState<Term | null>(saved?.termSelected ?? null);
  const [activeSession, setActiveSession] = useState<string | null>(saved?.activeSession ?? null);
  const [searchQuery, setSearchQuery] = useState<string>(saved?.searchQuery ?? "");
  const view = useMemo(() => ({ termSelected, activeSession, searchQuery }), [termSelected, activeSession, searchQuery]);
  usePersistValue(STORAGE_KEY, view);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const { data: terms, isFetching: isLoadingTerm } = useGetTerms(schoolId!);

  const { data: allBranchList, isPending, isError, error, isFetching } = useGetAllBranchesDetails(termSelected?.termId, debouncedSearchQuery);

  const filteredBranchReports = (allBranchList?.data?.branchReports ?? []).filter((branch: { branchName: string }) =>
    branch.branchName?.toLowerCase().includes(debouncedSearchQuery.trim().toLowerCase()),
  );

  useBreadcrumb([{ label: "All Branches", url: "/staff/classes-and-subjects/all-branches" }]);

  useEffect(() => {
    if (terms) {
      const activeTerm = terms.data.terms.find((term: Term) => term.isActiveTerm);
      setTermSelected(prev => prev ?? activeTerm);
      setActiveSession(terms.data.academicSessionName);
    }
  }, [setActiveSession, setTermSelected, terms]);

  return (
    <div className="flex flex-col gap-6 p-4 md:px-8">
      <div className="md:hidden">
        <BackButton />
      </div>

      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <PageTrail
            items={[{ label: "Classes & Subjects", href: "/staff/classes-and-subjects" }, { label: "All Branches" }]}
            className="mb-1 hidden md:flex"
          />
          <h2 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">All Branches</h2>
        </div>

        <div>
          <div className="hidden md:block">
            {!terms || isLoadingTerm ? (
              <Skeleton className="bg-bg-input-soft h-9 w-full" />
            ) : (
              <Select
                onValueChange={value => {
                  const term = terms.data.terms?.find((term: Term) => term.termId === Number(value));
                  setTermSelected(term);
                }}
              >
                <SelectTrigger className="border-border-darker h-8! w-fit border focus-visible:ring-0">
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
            )}
          </div>

          <Button
            className="bg-bg-state-soft flex size-7 items-center justify-center rounded-md p-1.5 md:hidden"
            onClick={() => {
              setIsFilterOpen(true);
            }}
          >
            <Filter fill="var(--color-icon-default-muted)" className="size-4" />
          </Button>

          <MobileDrawer open={isFilterOpen} setIsOpen={setIsFilterOpen} title="Filter">
            <div className="flex w-full flex-col gap-4 px-3 py-4">
              <div className="space-y-2">
                {!terms || isLoadingTerm ? (
                  <Skeleton className="bg-bg-input-soft h-9 w-full" />
                ) : (
                  <div className="flex flex-col gap-2">
                    {terms.data.terms.map((term: Term) => (
                      <Button
                        onClick={() => {
                          setTermSelected(term);
                        }}
                        key={term.termId}
                        value={String(term.termId)}
                        className="text-text-default justify-start text-sm font-medium capitalize"
                      >
                        {activeSession} {term.term.toLowerCase()}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <DrawerFooter className="border-border-default border-t">
              <div className="flex justify-between">
                <DrawerClose asChild>
                  <Button className="bg-bg-state-soft text-text-subtle rounded-md! px-4 py-2 text-sm font-medium">Cancel</Button>
                </DrawerClose>

                <Button
                  onClick={() => setIsFilterOpen(false)}
                  className="bg-bg-state-primary text-text-white-default rounded-md! px-4 py-2 text-sm tracking-[0.1rem]"
                >
                  <span>Apply Filter</span>
                </Button>
              </div>
            </DrawerFooter>
          </MobileDrawer>
        </div>
      </div>

      <OverviewStats loadingStats={isPending} failed={isError && !allBranchList} stats={allBranchList?.data} />

      {isError && (
        <div className="flex items-center justify-center pt-20">
          <ErrorComponent title="Error fetching all branches" {...getErrorStateProps(error)} />
        </div>
      )}

      {isPending && !allBranchList && <Skeleton className="bg-bg-input-soft h-120 w-full" />}

      {allBranchList && allBranchList?.data?.branchReports.length === 0 && (
        <ErrorComponent
          title="No branches found"
          description="No branches have been added to this school"
          buttonText="Add a branch"
          url="/staff/settings"
        />
      )}

      {allBranchList && (
        <AllBranchesTable
          allBranchList={filteredBranchReports}
          isFetching={isFetching}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isError={isError}
          error={error}
        />
      )}
    </div>
  );
};
