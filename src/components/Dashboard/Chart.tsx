"use client";
import { ErrorComponent } from "../Error/ErrorComponent";
import { getErrorStateProps } from "@/lib/apiError";
import { Branch, Term } from "@/api/types";
import { useGetClassPaymentCompletion, useGetDashboardLevels } from "@/hooks/queryHooks/useDashboard";
import { plainLabels } from "@/lib/utils";
import { useEffect, useState } from "react";
import { mapToChartData } from "../Chart/data";
import { Legend } from "../Chart/Legend";
import { StackedBarChart } from "../Chart/StackedBarChart";
import { Skeleton } from "../ui/skeleton";
import { ChartToggle, ChartToggleOption } from "./ChartToggle";
import { PaymentFilter } from "./PaymentFilter";

const ALL_LEVELS = "ALL";

export const Chart = ({ branchSelected, mainTerm }: { branchSelected: Branch | null; mainTerm: Term | null }) => {
  const [selected, setSelected] = useState<string>(ALL_LEVELS);
  const [termSelected, setTermSelected] = useState<Term | null>(mainTerm);

  // Follow the main term filter. The chart's own picker still works until the main one changes again.
  useEffect(() => {
    if (mainTerm) setTermSelected(mainTerm);
  }, [mainTerm]);

  const { data: levels } = useGetDashboardLevels(branchSelected?.id ?? null);
  const levelType = selected === ALL_LEVELS ? undefined : selected;

  const {
    data: completion,
    isPending,
    isError,
    error,
  } = useGetClassPaymentCompletion(termSelected?.termId ?? null, branchSelected?.id ?? null, levelType);

  useEffect(() => {
    if (levels?.length && selected !== ALL_LEVELS && !levels.find(l => l.levelType === selected)) {
      setSelected(ALL_LEVELS);
    }
  }, [levels, selected]);

  const chartData = mapToChartData(completion);

  const toggleOptions: ChartToggleOption[] = [
    { id: ALL_LEVELS, label: "All Levels" },
    ...(levels ?? []).map(level => ({ id: level.levelType, label: plainLabels(level.name) })),
  ];

  return (
    <div className="w-full min-w-0 space-y-4 rounded-md py-6 md:pt-5 md:pb-0">
      <div className="flex flex-col justify-between gap-3.5 px-3 md:flex-row md:items-center md:px-5">
        <PaymentFilter termSelected={termSelected} setTermSelected={setTermSelected} />
        {completion && (
          <Legend
            totalPaid={completion.totalPaid ?? 0}
            totalOutstanding={completion.totalOutstanding ?? 0}
            paidPercentage={completion.paidPercentage ?? 0}
            unpaidPercentage={completion.unpaidPercentage ?? 0}
          />
        )}
      </div>

      {isPending ? (
        <Skeleton className="mt-4 h-[300px] w-full" />
      ) : isError ? (
        <div className="h-[300px]">
          <ErrorComponent title="Couldn't load the chart" {...getErrorStateProps(error, "Something went wrong while loading the payments.")} />
        </div>
      ) : (
        <StackedBarChart data={chartData} />
      )}

      <div className="flex p-3">
        {levels && levels.length > 0 && <ChartToggle options={toggleOptions} selected={selected} onChange={setSelected} />}
      </div>
    </div>
  );
};
