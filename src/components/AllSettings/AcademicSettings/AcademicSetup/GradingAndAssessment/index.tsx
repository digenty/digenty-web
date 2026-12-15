"use client";

import { AddFill, BookOpen, DeleteBin2, Loader2Fill, School } from "@digenty/icons";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { toast } from "@/components/Toast";
import { Toggle } from "@/components/Toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAddAssessment, useUpdateAssessmentForLevel, useUpdateMidtermAssessments } from "@/hooks/queryHooks/useAssessment";
import { Checkbox } from "@/components/ui/checkbox";
import { useAddGrading, useGetGradingsByLevel, useUpdateGradingsForLevel } from "@/hooks/queryHooks/useGrading";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canManageSettings } from "@/lib/permissions/settings";
import { cn, extractUniqueLevelsByType } from "@/lib/utils";
import { FieldArray, FormikProvider, useFormik, useFormikContext } from "formik";
import React, { useEffect, useState } from "react";
import { GradingAndAssessmentSheet, LevelFormValues } from "./GradingAndAssessmentSheet";

import {
  AssessmentRow,
  AssessmentType,
  Branch,
  BranchWithClassLevels,
  ClassLevel,
  GradeRow,
  Level,
  LevelTabsContainerProps,
  SchoolGrading,
} from "@/api/types";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetLevels, useGetAssessmentsByLevel } from "@/hooks/queryHooks/useLevel";
import { schoolDefaultSchema } from "@/schema/academic";
import { usePathname, useRouter } from "next/navigation";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { Spinner } from "@/components/ui/spinner";
import { WizardStepFooter } from "../WizardStepFooter";
import { getApiErrorReason } from "@/lib/apiError";

export type GradingAndAssessmentHandle = {
  submit: () => Promise<boolean>;
};

export type { LevelFormValues };

const emptyAssessmentRow = (): AssessmentRow => ({ name: "", weight: "", includeInMidterm: false });
const emptyGradeRow = (): GradeRow => ({ grade: "", upperLimit: "", lowerLimit: "", remark: "" });
const emptyFormValues = (): LevelFormValues => ({ assessments: [emptyAssessmentRow()], grades: [emptyGradeRow()] });

const getTotalWeight = (assessments: AssessmentRow[]) => assessments.reduce((sum, a) => sum + (parseFloat(a.weight) || 0), 0);

type AssessmentFieldsProps = {
  values: LevelFormValues;
  handleChange: React.ChangeEventHandler;
  handleBlur: React.FocusEventHandler;
  level?: ClassLevel | null;
  branchId?: number;
  branchSpecific?: boolean;
  hasExistingAssessment?: boolean;
};

