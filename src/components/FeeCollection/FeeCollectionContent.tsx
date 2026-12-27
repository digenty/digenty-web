"use client";

import { getErrorStateProps } from "@/lib/apiError";
import { EmptyFeesCollectionState } from "@/components/FeeCollection/EmptyState";
import { ConfiguredView } from "@/components/FeeCollection/ConfiguredView";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useGetFeeCollectionSetupStatus } from "@/hooks/queryHooks/useFeeCollection";
import { Skeleton } from "../ui/skeleton";

export const FeeCollectionContent = () => {
  useBreadcrumb([{ label: "Fee Collection", url: "/staff/fee-collection" }]);

  const { data, isLoading, isError, error } = useGetFeeCollectionSetupStatus();
  if (isLoading) {
    return <Skeleton className="bg-bg-input-soft m-2 h-100 w-full" />;
  }

  if (!isLoading && isError) {
    return (
      <div className="flex h-120 items-center justify-center px-4">
        <ErrorComponent
          title="Couldn't load fee collection"
          {...getErrorStateProps(error, "We could not load your fee collection setup. Please try again.")}
        />
      </div>
    );
  }

  if (data?.mode) {
    return <ConfiguredView config={data} />;
  }

  return <>{!isLoading && !isError && !data?.mode && <EmptyFeesCollectionState />}</>;
};
