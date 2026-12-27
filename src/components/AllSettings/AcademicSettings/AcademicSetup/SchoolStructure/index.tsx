"use client";

import { AddFill, Map } from "@digenty/icons";
import { BranchWithClassLevels, LevelType, NewBranchForm, SchoolStructurePayload, Term, Terms } from "@/api/types";
import { DateRangePicker } from "@/components/DatePicker";
import { ErrorComponent } from "@/components/Error/ErrorComponent";

import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { toast } from "@/components/Toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useAddSchoolStructure, useGetActiveSession, useUpdateAcademic } from "@/hooks/queryHooks/useAcademic";
import { useAddBranch, useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useAddLevel, useDeleteLevel } from "@/hooks/queryHooks/useLevel";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { WizardStepFooter } from "../WizardStepFooter";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canManageSettings } from "@/lib/permissions/settings";
import { getAcademicYears } from "@/lib/utils";
import { schoolStructureSchema } from "@/schema/academic";
import { LEVELS } from "@/store/classes";
import { terms } from "@/types";
import { format, parseISO } from "date-fns";
import { useFormik } from "formik";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/apiError";
import { getTermDateProblems } from "@/lib/term";
import { viewStudentsAction } from "@/lib/academicStructureCache";
import { canManageClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";

export type SchoolStructureHandle = {
  submit: () => Promise<boolean>;
};

type TermDates = {
  firstTermStart?: Date | undefined;
  firstTermEnd?: Date | undefined;
  secondTermStart?: Date | undefined;
  secondTermEnd?: Date | undefined;
  thirdTermStart?: Date | undefined;
  thirdTermEnd?: Date | undefined;
};

type FormValues = {
  name: string;
  currentTerm: string;
  termDates: TermDates;
  branchLevels: Record<number, string[]>;
};

const emptyNewBranch = (): NewBranchForm => ({
  id: crypto.randomUUID(),
  branchName: "",
  address: "",
  levels: [],
  isSubmitting: false,
});

const defaultTermDates: TermDates = {};

const mapApiToFormik = (data: Terms): FormValues => {
  const termsMap: Record<string, Term> = {};
  data.terms.forEach((t: Term) => {
    termsMap[t.term] = t;
  });

  return {
    name: data.academicSessionName,
    currentTerm: data.terms.find((t: Term) => t.isActiveTerm)?.term || "",
    termDates: {
      firstTermStart: termsMap.FIRST?.startDate ? parseISO(termsMap.FIRST.startDate) : undefined,
      firstTermEnd: termsMap.FIRST?.endDate ? parseISO(termsMap.FIRST.endDate) : undefined,
      secondTermStart: termsMap.SECOND?.startDate ? parseISO(termsMap.SECOND.startDate) : undefined,
      secondTermEnd: termsMap.SECOND?.endDate ? parseISO(termsMap.SECOND.endDate) : undefined,
      thirdTermStart: termsMap.THIRD?.startDate ? parseISO(termsMap.THIRD.startDate) : undefined,
      thirdTermEnd: termsMap.THIRD?.endDate ? parseISO(termsMap.THIRD.endDate) : undefined,
    },
    branchLevels: {},
  };
};

export const SchoolStructure = ({ setCompletedSteps, completedSteps }: { setCompletedSteps: (step: string[]) => void; completedSteps: string[] }) => {
  const router = useRouter();
  const pathname = usePathname();
  const loggedInUser = useLoggedInUser();
  const schoolID = loggedInUser?.schoolId;
  const canRemoveLevels = canManageClassesAndSubjects(loggedInUser?.permissions);

  useBreadcrumb([
    {
      label: "Academic Settings",
      url: "/settings/academic",
    },
    {
      label: "School Structure",
      url: pathname,
    },
  ]);

  const { data: academicData } = useGetTerms(schoolID);
  const { mutateAsync: updateAcademic, isPending: isUpdating } = useUpdateAcademic();
  const { data: branchesData, isFetching: isLoadingBranches, refetch: refetchBranches, isError } = useGetBranches();
  const existingBranches: BranchWithClassLevels[] = branchesData?.data ?? [];

  const [newBranches, setNewBranches] = useState<NewBranchForm[]>([]);
  const { mutateAsync: submitSchoolStructure, isPending: isSubmitting } = useAddSchoolStructure();
  const { mutateAsync: createBranch } = useAddBranch();
  const { mutateAsync: addLevel, isPending: isAddingLevel } = useAddLevel();
  const { mutateAsync: removeLevel, isPending: isRemovingLevel } = useDeleteLevel();
  const { data: session } = useGetActiveSession();
  const activeSession = session?.data;

  const isEditMode = !!academicData?.data;

  const formik = useFormik<FormValues>({
    initialValues: {
      name: getAcademicYears(new Date().getFullYear() - 1)[0],
      currentTerm: "",
      termDates: defaultTermDates,
      branchLevels: {},
    },
    validationSchema: schoolStructureSchema,
    onSubmit: async values => {
      const { termDates } = values;

      const termsInOrder = [
        { label: "First term", start: termDates.firstTermStart, end: termDates.firstTermEnd },
        { label: "Second term", start: termDates.secondTermStart, end: termDates.secondTermEnd },
        { label: "Third term", start: termDates.thirdTermStart, end: termDates.thirdTermEnd },
      ];
      const dateProblems = getTermDateProblems(termsInOrder).flatMap((problem, i) =>
        problem ? [`${termsInOrder[i].label}: ${problem.toLowerCase()}`] : [],
      );
      if (dateProblems.length > 0) {
        toast({ title: "Check the term dates", description: `${dateProblems.join(" · ")}.`, type: "error" });
        return false;
      }

      const branchesAndLevelsDtos = existingBranches
        .filter(branch => (values.branchLevels[branch.branch.id] ?? []).length > 0)
        .map(branch => ({
          branchId: branch.branch.id,
          levels: values.branchLevels[branch.branch.id],
        }));

      if (!isEditMode && branchesAndLevelsDtos.length === 0) {
        toast({
          title: "Select levels for at least one branch",
          description: "Please select at least one level for a branch before proceeding.",
          type: "warning",
        });
        return false;
      }

      const payload: SchoolStructurePayload = {
        name: values.name,
        currentTerm: values.currentTerm,
        firstTermStartDate: termDates.firstTermStart ? format(termDates.firstTermStart, "yyyy-MM-dd") : "",
        firstTermEndDate: termDates.firstTermEnd ? format(termDates.firstTermEnd, "yyyy-MM-dd") : "",
        secondTermStartDate: termDates.secondTermStart ? format(termDates.secondTermStart, "yyyy-MM-dd") : "",
        secondTermEndDate: termDates.secondTermEnd ? format(termDates.secondTermEnd, "yyyy-MM-dd") : "",
        thirdTermStartDate: termDates.thirdTermStart ? format(termDates.thirdTermStart, "yyyy-MM-dd") : "",
        thirdTermEndDate: termDates.thirdTermEnd ? format(termDates.thirdTermEnd, "yyyy-MM-dd") : "",
        branchesAndLevelsDtos,
      };

      if (isEditMode && schoolID && activeSession) {
        await updateAcademic(
          {
            payload: {
              name: values.name,
              currentTerm: values.currentTerm,
              firstTermStartDate: termDates.firstTermStart ? format(termDates.firstTermStart, "yyyy-MM-dd") : "",
              firstTermEndDate: termDates.firstTermEnd ? format(termDates.firstTermEnd, "yyyy-MM-dd") : "",
              secondTermStartDate: termDates.secondTermStart ? format(termDates.secondTermStart, "yyyy-MM-dd") : "",
              secondTermEndDate: termDates.secondTermEnd ? format(termDates.secondTermEnd, "yyyy-MM-dd") : "",
              thirdTermStartDate: termDates.thirdTermStart ? format(termDates.thirdTermStart, "yyyy-MM-dd") : "",
              thirdTermEndDate: termDates.thirdTermEnd ? format(termDates.thirdTermEnd, "yyyy-MM-dd") : "",
            },
            sessionId: activeSession.id,
          },
          {
            onSuccess: () => {
              toast({ title: "Academic session updated", type: "success" });
              router.push(`${pathname}?step=class-and-arms`);
            },
            onError: error => {
              toast({
                title: "Failed to update academic session",
                description: getApiErrorMessage(error, "Something went wrong. Please try again."),
                type: "error",
              });
            },
          },
        );
      } else {
        await submitSchoolStructure(payload, {
          onSuccess: () => {
            toast({ title: "School structure saved", type: "success" });

            setCompletedSteps([...completedSteps, "school-structure"]);
            router.push(`${pathname}?step=class-and-arms`);
          },
          onError: error => {
            toast({
              title: "Failed to save school structure",
              description: getApiErrorMessage(error, "Something went wrong. Please try again."),
              type: "error",
            });
          },
        });
      }
    },
  });

  const setTermDate = useCallback(
    (field: keyof TermDates, value: Date | undefined) => {
      formik.setFieldValue("termDates", {
        ...formik.values.termDates,
        [field]: value,
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [formik.values.termDates],
  );

  useEffect(() => {
    if (academicData?.data) {
      const mapped = mapApiToFormik(academicData.data);
      formik.setValues(prev => ({
        ...prev,
        name: mapped.name,
        currentTerm: mapped.currentTerm,
        termDates: mapped.termDates,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [academicData]);

  useEffect(() => {
    if (existingBranches.length === 0) return;

    const hasUserSelection = Object.keys(formik.values.branchLevels).length > 0;

    if (hasUserSelection) return;

    const branchLevels: Record<number, string[]> = {};

    existingBranches.forEach(branch => {
      branchLevels[branch.branch.id] = branch.classLevels.map(l => l.levelType);
    });

    formik.setFieldValue("branchLevels", branchLevels);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingBranches]);

  const toggleExistingBranchLevel = (branchId: number, level: string) => {
    const current = formik.values.branchLevels[branchId] ?? [];
    const isSavedLevel = existingBranches.find(b => b.branch.id === branchId)?.classLevels.some(l => l.levelType === level);
    // Unticking a saved level deletes it, which the server only allows with manage_classes_subjects.
    if (current.includes(level) && isSavedLevel && !canRemoveLevels) {
      toast({
        title: "You can't remove this level",
        description: "Removing a level needs permission to manage classes and subjects.",
        type: "warning",
      });
      return;
    }
    const updated = current.includes(level) ? current.filter(l => l !== level) : [...current, level];
    formik.setFieldValue("branchLevels", {
      ...formik.values.branchLevels,
      [branchId]: updated,
    });
  };

  const handleSaveBranchLevels = async (branch: BranchWithClassLevels, levelsToAdd: string[], levelsToRemove: string[]) => {
    if (levelsToAdd.length === 0 && levelsToRemove.length === 0) return;

    try {
      await Promise.all([
        ...levelsToAdd.map(levelType =>
          addLevel({
            name: levelType,
            levelType: levelType as LevelType,
            branchId: branch.branch.id,
          }),
        ),
        ...levelsToRemove.map(levelType => {
          const existing = branch.classLevels.find(l => l.levelType === levelType);
          if (!existing) return Promise.resolve();
          return removeLevel(existing.id);
        }),
      ]);
      await refetchBranches();
      toast({ title: "Levels updated", description: `Levels updated for ${branch.branch.name}.`, type: "success" });
    } catch (error: unknown) {
      // Some of the changes may have gone through; re-sync the ticks with what the server now has.
      refetchBranches();
      const message = getApiErrorMessage(error, "Something went wrong. Please try again.");
      toast({
        title: "Failed to update levels",
        description: message,
        type: "error",
        button: viewStudentsAction(error, router.push, { branchId: branch.branch.id }),
      });
    }
  };

  const updateNewBranch = (id: string, field: keyof NewBranchForm, value: string | string[] | boolean) => {
    setNewBranches(prev => prev.map(b => (b.id === id ? { ...b, [field]: value } : b)));
  };

  const toggleNewBranchLevel = (id: string, level: string) => {
    setNewBranches(prev =>
      prev.map(b => {
        if (b.id !== id) return b;
        const updated = b.levels.includes(level) ? b.levels.filter(l => l !== level) : [...b.levels, level];
        return { ...b, levels: updated };
      }),
    );
  };

  const handleAddBranch = async (id: string) => {
    const branch = newBranches.find(b => b.id === id);
    if (!branch) return;

    if (!branch.branchName.trim()) {
      toast({ title: "Branch name is required", description: "Please enter a name for the branch.", type: "warning" });
      return;
    }
    if (branch.levels.length === 0) {
      toast({ title: "Select at least one level", description: "Please select at least one level for this branch.", type: "warning" });
      return;
    }

    updateNewBranch(id, "isSubmitting", true);

    try {
      await createBranch({
        branchDtos: [{ branchName: branch.branchName, address: branch.address, levels: branch.levels }],
      });

      setNewBranches(prev => prev.filter(b => b.id !== id));
      await refetchBranches();
      toast({ title: "Branch created", description: `${branch.branchName} has been added successfully.`, type: "success" });
    } catch (error: unknown) {
      updateNewBranch(id, "isSubmitting", false);

      const message = getApiErrorMessage(error, "Something went wrong. Please try again.");
      toast({ title: "Failed to create branch", description: message, type: "error" });
    }
  };

  const handleCancelNewBranch = (id: string) => {
    setNewBranches(prev => prev.filter(b => b.id !== id));
  };

  const { termDates } = formik.values;

  return (
    <section>
      <div className="flex w-full flex-col gap-4">
        <h2 className="text-text-default text-lg font-semibold md:text-xl">Academic session &amp; terms</h2>

        <div className="border-border-default grid w-full grid-cols-1 items-center gap-6 border-b pb-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label className="text-text-default text-sm font-medium">
              Academic Session <span className="text-text-destructive text-sm">*</span>
            </Label>
            <Select value={formik.values.name} onValueChange={val => formik.setFieldValue("name", val)}>
              <SelectTrigger className="text-text-muted bg-bg-default! border-border-default w-full border text-sm font-normal">
                <SelectValue placeholder="Select Session" />
              </SelectTrigger>
              <SelectContent className="bg-bg-default shadow-light border-border-default">
                {getAcademicYears(new Date().getFullYear() - 2).map(session => (
                  <SelectItem key={session} className="text-text-default" value={session}>
                    {session}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formik.touched.name && formik.errors.name && <p className="text-text-destructive text-xs">{formik.errors.name}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-text-default text-sm font-medium">
              Current Term <span className="text-text-destructive text-sm">*</span>
            </Label>
            <Select value={formik.values.currentTerm} onValueChange={val => formik.setFieldValue("currentTerm", val)}>
              <SelectTrigger className="text-text-muted bg-bg-default! border-border-default w-full border text-sm font-normal">
                <SelectValue placeholder="Select Term" />
              </SelectTrigger>
              <SelectContent className="bg-bg-default shadow-light border-border-default">
                {terms.map(term => (
                  <SelectItem key={term.label} className="text-text-default" value={term.value}>
                    {term.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formik.touched.currentTerm && formik.errors.currentTerm && <p className="text-text-destructive text-xs">{formik.errors.currentTerm}</p>}
          </div>

          <DateRangePicker label="First Term Start Date" date={termDates.firstTermStart} setDate={value => setTermDate("firstTermStart", value)} />
          <DateRangePicker label="First Term End Date" date={termDates.firstTermEnd} setDate={value => setTermDate("firstTermEnd", value)} />
          <DateRangePicker label="Second Term Start Date" date={termDates.secondTermStart} setDate={value => setTermDate("secondTermStart", value)} />
          <DateRangePicker label="Second Term End Date" date={termDates.secondTermEnd} setDate={value => setTermDate("secondTermEnd", value)} />
          <DateRangePicker label="Third Term Start Date" date={termDates.thirdTermStart} setDate={value => setTermDate("thirdTermStart", value)} />
          <DateRangePicker label="Third Term End Date" date={termDates.thirdTermEnd} setDate={value => setTermDate("thirdTermEnd", value)} />
        </div>

        {isLoadingBranches && <Skeleton className="bg-bg-default! border-border-default h-100 w-full border" />}
        {isError && (
          <div className="flex items-center justify-center py-6">
            <ErrorComponent
              title="Couldn't load branch"
              description="This is our problem, we are looking into it so as to serve you better"
              // buttonText="Go to the Home page"
            />
          </div>
        )}

        {!isLoadingBranches && existingBranches.length > 0 && (
          <div className="flex flex-col gap-6">
            {existingBranches.map(branch => {
              const originalLevels = branch.classLevels.map(l => l.levelType as string);
              const selectedLevels = formik.values.branchLevels[branch.branch.id] ?? [];
              const levelsToAdd = selectedLevels.filter(l => !originalLevels.includes(l));
              const levelsToRemove = originalLevels.filter(l => !selectedLevels.includes(l));
              const hasLevelChanges = levelsToAdd.length > 0 || levelsToRemove.length > 0;
              const isBusyWithLevels = isAddingLevel || isRemovingLevel;

              return (
                <div key={branch.branch.id} className="rounded-2xl bg-[#F6F8FC] p-2 dark:bg-white/5">
                  <div className="flex items-center justify-between px-5 py-2">
                    <Badge className="bg-bg-badge-default! text-text-subtle rounded-md">{branch.branch.name}</Badge>
                  </div>
                  <div className="bg-bg-default shadow-light flex flex-col gap-4 rounded-2xl px-5 py-6">
                    <div className="flex flex-col gap-2">
                      <Label className="text-text-default text-sm font-medium">Branch Name</Label>
                      <Input
                        className="bg-bg-default! border-border-default text-text-muted rounded-xl border"
                        disabled
                        value={String(branch.branch.name)}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="text-text-default text-sm font-medium">
                        <Map fill="var(--color-icon-default-muted)" /> Branch Address
                      </Label>
                      <Input
                        className="bg-bg-default! border-border-default text-text-muted rounded-xl border"
                        disabled
                        value={String(branch.branch.address)}
                      />
                    </div>
                    <div className="border-border-default rounded-xl border p-3">
                      <div className="text-text-default mb-3 text-sm font-medium">Select Levels</div>
                      <div className="flex flex-wrap gap-3">
                        {LEVELS.map(level => {
                          const checked = selectedLevels.includes(level.value);
                          return (
                            <div
                              key={level.value}
                              onClick={() => toggleExistingBranchLevel(branch.branch.id, level.value)}
                              className="bg-bg-default shadow-light text-text-default border-border-darker flex h-8 cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-sm shadow-xs md:h-9"
                            >
                              <Checkbox checked={checked} onCheckedChange={() => toggleExistingBranchLevel(branch.branch.id, level.value)} />
                              {level.label}
                            </div>
                          );
                        })}
                      </div>

                      {hasLevelChanges && (
                        <div className="mt-3 flex justify-end">
                          <PermissionCheck permissionUtility={canManageSettings}>
                            <Button
                              type="button"
                              disabled={isBusyWithLevels}
                              onClick={() => handleSaveBranchLevels(branch, levelsToAdd, levelsToRemove)}
                              className="h-10! w-fit bg-[#FFB8E8]! text-[#1c1b29]! hover:bg-[#ffa6e2]!"
                            >
                              {isBusyWithLevels && <Spinner className="text-text-white-default size-3" />}
                              Save Levels
                            </Button>
                          </PermissionCheck>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {newBranches.length > 0 && (
          <div className="flex flex-col gap-6">
            {newBranches.map(branch => (
              <div key={branch.id} className="rounded-2xl bg-[#F6F8FC] p-2 dark:bg-white/5">
                <div className="bg-bg-default shadow-light flex flex-col gap-4 rounded-2xl px-5 py-6">
                  <div className="flex flex-col gap-2">
                    <Label className="text-text-default text-sm font-medium">Branch Name</Label>
                    <Input
                      className="bg-bg-default! border-border-default text-text-muted rounded-xl border"
                      placeholder="e.g Lawanson Branch"
                      value={branch.branchName}
                      onChange={e => updateNewBranch(branch.id, "branchName", e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-text-default text-sm font-medium">
                      <Map fill="var(--color-icon-default-muted)" /> Branch Address
                    </Label>
                    <Input
                      className="bg-bg-default! border-border-default text-text-muted rounded-xl border"
                      placeholder="e.g 11 example street"
                      value={branch.address}
                      onChange={e => updateNewBranch(branch.id, "address", e.target.value)}
                    />
                  </div>
                  <div className="border-border-default rounded-xl border p-3">
                    <div className="text-text-default mb-3 text-sm font-medium">Select Levels</div>
                    <div className="flex flex-wrap gap-3">
                      {LEVELS.map(level => {
                        const selected = branch.levels.includes(level.value);
                        return (
                          <div
                            key={level.value}
                            onClick={() => toggleNewBranchLevel(branch.id, level.value)}
                            className="bg-bg-default shadow-light text-text-default border-border-darker flex h-8 cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-sm shadow-xs md:h-9"
                          >
                            <Checkbox checked={selected} onCheckedChange={() => toggleNewBranchLevel(branch.id, level.value)} />
                            {level.label}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between px-2 py-2">
                  <Button
                    type="button"
                    className="bg-bg-default! border-border-default hover:bg-bg-state-ghost-hover! text-text-muted h-10! w-fit border"
                    onClick={() => handleCancelNewBranch(branch.id)}
                    disabled={branch.isSubmitting}
                  >
                    Cancel
                  </Button>
                  <PermissionCheck permissionUtility={canManageSettings}>
                    <Button
                      type="button"
                      className="h-10! w-fit bg-[#FFB8E8]! text-[#1c1b29]! hover:bg-[#ffa6e2]!"
                      onClick={() => handleAddBranch(branch.id)}
                      disabled={branch.isSubmitting}
                    >
                      {branch.isSubmitting && <Spinner className="text-text-white-default size-3" />}
                      Add
                    </Button>
                  </PermissionCheck>
                </div>
              </div>
            ))}
          </div>
        )}

        <PermissionCheck permissionUtility={canManageSettings}>
          <Button
            type="button"
            className="text-text-default bg-bg-default! border-border-default hover:bg-bg-state-ghost-hover! w-fit border text-sm"
            onClick={() => setNewBranches(prev => [...prev, emptyNewBranch()])}
          >
            <AddFill fill="var(--color-icon-default-muted)" className="size-3" /> Add Branch
          </Button>
        </PermissionCheck>
      </div>

      <WizardStepFooter
        backDisabled
        onContinue={() => formik.handleSubmit()}
        continueDisabled={isSubmitting || isUpdating}
        isLoading={isSubmitting}
      />
    </section>
  );
};

SchoolStructure.displayName = "SchoolStructure";