const AssessmentFields = ({ values, handleChange, handleBlur, level, branchId, branchSpecific, hasExistingAssessment }: AssessmentFieldsProps) => {
  const totalWeight = getTotalWeight(values.assessments);
  const isOverWeight = totalWeight > 100;
  const { permissions } = useLoggedInUser();
  const canManage = canManageSettings(permissions);

  const { mutateAsync: addAssessment } = useAddAssessment();
  const { mutate: updateAssessment } = useUpdateAssessmentForLevel();
  const { mutate: updateMidterm } = useUpdateMidtermAssessments();
  const { setFieldValue } = useFormikContext<LevelFormValues>();

  // Flags a saved component on/off the mid-term report straight away. Unsaved rows just keep the value in the
  // form and send it with the setup save, since they have no id for the PATCH yet.
  const toggleMidterm = (index: number, checked: boolean) => {
    const row = values.assessments[index];
    setFieldValue(`assessments.${index}.includeInMidterm`, checked);
    if (!row.id || !hasExistingAssessment) return;

    updateMidterm(
      { assessmentIds: [row.id], includeInMidterm: checked },
      {
        onSuccess: () => {
          toast({ title: checked ? "Added to mid-term report" : "Removed from mid-term report", type: "success" });
        },
        onError: error => {
          setFieldValue(`assessments.${index}.includeInMidterm`, !checked);
          toast({ title: "Could not update mid-term report", description: getApiErrorReason(error), type: "error" });
        },
      },
    );
  };

  const submitAssessment = () => {
    const payload = {
      branchId,
      levelType: level?.levelType,
      branchSpecific,
      assessments: values.assessments.map(assessment => ({
        // id lets a rename keep the component's scores; new rows have none.
        ...(assessment.id ? { id: assessment.id } : {}),
        name: assessment.name,
        weight: Number(assessment.weight),
        assessmentType: "CONTINUOUS_ASSESSMENT",
        includeInMidterm: !!assessment.includeInMidterm,
      })),
    };

    if (hasExistingAssessment) {
      updateAssessment(payload, {
        onSuccess: () => {
          toast({
            title: "Assessment updated successfully",
            type: "success",
          });
        },
        onError: error => {
          toast({
            title: "Failed to update assessment",
            description: getApiErrorReason(error),
            type: "error",
          });
        },
      });
    } else {
      addAssessment(payload, {
        onSuccess: () => {
          toast({
            title: "Assessment saved successfully",
            type: "success",
          });
        },
        onError: error => {
          toast({
            title: "Failed to save assessment",
            description: getApiErrorReason(error),
            type: "error",
          });
        },
      });
    }
  };

  return (
    <div className="rounded-2xl bg-[#F6F8FC] px-2 pt-2 dark:bg-white/5">
      <div className="text-text-default text-md px-4 py-2 font-semibold">Assessment</div>
      <div className="bg-bg-default shadow-light border-border-default rounded-2xl border px-5 py-6">
        <FieldArray name="assessments">
          {({ remove, push }) => (
            <>
              <div className="flex flex-col gap-4">
                {values.assessments.map((_, index) => (
                  <div key={index} className="flex items-center justify-between gap-2">
                    <Input
                      name={`assessments.${index}.name`}
                      value={values.assessments[index].name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="bg-bg-default! border-border-default text-text-default placeholder:text-text-muted/30 h-11! flex-1 border text-sm"
                      placeholder="Continuous Assessment 1"
                    />
                    <div className="bg-bg-default border-border-default flex h-11 w-17 items-center gap-1 rounded-xl border p-1">
                      <Input
                        name={`assessments.${index}.weight`}
                        value={values.assessments[index].weight}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="text-text-default placeholder:text-text-muted/30 h-7! w-full border-none bg-none! text-sm"
                        placeholder="20"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        min="0"
                        onKeyDown={e => {
                          if (e.key === "-" || e.key === "e") {
                            e.preventDefault();
                          }
                        }}
                      />
                      <span className="text-text-muted w-3">%</span>
                    </div>
                    <label className="text-text-subtle flex shrink-0 cursor-pointer items-center gap-1.5 text-xs">
                      <Checkbox
                        checked={!!values.assessments[index].includeInMidterm}
                        onCheckedChange={checked => toggleMidterm(index, checked === true)}
                        disabled={!canManage}
                        aria-label="Include in mid-term report"
                      />
                      <span className="hidden md:inline">Mid-term</span>
                    </label>
                    <PermissionCheck permissionUtility={canManageSettings}>
                      <Button
                        type="button"
                        onClick={() => remove(index)}
                        className="bg-bg-default! border-border-default hover:bg-bg-state-ghost-hover! w-fit border"
                      >
                        <DeleteBin2 fill="var(--color-icon-default-subtle)" />
                      </Button>
                    </PermissionCheck>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <PermissionCheck permissionUtility={canManageSettings}>
                  <Button
                    type="button"
                    className="text-text-subtle hover:bg-bg-none! w-fit bg-none! text-sm"
                    onClick={() => push(emptyAssessmentRow())}
                  >
                    <AddFill fill="var(--color-icon-default-muted)" className="size-3" /> Add Continuous Assessment
                  </Button>
                </PermissionCheck>
                <div className="flex items-center gap-2">
                  <span className="text-text-subtle text-sm">Total Weight</span>
                  <span className={cn("text-sm font-medium", isOverWeight ? "text-text-destructive" : "text-text-default")}>{totalWeight}%</span>
                </div>
              </div>
              {isOverWeight && <p className="text-text-destructive mt-2 text-xs">Total assessment weight cannot exceed 100%</p>}
            </>
          )}
        </FieldArray>
      </div>
      <div className="flex justify-end py-3">
        <PermissionCheck permissionUtility={canManageSettings}>
          <Button onClick={submitAssessment} className="h-10! bg-[#FFB8E8]! text-[#1c1b29]! hover:bg-[#ffa6e2]!">
            {hasExistingAssessment ? "Update" : "Save"}
          </Button>
        </PermissionCheck>
      </div>
    </div>
  );
};

type GradingFieldsProps = {
  values: LevelFormValues;
  handleChange: React.ChangeEventHandler;
  handleBlur: React.FocusEventHandler;
  level?: ClassLevel | null;
  branchId?: number;
  branchSpecific?: boolean;
  hasExistingGradings?: boolean;
};

const GradingFields = ({ values, handleChange, handleBlur, level, branchId, branchSpecific, hasExistingGradings }: GradingFieldsProps) => {
  const { mutateAsync: addGrading, isPending: isAddingGrading } = useAddGrading();
  const { mutate: updateGrading, isPending: isUpdating } = useUpdateGradingsForLevel();

  const submitGrading = () => {
    const payload = {
      branchId,
      levelType: level?.levelType,
      branchSpecific,
      gradingDtoList: values.grades.map(grade => ({
        grade: grade.grade,
        upperLimit: Number(grade.upperLimit),
        lowerLimit: Number(grade.lowerLimit),
        remark: grade.remark,
      })),
    };

    if (hasExistingGradings) {
      updateGrading(payload, {
        onSuccess: () => {
          toast({
            title: "Assessment updated successfully",
            type: "success",
          });
        },
        onError: error => {
          toast({
            title: "Failed to update assessment",
            description: getApiErrorReason(error),
            type: "error",
          });
        },
      });
    } else {
      addGrading(payload, {
        onSuccess: () => {
          toast({
            title: "Grading saved successfully",
            type: "success",
          });
        },
        onError: error => {
          toast({
            title: "Failed to save grading",
            description: getApiErrorReason(error),
            type: "error",
          });
        },
      });
    }
  };

  return (
    <div className="overflow-x-auto rounded-2xl bg-[#F6F8FC] px-2 pt-2 dark:bg-white/5">
      <div className="text-text-default text-md px-4 py-2 font-semibold">Grading</div>

      <div className="bg-bg-default shadow-light border-border-default w-full rounded-2xl border px-5 py-6">
        <FieldArray name="grades">
          {({ remove, push }) => (
            <div className="flex flex-col gap-4">
              {values.grades.map((_, index) => (
                <div key={index} className="flex flex-col items-center gap-2 md:flex-row">
                  <div className="flex w-full flex-col items-center gap-2 md:w-1/3 md:flex-row">
                    <div className="flex w-full flex-col gap-2 md:w-17">
                      <Label className="text-text-muted text-sm">Grade</Label>
                      <div className="bg-bg-default border-border-default flex h-11 items-center rounded-xl border px-2">
                        <Input
                          name={`grades.${index}.grade`}
                          value={values.grades[index].grade}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          type="text"
                          placeholder="A"
                          className="text-text-default placeholder:text-text-muted/30 h-7! w-full border-none bg-transparent text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex w-full flex-col gap-2">
                      <Label className="text-text-muted text-sm">Score</Label>
                      <div className="flex w-full items-center gap-2">
                        <div className="bg-bg-default border-border-default flex h-11 w-full items-center rounded-xl border px-2 md:w-17">
                          <Input
                            name={`grades.${index}.lowerLimit`}
                            value={values.grades[index].lowerLimit}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="70"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            min="0"
                            onKeyDown={e => {
                              if (e.key === "-" || e.key === "e") {
                                e.preventDefault();
                              }
                            }}
                            className="text-text-default placeholder:text-text-muted/30 h-7! w-full border-none bg-transparent px-0! pl-1 text-sm"
                          />
                        </div>
                        <div className="text-text-subtle w-1">-</div>
                        <div className="bg-bg-default border-border-default flex h-11 w-full items-center rounded-xl border px-2 md:w-17">
                          <Input
                            name={`grades.${index}.upperLimit`}
                            value={values.grades[index].upperLimit}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            inputMode="numeric"
                            pattern="[0-9]*"
                            min="0"
                            onKeyDown={e => {
                              if (e.key === "-" || e.key === "e") {
                                e.preventDefault();
                              }
                            }}
                            placeholder="100"
                            className="text-text-default placeholder:text-text-muted/30 h-7! w-full border-none bg-transparent px-0! text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex w-full flex-col gap-2 md:w-2/3">
                    <Label className="text-text-muted text-sm">Remark</Label>

                    <div className="flex items-center gap-2">
                      <Input
                        name={`grades.${index}.remark`}
                        value={values.grades[index].remark}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="bg-bg-default! border-border-default placeholder:text-text-muted/30 text-text-default h-11! w-full border text-sm"
                        placeholder="Excellent"
                      />
                      <PermissionCheck permissionUtility={canManageSettings}>
                        <Button
                          type="button"
                          onClick={() => remove(index)}
                          className="bg-bg-default! border-border-default hover:bg-bg-state-ghost-hover! h-10 w-8 border p-0"
                        >
                          <DeleteBin2 fill="var(--color-icon-default-subtle)" />
                        </Button>
                      </PermissionCheck>
                    </div>
                  </div>
                </div>
              ))}
              <div>
                <div className="pt-4">
                  <PermissionCheck permissionUtility={canManageSettings}>
                    <Button type="button" className="text-text-subtle hover:bg-bg-none! w-fit bg-none! text-sm" onClick={() => push(emptyGradeRow())}>
                      <AddFill fill="var(--color-icon-default-muted)" className="size-3" /> Add Grade Row
                    </Button>
                  </PermissionCheck>
                </div>
              </div>
            </div>
          )}
        </FieldArray>
      </div>
      <div className="flex justify-end py-3">
        <PermissionCheck permissionUtility={canManageSettings}>
          <Button type="button" onClick={submitGrading} className="h-10! bg-[#FFB8E8]! text-[#1c1b29]! hover:bg-[#ffa6e2]!">
            {isAddingGrading && <Spinner className="text-text-white-default size-3" />}
            {hasExistingGradings ? "Update" : "Save"}
          </Button>
        </PermissionCheck>
      </div>
    </div>
  );
};

function BranchTabs({ activeBranch, setActiveBranch }: { activeBranch: Branch | null; setActiveBranch: (t: Branch | null) => void }) {
  const { data: branchesData, isFetching: isLoadingBranches } = useGetBranches();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (branchesData?.data?.length > 0) {
      setActiveBranch(branchesData?.data[0].branch);
    }
  }, [branchesData]);

  if (isMobile) {
    return (
      <div className="w-full">
        {isLoadingBranches || !branchesData ? (
          <Skeleton />
        ) : (
          <Select
            value={activeBranch?.name || ""}
            onValueChange={value => {
              const branch = branchesData?.data?.find((branch: BranchWithClassLevels) => branch?.branch?.name === value);
              setActiveBranch(branch?.branch || null);
            }}
          >
            <Label className="text-text-default mb-2 text-sm font-medium">
              {" "}
              <School fill="var(--color-icon-default-muted)" /> Select Branch
            </Label>
            <SelectTrigger className="bg-bg-default! border-border-default text-text-default h-11 w-full rounded-xl border px-3 py-2 text-left text-sm font-normal">
              <SelectValue>
                <span className="text-text-default text-sm">{activeBranch?.name}</span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-bg-default border-border-default">
              {branchesData?.data?.map((branch: BranchWithClassLevels) => (
                <SelectItem key={branch.branch.name} value={branch.branch.name || ""} className="text-text-default text-sm">
                  {branch.branch.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    );
  }

  return (
    <div className="flex w-auto max-w-64 items-center gap-3">
      {isLoadingBranches && <Skeleton className="h-9 w-1/2" />}
      {branchesData?.data?.map((branch: BranchWithClassLevels) => {
        const isActive = activeBranch?.name === branch.branch.name;

        return (
          <Button
            key={branch.branch.name}
            type="button"
            onClick={() => setActiveBranch(branch?.branch)}
            className={cn(
              "hover:bg-bg-none! w-1/2 cursor-pointer rounded-none py-2.5 text-center transition-all duration-150",
              isActive && "border-border-informative border-b-[1.5px]",
            )}
          >
            <span className={cn("text-sm font-medium", isActive ? "text-text-informative" : "text-text-muted")}>{branch.branch.name}</span>
            {isActive ? <Loader2Fill fill="var(--color-icon-informative)" /> : <Loader2Fill fill="var(--color-icon-default-muted)" />}
          </Button>
        );
      })}
    </div>
  );
}

const LevelFormPanel = ({ level, branchId, branchSpecific }: { level: ClassLevel | null; branchId?: number; branchSpecific?: boolean }) => {
  const [hasExistingAssessment, setHasExistingAssessment] = useState(false);
  const [hasExistingGradings, setHasExistingGradings] = useState(false);

  const formik = useFormik<LevelFormValues>({
    initialValues: emptyFormValues(),
    validationSchema: schoolDefaultSchema,
    onSubmit: () => {},
  });

  const { data: assessmentsData } = useGetAssessmentsByLevel(level?.id);
  const { data: gradingsData } = useGetGradingsByLevel(level?.id);

  useEffect(() => {
    if (assessmentsData?.data && assessmentsData.data?.assessments?.length > 0) {
      formik.setFieldValue(
        "assessments",
        assessmentsData.data.assessments.map((a: AssessmentType) => ({
          id: a.id,
          name: a.name,
          weight: a.weight?.toString() || "",
          includeInMidterm: !!a.includeInMidterm,
        })),
      );
      setHasExistingAssessment(true);
    } else {
      formik.setFieldValue("assessments", [emptyAssessmentRow()]);
      setHasExistingAssessment(false);
    }
  }, [assessmentsData, level?.id]);

  useEffect(() => {
    if (gradingsData?.data && gradingsData.data?.length > 0) {
      formik.setFieldValue(
        "grades",
        gradingsData.data.map((g: SchoolGrading) => ({
          grade: g.grade,
          upperLimit: g.upperLimit?.toString() || "",
          lowerLimit: g.lowerLimit?.toString() || "",
          remark: g.remark || "",
        })),
      );
      setHasExistingGradings(true);
    } else {
      formik.setFieldValue("grades", [emptyGradeRow()]);
      setHasExistingGradings(false);
    }
  }, [gradingsData, level?.id]);

  return (
    <div className="w-full">
      <FormikProvider value={formik}>
        <div className="flex flex-col gap-6">
          <AssessmentFields
            level={level}
            branchId={branchId}
            branchSpecific={branchSpecific}
            values={formik.values}
            handleChange={formik.handleChange}
            handleBlur={formik.handleBlur}
            hasExistingAssessment={hasExistingAssessment}
          />
          <GradingFields
            level={level}
            branchId={branchId}
            branchSpecific={branchSpecific}
            values={formik.values}
            handleChange={formik.handleChange}
            handleBlur={formik.handleBlur}
            hasExistingGradings={hasExistingGradings}
          />
        </div>
      </FormikProvider>
    </div>
  );
};

const LevelTabsContainer = ({ levels, activeLevel, setActiveLevel, branchId, branchSpecific }: LevelTabsContainerProps) => {
  const isMobile = useIsMobile();
  const [activeIndex, setActiveIndex] = React.useState(0);

  if (levels.length === 0) return null;

  return (
    <div>
      <div className="flex w-full flex-col-reverse gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="w-full">
            {isMobile ? (
              <div className="w-full">
                <Label className="text-text-default mb-2 text-sm font-medium">
                  <BookOpen fill="var(--color-icon-default-muted)" /> Select Level
                </Label>
                <Select
                  value={String(activeIndex)}
                  onValueChange={value => {
                    setActiveIndex(Number(value));
                    setActiveLevel(levels[Number(value)]);
                  }}
                >
                  <SelectTrigger className="bg-bg-default! border-border-default text-text-default h-11 w-full rounded-xl border px-3 py-2 text-left text-sm font-normal">
                    <SelectValue>
                      <span className="text-text-default text-sm capitalize">{levels[activeIndex].levelName.replaceAll("_", " ").toLowerCase()}</span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="bg-bg-default border-border-default">
                    {levels.map((level, idx) => (
                      <SelectItem key={level.levelName} value={String(idx)} className="text-text-default text-sm capitalize">
                        {level.levelName.replaceAll("_", " ").toLowerCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="w-full overflow-hidden">
                <div className="h-9 w-full">
                  <div
                    className="hide-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl bg-[#F3F4F8] p-1.5 dark:bg-white/5"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    {levels.map(level => {
                      const isActive = level.levelName === activeLevel?.levelName;

                      return (
                        <button
                          key={level.levelName}
                          onClick={() => setActiveLevel(level)}
                          className={cn(
                            "transit flex shrink-0 justify-center px-4 py-2 text-sm font-medium whitespace-nowrap capitalize",
                            isActive
                              ? "bg-bg-default text-text-default shadow-light flex h-10 items-center justify-center gap-1 rounded-xl"
                              : "text-text-muted hover:text-text-default flex h-10 items-center gap-1 rounded-xl",
                          )}
                        >
                          <span>{level.levelName.replaceAll("_", " ").toLowerCase()}</span>
                          {isActive ? (
                            <Loader2Fill fill="var(--color-icon-informative)" className="size-4" />
                          ) : (
                            <Loader2Fill fill="var(--color-icon-default-muted)" className="size-4" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <GradingAndAssessmentSheet branchId={branchId} branchSpecific={branchSpecific} />
      </div>

      <div className="flex w-full items-center justify-center pt-10">
        {/* Remount on level change: LevelFormPanel mirrors query data into local Formik state via
            an effect, which otherwise flashes the previous level's values until it re-runs. */}
        <LevelFormPanel key={activeLevel?.id ?? "none"} level={activeLevel} branchId={branchId} branchSpecific={branchSpecific} />
      </div>
    </div>
  );
};

export const GradingAndAssessment = ({
  setCompletedSteps,
  completedSteps,
  isEditing,
  setIsEditing,
}: {
  setCompletedSteps?: (steps: string[]) => void;
  completedSteps?: string[];
  isEditing?: boolean;
  setIsEditing?: (editing: boolean) => void;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<string>("");
  const [branchSpecific, setBranchSpecific] = useState(false);
  const [activeBranch, setActiveBranch] = useState<Branch | null>(null);
  const [activeLevel, setActiveLevel] = useState<ClassLevel | null>(null);

  useBreadcrumb([
    { label: "Academic Settings", url: "/staff/settings/academic" },
    { label: "Grading and Assessment", url: "/staff/settings/academic?step=grading-and-assessment" },
  ]);

  const { data: classLevelData, isLoading } = useGetLevels(activeBranch?.id);
  const branchLevels: Level[] = React.useMemo(() => classLevelData?.data ?? [], [classLevelData]);
  const levels = extractUniqueLevelsByType(classLevelData?.data || []);

  useEffect(() => {
    if (!activeLevel) {
      setActiveLevel(levels[0]);
    }
  }, [activeLevel, levels]);

  useEffect(() => {
    if (branchLevels.length > 0 && !activeTab) {
      setActiveTab(String(branchLevels[0].branchId));
    }
  }, [branchLevels, activeTab]);

  return (
    <section>
      <div className="flex w-full flex-col gap-4">
        <div className="border-border-default mb-5 flex w-full items-start justify-between rounded-xl border bg-[#F6F8FC] p-4 dark:bg-white/5">
          <div>
            <div className="text-text-default text-md font-semibold">Do academic structures differ by school branch?</div>
            <div className="text-text-subtle text-sm font-normal">Turn ON for branch-specific structures. Keep OFF to share one setup.</div>
          </div>
          <Toggle
            withBorder={false}
            checked={branchSpecific}
            onChange={evt => {
              setBranchSpecific(!branchSpecific);
              if (!evt.target.checked) setActiveBranch(null);
            }}
          />
        </div>

        {branchSpecific && (
          <div className="border-border-default mb-5 flex w-full items-center gap-3">
            <BranchTabs
              activeBranch={activeBranch}
              setActiveBranch={branch => {
                setActiveBranch(branch);
                setActiveLevel(null);
              }}
            />
          </div>
        )}

        {isLoading && <Skeleton className="bg-bg-default border-border-default h-100 w-full border" />}

        {!isLoading && (
          <LevelTabsContainer
            levels={levels}
            activeLevel={activeLevel}
            setActiveLevel={setActiveLevel}
            branchId={activeBranch?.id}
            branchSpecific={branchSpecific}
          />
        )}
      </div>

      <div className="border-border-default mt-6 flex items-center justify-between border-t pt-4">
        <Button
          className="bg-bg-default! border-border-default hover:bg-bg-state-ghost-hover! text-text-default h-10! border"
          onClick={() => {
            setIsEditing?.(false);
          }}
        >
          Cancel
        </Button>

        <Button
          type="button"
          onClick={() => {
            setIsEditing?.(false);
          }}
          className="h-10! bg-[#FFB8E8]! text-[#1c1b29]! hover:bg-[#ffa6e2]!"
        >
          Save Changes
        </Button>
      </div>

      {completedSteps && setCompletedSteps && (
        <WizardStepFooter
          onBack={() => router.push(`${pathname}?step=class-and-arms`)}
          onContinue={() => {
            setCompletedSteps([...completedSteps, "grading-and-assessment"]);
            router.push(`${pathname}?step=development-skills`);
          }}
        />
      )}
    </section>
  );
};
