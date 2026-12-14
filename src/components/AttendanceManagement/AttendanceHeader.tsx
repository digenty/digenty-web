"use client";

import { Calendar, School, Settings4 } from "@digenty/icons";
import { Branch, BranchWithClassLevels, Term } from "@/api/types";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";

import { MobileDrawer } from "../MobileDrawer";
import { Button } from "../ui/button";
import { DrawerClose, DrawerFooter } from "../ui/drawer";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../ui/select";
import { Skeleton } from "../ui/skeleton";

export const AttendanceHeader = ({
  branchSelected,
  setBranchSelected,
  termSelected,
  setTermSelected,
  activeSession,
  setActiveSession,
  isAdmin,
}: {
  branchSelected: Branch | null;
  setBranchSelected: React.Dispatch<React.SetStateAction<Branch | null>>;
  termSelected: Term | null;
  setTermSelected: React.Dispatch<React.SetStateAction<Term | null>>;
  activeSession: string | null;
  setActiveSession: React.Dispatch<React.SetStateAction<string | null>>;
  isAdmin?: boolean;
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const user = useLoggedInUser();

  const { data: branches, isPending: loadingBranches } = useGetBranches();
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
    <div className="flex w-full items-center justify-between gap-3 px-4 pt-6 md:px-8">
      <div className="min-w-0">
        <p className="text-text-muted text-xs">Academics / Attendance</p>
        <h2 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">Attendance Management</h2>
      </div>

      {isAdmin && (
        <div className="hidden gap-2 align-middle lg:flex">
          {/* <Link
            href="/staff/settings/attendance"
            className="border-border-darker bg-bg-state-secondary flex h-8 items-center gap-2 rounded-md border px-2"
          >
            <Settings4 fill="var(--color-icon-default-muted)" className="size-4" />
            <span className="text-text-default text-sm font-medium">Attendance Settings</span>
          </Link> */}

          {!branches || loadingBranches ? (
            <Skeleton className="bg-bg-input-soft h-9 w-full" />
          ) : (
            <Select
              onValueChange={value => {
                const branch = branches.data?.find((branch: BranchWithClassLevels) => branch.branch.id === Number(value));
                setBranchSelected(branch?.branch);
              }}
            >
              <SelectTrigger className="border-border-default bg-bg-default h-10! w-fit rounded-xl border px-3 focus-visible:ring-0">
                <School fill="var(--color-icon-default-muted)" className="size-3" />
                <span className="text-text-default text-sm font-medium">{branchSelected ? branchSelected?.name : "All Branches"}</span>
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-border-default">
                <SelectItem value="none" className="text-text-default text-sm font-medium">
                  All Branches
                </SelectItem>
                {branches.data.map((branch: BranchWithClassLevels) => (
                  <SelectItem key={branch.branch.id} value={String(branch.branch.id)} className="text-text-default text-sm font-medium">
                    {branch.branch.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {!terms || loadingTerms ? (
            <Skeleton className="bg-bg-input-soft h-9 w-full" />
          ) : (
            <Select
              onValueChange={value => {
                const term = terms.data.terms?.find((term: Term) => term.termId === Number(value));
                setTermSelected(term);
              }}
            >
              <SelectTrigger className="border-border-default bg-bg-default h-10! w-fit rounded-xl border px-3 focus-visible:ring-0">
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
      )}

      {isAdmin && (
        <Button className="bg-bg-state-soft block size-9 rounded-xl p-2 lg:hidden" onClick={() => setIsFilterOpen(true)}>
          <Image src="/icons/open-filter-modal.svg" alt="filter icon" width={20} height={20} />
        </Button>
      )}

      <MobileDrawer open={isFilterOpen} setIsOpen={setIsFilterOpen} title="Filter">
        <div className="flex w-full flex-col gap-4 p-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <School fill="var(--color-icon-black-muted)" className="size-4" />
              <Label className="text-text-default text-sm font-medium">Branch</Label>
            </div>
            {!branches || loadingBranches ? (
              <Skeleton className="bg-bg-input-soft h-9 w-full" />
            ) : (
              <Select
                onValueChange={value => {
                  const branch = branches.data?.find((branch: BranchWithClassLevels) => branch.branch.id === Number(value));
                  setBranchSelected(branch?.branch);
                }}
              >
                <SelectTrigger className="bg-bg-input-soft text-text-default h-9 w-full rounded-md border-none px-3 py-2 text-left text-sm font-normal!">
                  <span className="text-text-default text-sm">{branchSelected?.name}</span>
                </SelectTrigger>
                <SelectContent className="bg-bg-default border-border-default">
                  {branches.data.map((branch: BranchWithClassLevels) => (
                    <SelectItem key={branch.branch.id} value={String(branch.branch.id)} className="text-text-default text-sm">
                      {branch.branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {!terms || loadingTerms ? (
            <Skeleton className="bg-bg-input-soft h-9 w-full" />
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar fill="var(--color-icon-black-muted)" className="size-4" />
                <Label className="text-text-default text-sm font-medium">Period</Label>
              </div>
              <Select
                onValueChange={value => {
                  const term = terms.data.terms?.find((term: Term) => term.termId === Number(value));
                  setTermSelected(term);
                }}
              >
                <SelectTrigger className="bg-bg-input-soft text-text-default h-9 w-full rounded-md border-none px-3 py-2 text-left text-sm font-normal">
                  <span className="text-text-default text-sm font-medium capitalize">
                    {activeSession} {termSelected?.term.toLowerCase()}
                  </span>
                </SelectTrigger>
                <SelectContent className="bg-bg-default border-border-default">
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
              <span className="bg-bg-badge-white border-border-white rounded-sm px-1.5 py-0.5 text-xs">2</span>
            </Button>
          </div>
        </DrawerFooter>
      </MobileDrawer>
    </div>
  );
};
