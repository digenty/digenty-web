"use client";

import type { FeeTermType } from "@/api/fee";
import type { BranchWithClassLevels, Term } from "@/api/types";
import { useGetSessions } from "@/hooks/queryHooks/useAcademic";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { readPersisted } from "@/hooks/usePersistedState";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type SavedFilters = { branchSelected: string; selectedTermId: number | null };
const FILTERS_KEY = "fees:filters";

export const ALL_BRANCHES = "All Branches";
export const ALL_TERMS = "All Terms";

const branchLabel = (b: BranchWithClassLevels) => b.branch.name ?? `Branch ${b.branch.id}`;

/**
 * Shared branch + term/session filter state for the Fees tabs.
 * Selection is stored as IDs (not display labels) to avoid label-matching race
 * conditions when sessionName arrives after termList.
 */
export const useFeesFilters = ({ allowAllTerms = true }: { allowAllTerms?: boolean } = {}) => {
  const { schoolId, branchIds, isMain, isAdmin, adminBranchIds } = useLoggedInUser();
  const { data: branchesResp, isPending: loadingBranches } = useGetBranches();
  const { data: termsResp, isPending: loadingTerms, isError: termsFailed, error: termsError } = useGetTerms(schoolId);
  const { data: sessions, isError: sessionsFailed, error: sessionsError } = useGetSessions();

  // A staff member with no branch-admin/main access is restricted to their own assigned
  // branch(es) — they shouldn't be able to select, or default to, another branch's fees.
  const userBranchIds = useMemo(() => branchIds ?? [], [branchIds]);
  const hasFullAccess = isMain || isAdmin || (adminBranchIds?.length ?? 0) > 0;
  const isBranchRestricted = !hasFullAccess && userBranchIds.length > 0;

  const branchList: BranchWithClassLevels[] = useMemo(() => {
    const all: BranchWithClassLevels[] = branchesResp?.data ?? [];
    return isBranchRestricted ? all.filter(b => userBranchIds.includes(b.branch.id)) : all;
  }, [branchesResp, isBranchRestricted, userBranchIds]);
  const termList: Term[] = useMemo(() => termsResp?.data?.terms ?? [], [termsResp]);
  const sessionName: string = termsResp?.data?.academicSessionName ?? "";
  const sessionId: number | undefined = useMemo(() => (Array.isArray(sessions) ? sessions.find(s => s.isActive)?.id : undefined), [sessions]);

  const termLabel = useCallback((t: Term) => `${sessionName} ${t.term.toLowerCase()}`.trim(), [sessionName]);

  const branchOptions = useMemo(
    () => (isBranchRestricted ? branchList.map(branchLabel) : [ALL_BRANCHES, ...branchList.map(branchLabel)]),
    [branchList, isBranchRestricted],
  );
  const termOptions = useMemo(() => {
    const labels = termList.map(termLabel);
    // Tabs backed by an endpoint that needs a concrete term can't offer "All Terms".
    return allowAllTerms ? [ALL_TERMS, ...labels] : labels;
  }, [termList, termLabel, allowAllTerms]);

  const [branchSelected, setBranchSelected] = useState(ALL_BRANCHES);
  const restrictedBranchId = isBranchRestricted ? userBranchIds[0] : undefined;

  // Once the restricted staff member's own branch resolves, select it by name so the
  // dropdown reflects it (the branchId memo below already scopes data before this runs).
  useEffect(() => {
    if (branchSelected !== ALL_BRANCHES || !restrictedBranchId || branchList.length === 0) return;
    const own = branchList.find(b => b.branch.id === restrictedBranchId);
    if (own) setBranchSelected(branchLabel(own));
  }, [restrictedBranchId, branchList, branchSelected]);
  // Store the termId instead of a label string to avoid label-mismatch when
  // sessionName arrives asynchronously after termList.
  const [selectedTermId, setSelectedTermId] = useState<number | null>(null);

  // Branch/term picks are shared by the three tabs and survive opening a fee and coming back.
  // Restored after mount (not in the initializers) so server and client markup agree.
  const hasDefaultedTerm = useRef(false);
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    const saved = readPersisted<SavedFilters>(FILTERS_KEY);
    if (saved) {
      setBranchSelected(saved.branchSelected);
      // Tabs that can't show "All Terms" fall through to the active-term default below.
      if (saved.selectedTermId !== null || allowAllTerms) {
        setSelectedTermId(saved.selectedTermId);
        hasDefaultedTerm.current = true;
      }
    }
    setRestored(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(FILTERS_KEY, JSON.stringify({ branchSelected, selectedTermId }));
    } catch {}
  }, [restored, branchSelected, selectedTermId]);

  // Default to the active term once the list resolves (only once per mount), so that
  // choosing "All Terms" afterwards isn't immediately overwritten by this effect.
  useEffect(() => {
    if (!restored || hasDefaultedTerm.current || termList.length === 0) return;
    hasDefaultedTerm.current = true;
    const active = termList.find(t => t.isActiveTerm) ?? termList[0];
    if (active) setSelectedTermId(active.termId);
  }, [termList, restored]);

  // Derive the display label from the stored ID (re-computes when sessionName loads).
  const termSelected = useMemo(() => {
    if (selectedTermId === null) return ALL_TERMS;
    const t = termList.find(t => t.termId === selectedTermId);
    return t ? termLabel(t) : ALL_TERMS;
  }, [selectedTermId, termList, termLabel]);

  // Accept a display-label string from FeesHeader's select and reverse-resolve to ID.
  const setTermSelected = useCallback(
    (label: string) => {
      if (label === ALL_TERMS) {
        setSelectedTermId(null);
        return;
      }
      const t = termList.find(t => termLabel(t) === label);
      setSelectedTermId(t?.termId ?? null);
    },
    [termList, termLabel],
  );

  const branchId = useMemo(() => {
    if (branchSelected === ALL_BRANCHES) return restrictedBranchId;
    return branchList.find(b => branchLabel(b) === branchSelected)?.branch.id;
  }, [branchSelected, branchList, restrictedBranchId]);

  const selectedTerm = useMemo(() => termList.find(t => t.termId === selectedTermId), [termList, selectedTermId]);
  const termId = selectedTerm?.termId;
  const term = selectedTerm?.term as FeeTermType | undefined;

  return {
    branchOptions,
    termOptions,
    branchSelected,
    setBranchSelected,
    termSelected,
    setTermSelected,
    branchId,
    termId,
    term,
    sessionId,
    sessionName,
    loadingBranches,
    loadingTerms,
    // Fee requests need a term and a session, so when either fails to load the tabs must say so instead of waiting.
    filtersFailed: (termsFailed && !termsResp) || (sessionsFailed && !sessions),
    filtersError: termsError ?? sessionsError,
  };
};
