"use client";

import { getRetryErrorProps } from "@/lib/apiError";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePersistedLoad, usePersistValue } from "@/hooks/usePersistedState";
import { BillFill, QuickReferenceAll } from "@digenty/icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTable } from "@/components/DataTable";
import { OverviewCard } from "@/components/OverviewCard";
import { SearchInput } from "@/components/SearchInput";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useGetPendingPayments } from "@/hooks/queryHooks/useInvoice";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import useDebounce from "@/hooks/useDebounce";
import { BranchWithClassLevels, Term } from "@/api/types";
import { PendingPaymentEntry } from "@/api/invoice";
import { formatNaira } from "../types";
import { getPendingPaymentsColumns } from "./PendingPaymentsColumns";
import { ApprovePaymentModal, RejectPaymentModal } from "./PendingPaymentModals";

const PAGE_SIZE = 10;

type SavedView = { page: number; branchId?: number; termId?: number; searchQuery: string };

const STORAGE_KEY = "invoices:pending-payments-view";

// Wait for the saved view to be read before mounting, so the first fetch already uses the restored filters.
export const PendingPayments = () => {
  const { loaded, value } = usePersistedLoad<SavedView>(STORAGE_KEY);
  const highlightId = Number(useSearchParams().get("payment")) || undefined;
  if (!loaded) return <Skeleton className="bg-bg-input-soft! h-screen w-full" />;
  // Coming from a notification: ignore the saved filters so the payment isn't hidden by an old branch/term/search.
  return <PendingPaymentsView saved={highlightId ? undefined : value} highlightId={highlightId} />;
};

