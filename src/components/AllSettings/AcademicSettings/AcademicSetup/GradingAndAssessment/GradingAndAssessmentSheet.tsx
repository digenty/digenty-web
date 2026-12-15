"use client";

import { AddFill, DeleteBin2, Settings4 } from "@digenty/icons";
import { AssessmentType } from "@/api/types";

import { MobileDrawer } from "@/components/MobileDrawer";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAddAssessmentDefault, useGetAssessmentDefault } from "@/hooks/queryHooks/useAssessment";
import { useAddGradingDefault } from "@/hooks/queryHooks/useGrading";
import { useIsMobile } from "@/hooks/useIsMobile";
import { canManageSettings } from "@/lib/permissions/settings";
import { cn } from "@/lib/utils";
import { schoolDefaultSchema, schoolDefaultUpdateSchema } from "@/schema/academic";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { FieldArray, FormikProvider, useFormik } from "formik";
import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/apiError";

type AssessmentRow = { id?: number; name: string; weight: string; includeInMidterm?: boolean };
type GradeRow = { grade: string; upperLimit: string; lowerLimit: string; remark: string };

export type LevelFormValues = {
  assessments: AssessmentRow[];
  grades: GradeRow[];
};

const emptyAssessmentRow = (): AssessmentRow => ({ name: "", weight: "", includeInMidterm: false });
const emptyGradeRow = (): GradeRow => ({ grade: "", upperLimit: "", lowerLimit: "", remark: "" });
const getTotalWeight = (assessments: AssessmentRow[]) => assessments.reduce((sum, a) => sum + (parseFloat(a.weight) || 0), 0);

