"use client";

import { PageTrail } from "@/components/PageTrail";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { cn } from "@/lib/utils";
import { CheckboxCircleFill } from "@digenty/icons";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SettingsSideNav } from "../../SettingsSideNav";
import { DevelopmentSettings } from "../AcademicSetupView/DevelopmentSettings";
import { AdmissionNumberSetup } from "./AdmissionNumberSetup";
import { ClassesAndArms } from "./ClassesAndArms";
import { GradingAndAssessment } from "./GradingAndAssessment";
import { SchoolStructure } from "./SchoolStructure";

const academicSteps = [
  { id: "school-structure", label: "School structure" },
  { id: "class-and-arms", label: "Classes & arms" },
  { id: "grading-and-assessment", label: "Grading & assessment" },
  { id: "development-skills", label: "Development skills" },
  { id: "admission-number", label: "Admission number" },
];

export const AcademicSetup = () => {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const step = params.get("step") || "school-structure";
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "School year & terms", url: "/staff/settings/academic" },
    { label: "Set up", url: "" },
  ]);

  const currentIndex = Math.max(
    0,
    academicSteps.findIndex(s => s.id === step),
  );

  return (
    <section className="flex w-full flex-1 flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
      <div className="flex flex-col gap-1">
        <PageTrail
          items={[
            { label: "Settings", href: "/staff/settings" },
            { label: "School year & terms", href: "/staff/settings/academic" },
            { label: "Set up" },
          ]}
        />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Set up your school</h1>
        <p className="text-text-muted max-w-xl text-sm">
          Step {currentIndex + 1} of {academicSteps.length}: {academicSteps[currentIndex]?.label}. You can change all of this later in Settings.
        </p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
        <SettingsSideNav />

        <div className="flex min-w-0 flex-col gap-4">
          <div role="tablist" aria-label="Setup steps" className="hide-scrollbar flex w-full items-center gap-2 overflow-x-auto">
            {academicSteps.map((s, index) => {
              const isActive = s.id === step;
              const done = completedSteps.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => router.push(`${pathname}?step=${s.id}`)}
                  className={cn(
                    "flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-medium whitespace-nowrap transition-colors",
                    isActive
                      ? "border-[#DCE8FF] bg-[#DCE8FF] text-[#1c1b29]"
                      : "border-border-default bg-bg-default text-text-muted hover:text-text-default",
                  )}
                >
                  {done ? (
                    <CheckboxCircleFill fill="#1B7A4B" className="size-4" />
                  ) : (
                    <span
                      className={cn(
                        "flex size-5 items-center justify-center rounded-full text-xs font-semibold",
                        isActive ? "bg-[#1c1b29] text-white" : "text-text-muted bg-[#F3F4F8] dark:bg-white/10",
                      )}
                    >
                      {index + 1}
                    </span>
                  )}
                  {s.label}
                </button>
              );
            })}
          </div>

          <div className="border-border-default bg-bg-default shadow-light min-w-0 rounded-2xl border p-4 md:p-6">
            {step === "school-structure" && <SchoolStructure setCompletedSteps={setCompletedSteps} completedSteps={completedSteps} />}
            {step === "class-and-arms" && (
              <div className="flex flex-1 flex-col">
                <ClassesAndArms setCompletedSteps={setCompletedSteps} completedSteps={completedSteps} />
              </div>
            )}
            {step === "grading-and-assessment" && <GradingAndAssessment setCompletedSteps={setCompletedSteps} completedSteps={completedSteps} />}
            {step === "development-skills" && <DevelopmentSettings setCompletedSteps={setCompletedSteps} completedSteps={completedSteps} />}
            {step === "admission-number" && <AdmissionNumberSetup setCompletedSteps={setCompletedSteps} completedSteps={completedSteps} />}
          </div>
        </div>
      </div>
    </section>
  );
};