const PendingPaymentsView = ({ saved, highlightId }: { saved?: SavedView; highlightId?: number }) => {
  const router = useRouter();
  const { schoolId, branchIds, isMain, isAdmin, adminBranchIds } = useLoggedInUser();
  const [page, setPage] = useState(saved?.page ?? 1);
  const [branchId, setBranchId] = useState<number | undefined>(saved?.branchId);
  const [termId, setTermId] = useState<number | undefined>(saved?.termId);
  const [searchQuery, setSearchQuery] = useState(saved?.searchQuery ?? "");
  const view = useMemo(() => ({ page, branchId, termId, searchQuery }), [page, branchId, termId, searchQuery]);
  usePersistValue(STORAGE_KEY, view);
  const debouncedSearch = useDebounce(searchQuery, 500);
  // A bigger page when jumping to one payment, so it is not pushed onto page 2.
  const pageSize = highlightId ? 50 : PAGE_SIZE;

  const [approving, setApproving] = useState<PendingPaymentEntry | null>(null);
  const [rejecting, setRejecting] = useState<PendingPaymentEntry | null>(null);

  const userBranchIds = branchIds ?? [];
  const hasFullAccess = isMain || isAdmin || (adminBranchIds?.length ?? 0) > 0;
  const isBranchRestricted = !hasFullAccess && userBranchIds.length > 0;

  const { data: allBranches, isPending: loadingBranches } = useGetBranches();
  const branches = isBranchRestricted
    ? { data: (allBranches?.data ?? []).filter((b: BranchWithClassLevels) => userBranchIds.includes(b.branch.id)) }
    : allBranches;

  const { data: terms, isPending: loadingTerms } = useGetTerms(schoolId);

  const {
    data,
    isFetching: loading,
    isError,
    error: errorObj,
    refetch,
  } = useGetPendingPayments({
    branchId,
    termId,
    search: debouncedSearch || undefined,
    page: page - 1,
    size: pageSize,
  });

  const errorMessage = (errorObj as { message?: string } | null)?.message ?? "We couldn't load pending payments. Please try again.";
  const payments = data?.content ?? [];
  const totalCount = data?.totalElements ?? payments.length;

  const columns = getPendingPaymentsColumns(setApproving, setRejecting);

  const highlightFound = !!highlightId && payments.some(payment => payment.paymentId === highlightId);
  useEffect(() => {
    if (highlightFound) document.querySelector('[data-highlighted="true"]')?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [highlightFound, data]);
  const clearHighlight = () => router.replace("/staff/invoices?tab=Pending%20Payments");

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
        <OverviewCard
          title="Awaiting Review"
          Icon={() => (
            <div className="bg-bg-basic-orange-subtle border-bg-basic-orange-accent flex h-5 w-5 items-center justify-center rounded-xs border p-1">
              <BillFill fill="var(--color-icon-default)" />
            </div>
          )}
          value={formatNaira(data?.totalAmount)}
        />
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <SearchInput
          className="border-border-default w-full rounded-md border text-sm md:w-64"
          value={searchQuery}
          onChange={evt => {
            setPage(1);
            setSearchQuery(evt.target.value);
          }}
          placeholder="Search student or invoice number"
        />

        {loadingBranches ? (
          <Skeleton className="bg-bg-input-soft h-8 w-40 rounded-md" />
        ) : (
          <Select
            value={branchId ? String(branchId) : "all"}
            onValueChange={value => {
              setPage(1);
              setBranchId(value === "all" ? undefined : Number(value));
            }}
          >
            <SelectTrigger className="border-border-darker h-8! w-full border md:w-48">
              <SelectValue placeholder="All Branches" />
            </SelectTrigger>
            <SelectContent className="bg-bg-card border-border-default border">
              <SelectItem value="all">All Branches</SelectItem>
              {(branches?.data ?? []).map((b: BranchWithClassLevels) => (
                <SelectItem key={b.branch.id} value={String(b.branch.id)}>
                  {b.branch.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {loadingTerms ? (
          <Skeleton className="bg-bg-input-soft h-8 w-40 rounded-md" />
        ) : (
          <Select
            value={termId ? String(termId) : "all"}
            onValueChange={value => {
              setPage(1);
              setTermId(value === "all" ? undefined : Number(value));
            }}
          >
            <SelectTrigger className="border-border-darker h-8! w-full border md:w-48">
              <SelectValue placeholder="All Terms" />
            </SelectTrigger>
            <SelectContent className="bg-bg-card border-border-default border">
              <SelectItem value="all">All Terms</SelectItem>
              {(terms?.data?.terms ?? []).map((t: Term) => (
                <SelectItem key={t.termId} value={String(t.termId)}>
                  {t.term}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {highlightId && !loading && !isError && (
        <div className="bg-bg-basic-gray-subtle border-border-default flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-xs">
          <span className="text-text-subtle">
            {highlightFound
              ? "Showing the payment from your notification (highlighted)."
              : "That payment is no longer waiting for review. It may already have been approved or rejected."}
          </span>
          <button type="button" onClick={clearHighlight} className="text-text-informative shrink-0 font-medium underline">
            {highlightFound ? "Clear" : "Show all"}
          </button>
        </div>
      )}

      {loading && <Skeleton className="bg-bg-input-soft! h-96 w-full" />}

      {!loading && isError && (
        <div className="flex justify-center py-12">
          <ErrorComponent title="Failed to load pending payments" {...getRetryErrorProps(errorObj, errorMessage, () => refetch())} />
        </div>
      )}

      {!loading && !isError && payments.length === 0 && (
        <div className="border-border-default flex flex-col items-center gap-2 rounded-md border p-10 text-center">
          <QuickReferenceAll fill="var(--color-icon-default-muted)" />
          <p className="text-text-default text-sm font-medium">Nothing to review</p>
          <p className="text-text-muted text-xs">Parent-reported payments awaiting confirmation will show up here.</p>
        </div>
      )}

      {!loading && !isError && payments.length > 0 && (
        <DataTable
          columns={columns}
          data={payments}
          totalCount={totalCount}
          page={page}
          setCurrentPage={setPage}
          pageSize={pageSize}
          border
          isRowHighlighted={row => row.paymentId === highlightId}
        />
      )}

      {approving && <ApprovePaymentModal payment={approving} open={!!approving} setOpen={open => !open && setApproving(null)} />}
      {rejecting && <RejectPaymentModal payment={rejecting} open={!!rejecting} setOpen={open => !open && setRejecting(null)} />}
    </div>
  );
};
