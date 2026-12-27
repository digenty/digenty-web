"use client";

import { getErrorStateProps } from "@/lib/apiError";
import { useGetDashboardAlerts } from "@/hooks/queryHooks/useDashboard";
import { ErrorComponent } from "../Error/ErrorComponent";
import { Skeleton } from "../ui/skeleton";
import { Alert } from "./Alert";

type AlertsProps = {
  termId: number | null;
  branchId: number | null;
};

export const Alerts = ({ termId, branchId }: AlertsProps) => {
  const { data: alerts, isLoading, isError, error } = useGetDashboardAlerts(termId, branchId);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col space-y-4 overflow-hidden p-5">
      <h3 className="text-text-default text-base font-medium">Alerts</h3>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="bg-bg-input-soft h-20 w-full rounded-md" />
          <Skeleton className="bg-bg-input-soft h-20 w-full rounded-md" />
        </div>
      ) : isError ? (
        <div className="flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto">
          <ErrorComponent title="Couldn't load alerts" {...getErrorStateProps(error, "Something went wrong while loading your alerts.")} />
        </div>
      ) : !alerts?.length ? (
        <div className="flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto">
          <ErrorComponent title="No Alerts" description="You have no alerts" />
        </div>
      ) : (
        <ul className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain">
          {alerts.map((alert, index) => (
            <Alert key={`${alert.classId}-${alert.type}-${index}`} alert={alert} />
          ))}
        </ul>
      )}
    </div>
  );
};
