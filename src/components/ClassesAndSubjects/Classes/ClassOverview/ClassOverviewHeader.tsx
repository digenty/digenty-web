"use client";

import { FileList2 } from "@digenty/icons";
import { Button } from "@/components/ui/button";
import { PageTrail } from "@/components/PageTrail";
import { useIsMidtermEnabled } from "@/hooks/queryHooks/useMidterm";
import { usePathname, useRouter } from "next/navigation";

export const ClassOverviewHeader = ({ classArmName, classId }: { classArmName: string; classId: number }) => {
  const router = useRouter();
  const pathname = usePathname();
  const armId = pathname.split("/")[5];
  const { enabled: midtermEnabled } = useIsMidtermEnabled(Number(armId));

  return (
    <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <PageTrail items={[{ label: "Classes & Subjects", href: "/staff/classes-and-subjects" }, { label: "Class Overview" }]} className="mb-1" />
        <h2 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">{classArmName || "Class Overview"}</h2>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {midtermEnabled && (
          <Button
            className="border-border-darker bg-bg-state-secondary text-text-default h-10! gap-2 rounded-xl border px-4! text-sm font-medium"
            onClick={() => router.push(`${pathname}/midterm-report?classArmName=${classArmName.replaceAll(" ", "-")}`)}
          >
            <FileList2 fill="var(--color-icon-default-muted)" className="size-4" />
            Mid-term Report
          </Button>
        )}
        <Button
          className="h-10! gap-2 rounded-xl border-0 bg-[#FFB8E8] px-4! text-sm font-medium text-[#1c1b29] hover:bg-[#ffa6e2]!"
          onClick={() => router.push(`${pathname}/class-report/${classId}?classArmName=${classArmName.replaceAll(" ", "-")}`)}
        >
          <FileList2 fill="#1c1b29" className="size-4" />
          Class Report
        </Button>
      </div>
    </div>
  );
};
