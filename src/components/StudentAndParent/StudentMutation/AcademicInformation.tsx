"use client";
import { Arm, BranchWithClassLevels, ClassType } from "@/api/types";
import { FieldError } from "@/components/FormField/FieldError";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetArmsByClass } from "@/hooks/queryHooks/useArm";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetClasses } from "@/hooks/queryHooks/useClass";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { cn, getAcademicYears } from "@/lib/utils";
import { terms } from "@/types";
import { FormikProps } from "formik";
import { useEffect, useMemo, useState } from "react";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";
import { AdmissionStatusValues, BoardingStatusValues } from "../constants";
import { StudentInputValues } from "../types";
import { AdmissionNumberClash, AdmissionNumberField } from "./AdmissionNumberField";

export const AcademicInformation = ({
  formik,
  onAdmissionNumberGenerated,
  admissionClash,
  admissionFormatWarning,
}: {
  formik: FormikProps<StudentInputValues>;
  onAdmissionNumberGenerated?: (number: string) => void;
  admissionClash?: AdmissionNumberClash | null;
  admissionFormatWarning?: string;
}) => {
  const [classId, setClassId] = useState<number | null>(null);
  const [branchId, setBranchId] = useState<number | undefined>();

  const { branchIds, isMain, isAdmin, adminBranchIds } = useLoggedInUser();
  const userBranchIds = useMemo(() => branchIds ?? [], [branchIds]);
  const hasFullAccess = isMain || isAdmin || (adminBranchIds?.length ?? 0) > 0;
  const isBranchRestricted = !hasFullAccess && userBranchIds.length > 0;

  const { data: branches, isPending: loadingBranches } = useGetBranches();
  const { data: classes, isPending: loadingClasses } = useGetClasses(branchId);
  const { data: arms, isPending: loadingArms } = useGetArmsByClass(classId);

  const visibleBranches = useMemo(() => {
    if (!branches || !isBranchRestricted) return branches;
    return { data: branches.data.filter((branch: BranchWithClassLevels) => userBranchIds.includes(branch.branch.id)) };
  }, [branches, isBranchRestricted, userBranchIds]);

  useEffect(() => {
    if (isBranchRestricted && !branchId && visibleBranches?.data?.length) {
      const assignedBranch = visibleBranches.data[0].branch;
      formik.setFieldValue("branchId", assignedBranch.id);
      setBranchId(assignedBranch.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBranchRestricted, branchId, visibleBranches]);

  const { handleBlur, handleChange, errors, touched, values } = formik;
  return (
    <div className="border-border-default space-y-6 border-b py-6">
      <h2 className="text-lg font-semibold">Academic Information</h2>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-5">
        <div className="space-y-2">
          <Label htmlFor="branch" className="text-text-default text-sm font-medium">
            Branch <small className="text-text-destructive text-xs">*</small>
          </Label>
          {!visibleBranches || loadingBranches ? (
            <Skeleton className="bg-bg-input-soft h-9 w-full" />
          ) : (
            <Select
              value={branches?.data.find((branch: BranchWithClassLevels) => branch.branch.id === branchId)?.branch.uuid}
              onValueChange={value => {
                const branch = visibleBranches.data?.find((branch: BranchWithClassLevels) => branch.branch.uuid === value);
                formik.setFieldValue("branchId", branch.branch.id);
                setBranchId(branch.branch.id);
              }}
            >
              <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
                <SelectValue placeholder="Branch" />
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-none">
                {visibleBranches.data.map((branch: BranchWithClassLevels) => (
                  <SelectItem key={branch.branch.id} className="text-text-default" value={branch.branch.uuid}>
                    {branch.branch.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <FieldError formik={formik} name="branchId" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="class" className="text-text-default text-sm font-medium">
            Class <small className="text-text-destructive text-xs">*</small>
            {!branchId && <span className="text-text-default text-xs font-light">(Select a branch first)</span>}
          </Label>
          {!classes || loadingClasses ? (
            <Skeleton className="bg-bg-input-soft h-9 w-full" />
          ) : (
            <Select
              disabled={!branchId}
              onValueChange={value => {
                const classObj = classes.data.content?.find((cls: ClassType) => cls.uuid === value);
                formik.setFieldValue("classId", classObj.id);
                setClassId(classObj.id);
              }}
            >
              <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
                <SelectValue placeholder="Class" />
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-none">
                {classes.data.content.map((cls: ClassType) => (
                  <SelectItem key={cls.id} className="text-text-default" value={cls.uuid}>
                    {cls.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <FieldError formik={formik} name="classId" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="arm" className="text-text-default text-sm font-medium">
            Arm <small className="text-text-destructive text-xs">*</small>{" "}
            <span className="text-text-default text-xs font-light">{!classId && "(Select a class first)"}</span>
          </Label>
          {!arms || loadingArms ? (
            <Skeleton className="bg-bg-input-soft h-9 w-full" />
          ) : (
            <Select
              disabled={!classId}
              onValueChange={value => {
                const arm = arms.data?.find((arm: Arm) => arm.uuid === value);
                formik.setFieldValue("armId", arm.id);
              }}
            >
              <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
                <SelectValue placeholder="Arm" />
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-none">
                {arms.data.length === 0 && (
                  <SelectItem disabled className="text-text-default" value="none">
                    No Arms Found
                  </SelectItem>
                )}
                {arms.data.map((arm: Arm) => (
                  <SelectItem key={arm.id} className="text-text-default" value={arm.uuid}>
                    {arm.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <FieldError formik={formik} name="armId" />
        </div>

        <AdmissionNumberField
          formik={formik}
          onGenerated={onAdmissionNumberGenerated}
          clash={admissionClash}
          formatWarning={admissionFormatWarning}
        />

        <div className="space-y-2">
          <Label htmlFor="joinedSchoolSession" className="text-text-default text-sm font-medium">
            Joined School Session<small className="text-text-destructive text-xs">*</small>
          </Label>
          <Select value={values.joinedSchoolSession} onValueChange={value => formik.setFieldValue("joinedSchoolSession", value)}>
            <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
              <SelectValue placeholder="Select Session" />
            </SelectTrigger>
            <SelectContent className="bg-bg-card border-none">
              {getAcademicYears().map(session => (
                <SelectItem key={session} className="text-text-default" value={session}>
                  {session}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError formik={formik} name="joinedSchoolSession" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="nationality" className="text-text-default text-sm font-medium">
            Joined School Term<small className="text-text-destructive text-xs">*</small>
          </Label>
          <Select value={values.joinedSchoolTerm} onValueChange={value => formik.setFieldValue("joinedSchoolTerm", value)}>
            <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
              <SelectValue placeholder="Select Term" />
            </SelectTrigger>
            <SelectContent className="bg-bg-card border-none">
              {terms.map(term => (
                <SelectItem key={term.value} className="text-text-default" value={term.value}>
                  {term.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError formik={formik} name="joinedSchoolTerm" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="boardingStatus" className="text-text-default text-sm font-medium">
            Boarding Status
          </Label>
          <Select value={values.boardingStatus} onValueChange={value => formik.setFieldValue("boardingStatus", value)}>
            <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
              <SelectValue placeholder="Boarding Status" />
            </SelectTrigger>
            <SelectContent className="bg-bg-card border-none">
              {BoardingStatusValues.map(status => (
                <SelectItem key={status.value} className="text-text-default" value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="admissionStatus" className="text-text-default text-sm font-medium">
            Admission Status <small className="text-text-destructive text-xs">*</small>
          </Label>
          <Select value={values.admissionStatus} onValueChange={value => formik.setFieldValue("admissionStatus", value)}>
            <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
              <SelectValue placeholder="Admission Status" />
            </SelectTrigger>
            <SelectContent className="bg-bg-card border-none">
              {AdmissionStatusValues.map(status => (
                <SelectItem key={status.value} className="text-text-default" value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError formik={formik} name="admissionStatus" />
        </div>
      </div>
    </div>
  );
};