export const GradingAndAssessmentSheet = ({ branchId, branchSpecific }: { branchId?: number; branchSpecific?: boolean }) => {
  const isMobile = useIsMobile();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [hasExistingAssessment, setHasExistingAssessment] = useState(false);
  const [hasExistingGrading, setHasExistingGrading] = useState(false);

  const { mutateAsync: addAssessmentDefault } = useAddAssessmentDefault();
  const { mutateAsync: addGradingDefault } = useAddGradingDefault();
  const { data: assessmentDefaultData } = useGetAssessmentDefault();

  const formik = useFormik<LevelFormValues>({
    enableReinitialize: true,
    initialValues: {
      assessments: [emptyAssessmentRow()],
      grades: [emptyGradeRow()],
    },
    validationSchema: !hasExistingAssessment && !hasExistingGrading && schoolDefaultSchema,
    onSubmit: async values => {
      const assessmentPayload = {
        branchId,
        branchSpecific,
        assessments: values.assessments.map(assessment => ({
          ...(assessment.id ? { id: assessment.id } : {}),
          name: assessment.name,
          weight: Number(assessment.weight),
          assessmentType: "CONTINUOUS_ASSESSMENT",
          includeInMidterm: !!assessment.includeInMidterm,
        })),
      };

      const gradingPayload = {
        branchId,
        branchSpecific,
        gradingDtoList: values.grades.map(grade => ({
          grade: grade.grade,
          upperLimit: Number(grade.upperLimit),
          lowerLimit: Number(grade.lowerLimit),
          remark: grade.remark,
        })),
      };

      try {
        const results = await Promise.allSettled([addAssessmentDefault(assessmentPayload), addGradingDefault(gradingPayload)]);

        const [assessmentRes, gradingRes] = results;

        if (assessmentRes.status === "fulfilled" && gradingRes.status === "fulfilled") {
          setSheetOpen(false);
          toast({
            title: "Grading & Assessment saved",
            description: "Grading and Assessment settings have been applied to all levels.",
            type: "success",
          });
        } else {
          if (assessmentRes.status === "rejected") {
            const message = getApiErrorMessage(assessmentRes.reason, "Failed to save assessment settings");
            toast({ title: "Assessment Save Failed", description: message, type: "error" });
          }
          if (gradingRes.status === "rejected") {
            const message = getApiErrorMessage(gradingRes.reason, "Failed to save grading settings");
            toast({ title: "Grading Save Failed", description: message, type: "error" });
          }
        }
      } catch (error) {
        toast({
          title: "Submission Error",
          description: "An unexpected error occurred during submission.",
          type: "error",
        });
      }
    },
  });

  useEffect(() => {
    const assessments = assessmentDefaultData?.data?.assessments;
    if (assessments && assessments.length > 0) {
      setHasExistingAssessment(true);
      formik.setFieldValue(
        "assessments",
        assessments.map((a: AssessmentType) => ({
          id: a.id,
          name: a.name,
          weight: a.weight?.toString() || "",
          includeInMidterm: !!a.includeInMidterm,
        })),
      );
    }
  }, [assessmentDefaultData]);

  const totalWeight = getTotalWeight(formik.values.assessments);
  const isOverWeight = totalWeight > 100;

  const ContentNode = (
    <FormikProvider value={formik}>
      <div className="flex flex-col gap-4 p-6">
        {/* Assessment */}
        <div className="rounded-2xl bg-[#F6F8FC] p-2 dark:bg-white/5">
          <div className="text-text-default text-md px-4 py-2 font-semibold">Assessment</div>
          <div className="bg-bg-default shadow-light border-border-default rounded-2xl border px-5 py-6">
            <FieldArray name="assessments">
              {({ remove, push }) => (
                <>
                  <div className="flex flex-col gap-4">
                    {formik.values.assessments.map((_, index) => (
                      <div key={index} className="flex items-center justify-between gap-2">
                        <Input
                          name={`assessments.${index}.name`}
                          value={formik.values.assessments[index].name}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          className="bg-bg-default! border-border-default text-text-default placeholder:text-text-muted/30 h-11! flex-1 border text-sm"
                          placeholder="Continuous Assessment 1"
                        />
                        <div className="bg-bg-default border-border-default flex h-11 w-17 items-center gap-1 rounded-xl border p-1">
                          <Input
                            name={`assessments.${index}.weight`}
                            value={formik.values.assessments[index].weight}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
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
                            checked={!!formik.values.assessments[index].includeInMidterm}
                            onCheckedChange={checked => formik.setFieldValue(`assessments.${index}.includeInMidterm`, checked === true)}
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
        </div>

        {/* Grading */}
        <div className="overflow-x-auto rounded-2xl bg-[#F6F8FC] p-2 dark:bg-white/5">
          <div className="text-text-default text-md px-4 py-2 font-semibold">Grading</div>
          <div className="bg-bg-default shadow-light border-border-default w-full rounded-2xl border px-5 py-6">
            <FieldArray name="grades">
              {({ remove, push }) => (
                <div className="flex flex-col gap-4">
                  {formik.values.grades.map((_, index) => (
                    <div key={index} className="flex flex-col items-center gap-2 md:flex-row">
                      <div className="flex w-full flex-col items-center gap-2 md:flex-row">
                        <div className="flex w-full flex-col gap-2 md:w-14">
                          <Label className="text-text-muted text-sm">Grade</Label>
                          <div className="bg-bg-default border-border-default flex h-11 items-center rounded-xl border">
                            <Input
                              name={`grades.${index}.grade`}
                              value={formik.values.grades[index].grade}
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                              type="text"
                              placeholder="A"
                              className="text-text-default placeholder:text-text-muted/30 h-7! w-full border-none bg-transparent text-sm"
                            />
                          </div>
                        </div>

                        <div className="flex w-full flex-col gap-2">
                          <Label className="text-text-muted text-sm">Score</Label>
                          <div className="flex w-full items-center gap-2">
                            <div className="bg-bg-default border-border-default flex h-11 w-full items-center rounded-xl border">
                              <Input
                                name={`grades.${index}.lowerLimit`}
                                value={formik.values.grades[index].lowerLimit}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                inputMode="numeric"
                                pattern="[0-9]*"
                                min="0"
                                onKeyDown={e => {
                                  if (e.key === "-" || e.key === "e") {
                                    e.preventDefault();
                                  }
                                }}
                                placeholder="70"
                                className="text-text-default placeholder:text-text-muted/30 h-7! w-full border-none bg-transparent text-sm"
                              />
                            </div>
                            <div className="text-text-subtle w-1">-</div>
                            <div className="bg-bg-default border-border-default flex h-11 w-full items-center rounded-xl border">
                              <Input
                                name={`grades.${index}.upperLimit`}
                                value={formik.values.grades[index].upperLimit}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                inputMode="numeric"
                                pattern="[0-9]*"
                                min="0"
                                onKeyDown={e => {
                                  if (e.key === "-" || e.key === "e") {
                                    e.preventDefault();
                                  }
                                }}
                                placeholder="100"
                                className="text-text-default placeholder:text-text-muted/30 h-7! w-full border-none bg-transparent text-sm"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex w-full flex-col gap-2">
                        <Label className="text-text-muted text-sm">Remark</Label>

                        <div className="flex items-center gap-2">
                          <Input
                            name={`grades.${index}.remark`}
                            value={formik.values.grades[index].remark}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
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
                        <Button
                          type="button"
                          className="text-text-subtle hover:bg-bg-none! w-fit bg-none! text-sm"
                          onClick={() => push(emptyGradeRow())}
                        >
                          <AddFill fill="var(--color-icon-default-muted)" className="size-3" /> Add Grade Row
                        </Button>
                      </PermissionCheck>
                    </div>
                  </div>
                </div>
              )}
            </FieldArray>
          </div>
        </div>
      </div>
    </FormikProvider>
  );

  return (
    <div>
      <PermissionCheck permissionUtility={canManageSettings}>
        <Button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="bg-bg-default! border-border-default border-border-darker! text-text-default rounded-md! border shadow-sm"
        >
          <Settings4 fill="var(--color-icon-default-muted)" />
          Set for all levels
        </Button>
      </PermissionCheck>

      {!isMobile && (
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent className="bg-bg-default shadow-light border-border-default w-full overflow-y-auto rounded-2xl border md:mt-4 md:mr-4 md:min-w-130">
            <SheetHeader className="border-border-darker bg-bg-card-subtle rounded-t-md border-b px-4 py-3">
              <VisuallyHidden>
                <SheetTitle>Quick Setup</SheetTitle>
              </VisuallyHidden>
              <div className="text-text-default text-md font-semibold">Set Grading & Assessment for all levels</div>
            </SheetHeader>

            {ContentNode}

            <SheetFooter className="border-border-default border-t px-6 pt-4 pb-8">
              <div className="flex w-full items-center justify-between">
                <SheetClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="bg-bg-default! border-border-default text-text-default hover:text-text-subtle! h-10 border border-none px-3"
                  >
                    Close
                  </Button>
                </SheetClose>
                <PermissionCheck permissionUtility={canManageSettings}>
                  <Button
                    type="button"
                    onClick={() => formik.submitForm()}
                    disabled={isOverWeight}
                    className="h-10 bg-[#FFB8E8]! px-3 text-[#1c1b29]! hover:bg-[#ffa6e2]!"
                  >
                    Apply to all levels
                  </Button>
                </PermissionCheck>
              </div>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      )}

      {/* Mobile */}
      {isMobile && (
        <MobileDrawer open={sheetOpen} setIsOpen={setSheetOpen} title="Quick Setup">
          {ContentNode}
          <SheetFooter className="border-border-default border-t px-6 pt-4 pb-8">
            <div className="flex w-full items-center justify-between">
              <SheetClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="bg-bg-default! border-border-default text-text-default hover:text-text-subtle! h-10 border border-none px-3"
                >
                  Close
                </Button>
              </SheetClose>
              <PermissionCheck permissionUtility={canManageSettings}>
                <Button
                  type="button"
                  onClick={() => formik.submitForm()}
                  disabled={isOverWeight}
                  className="h-10 bg-[#FFB8E8]! px-3 text-[#1c1b29]! hover:bg-[#ffa6e2]!"
                >
                  Apply to all levels
                </Button>
              </PermissionCheck>
            </div>
          </SheetFooter>
        </MobileDrawer>
      )}
    </div>
  );
};
