"use client";

import { Calendar } from "@digenty/icons";
import { Term } from "@/api/types";

import { MobileDrawer } from "@/components/MobileDrawer";
import { Button } from "@/components/ui/button";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PageTrail } from "@/components/PageTrail";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";
import { useEffect, useState } from "react";

interface AllClassesHeaderProps {
  termSelected: Term | null;
  setTermSelected: React.Dispatch<React.SetStateAction<Term | null>>;
  isLoadingTerms?: boolean;
  activeSession: string | null;
  setActiveSession: React.Dispatch<React.SetStateAction<string | null>>;
}

export const AllClassesHeader = ({ termSelected, setTermSelected, activeSession, setActiveSession }: AllClassesHeaderProps) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const user = useLoggedInUser();
  const branchId = useParams<{ branchId?: string }>()?.branchId;

  const { data: terms, isPending: loadingTerms } = useGetTerms(user.schoolId);

  useEffect(() => {
    if (terms) {
      const activeTerm = terms.data.terms.find((term: Term) => term.isActiveTerm);
      // Keep a term restored from the saved view (or picked by the user); only default when none is set.
      setTermSelected(prev => prev ?? activeTerm);
      setActiveSession(terms.data.academicSessionName);
    }
  }, [setActiveSession, setTermSelected, terms]);

  return (
    <div>
      <div className="flex w-full items-center justify-between gap-3 px-4 pt-6 md:px-8">
        <div className="min-w-0">
          <PageTrail
            items={
              branchId
                ? [
                    { label: "Classes & Subjects", href: "/staff/classes-and-subjects" },
                    { label: "All Branches", href: "/staff/classes-and-subjects/all-branches" },
                    { label: "All Classes" },
                  ]
                : [{ label: "Classes & Subjects", href: "/staff/classes-and-subjects" }, { label: "All Classes" }]
            }
            className="mb-1"
          />
          <h2 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">All Classes</h2>
        </div>

        <div className="flex items-center gap-2">
          <PermissionCheck permissionUtility={canManageClassesAndSubjects}>
            <Link
              href="/staff/classes-and-subjects/teacher-workload"
              className="border-border-darker text-text-default bg-bg-state-secondary flex h-9 items-center rounded-xl border px-3 text-xs font-medium whitespace-nowrap md:h-10 md:px-4 md:text-sm"
            >
              Teacher workload
            </Link>
          </PermissionCheck>

          <div className="hidden gap-1 align-middle md:flex">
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

          <Button className="bg-bg-state-soft block size-7 rounded-md p-1.5 md:hidden" onClick={() => setIsFilterOpen(true)}>
            <Image src="/icons/open-filter-modal.svg" alt="filter icon" width={20} height={20} />
          </Button>
        </div>

        <MobileDrawer open={isFilterOpen} setIsOpen={setIsFilterOpen} title="Filter">
          <div className="flex w-full flex-col gap-4 px-3 py-4">
            {!terms && loadingTerms ? (
              <Skeleton className="bg-bg-input-soft h-9 w-full" />
            ) : (
              <div className="space-y-4">
                {terms.data.terms.map((term: Term) => (
                  <p
                    key={term.termId}
                    onClick={() => setTermSelected(term)}
                    className={`text-text-default cursor-pointer px-3 pl-9 text-sm ${termSelected?.termId === term.termId ? "font-semibold" : ""}`}
                  >
                    {term.term}
                  </p>
                ))}
              </div>
            )}
          </div>

          <DrawerFooter className="border-border-default border-t">
            <div className="flex justify-between">
              <DrawerClose asChild>
                <Button className="bg-bg-state-soft text-text-subtle h-8! rounded-md! px-4 py-2 text-sm font-medium">Cancel</Button>
              </DrawerClose>
              <DrawerClose asChild>
                <Button
                  className="bg-bg-state-primary text-text-white-default h-8! rounded-md! px-4 py-2 text-sm tracking-[0.1rem]"
                  // onClick={() => pendingTermId && onTermChange(pendingTermId)}
                >
                  Apply
                </Button>
              </DrawerClose>
            </div>
          </DrawerFooter>
        </MobileDrawer>
      </div>
    </div>
  );
};
