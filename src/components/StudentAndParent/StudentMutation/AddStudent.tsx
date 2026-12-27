"use client";
import { BackLink } from "@/components/BackLink";
import { toast } from "@/components/Toast";
import { Spinner } from "@/components/ui/spinner";
import { useAddStudent } from "@/hooks/queryHooks/useStudent";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { applyConflictFieldError, scrollToFirstError, validateAndFocus } from "@/lib/formErrors";
import { studentSchema } from "@/schema/student";
import { AdmissionStatus, BoardingStatus, Gender } from "@/types";
import { format } from "date-fns";
import { FormikErrors, useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "../../ui/button";
import { StudentInputValues } from "../types";
import { AcademicInformation } from "./AcademicInformation";
import { ContactInformation } from "./ContactInformation";
import { LinkedParents } from "./LinkedParents";
import { LinkParents } from "./LinkParents";
import { PersonalInformation } from "./PersonalInformation";
import { ProfilePicture } from "../ProfilePicture";
import { Tags } from "./Tags";
import { useGetAdmissionNumberDetails } from "@/hooks/queryHooks/useAdmisssion";
import { formatToDynamicRegex } from "@/lib/utils";
import { getApiErrorReason } from "@/lib/apiError";
import {
  getDuplicateMatches,
  getExistingStudent,
  isDuplicateAdmissionNumberError,
  isExactDuplicateStudentError,
  isPossibleDuplicateStudentError,
  StudentMatch,
  studentPath,
} from "@/lib/studentDuplicates";
import { AdmissionNumberClash } from "./AdmissionNumberField";
import { DuplicateStudentDialog } from "./DuplicateStudentDialog";

const PERSONAL_FIELDS = ["firstName", "lastName", "gender", "dateOfBirth", "nationality", "stateOfOrigin"];

export const AddStudent = () => {
  const router = useRouter();
  const [date, setDate] = useState<Date | undefined>();
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [avatar, setAvatar] = useState<string>();
  const [step, setStep] = useState(1);
  const [selectedParents, setSelectedParents] = useState<{ id: number; fullName: string; image: string | null }[]>([]);
  // Tracks a backend-generated admission number so the client-side format check (which doesn't
  // know about school-specific tokens like a class-level segment) doesn't reject it.
  const [generatedAdmissionNumber, setGeneratedAdmissionNumber] = useState<string | null>(null);
  // 409 DUPLICATE_ADMISSION_NUMBER: shown by the admission number field, with a link to who holds it.
  const [admissionClash, setAdmissionClash] = useState<AdmissionNumberClash | null>(null);
  // 409 POSSIBLE_DUPLICATE_STUDENT: asks the user to confirm before the same body is resent with allowDuplicate.
  const [duplicateDialog, setDuplicateDialog] = useState<{ message?: string; matches: StudentMatch[] } | null>(null);

  useBreadcrumb([
    { label: "Student & Parent Record", url: "/staff/student-and-parent-record" },
    { label: "Students", url: "/staff/student-and-parent-record?tab=Students" },
    { label: "Add Student", url: "" },
  ]);

  const { mutate, isPending } = useAddStudent();
  const { data: admissionResponse } = useGetAdmissionNumberDetails();

  const admissionFormat = () => {
    const prefix = admissionResponse?.data?.prefix;
    const numberFormat = admissionResponse?.data?.numberFormat;
    const padding = admissionResponse?.data?.padding;
    const startingNumber = admissionResponse?.data?.startingNumber;
    const separator = admissionResponse?.data?.separator || "";

    const seq = String(parseInt(startingNumber) || 1).padStart(Number(padding) || 2, "0");
    return [prefix, numberFormat, seq].filter(Boolean).join(separator);
  };

  const matchesDynamicAdmissionFormat = (input: string, formatExample: string, padding: number) => {
    const regex = formatToDynamicRegex(formatExample, padding);
    if (!regex) return false;

    return regex.test(input);
  };

  const formik = useFormik<StudentInputValues>({
    initialValues: {
      firstName: "",
      lastName: "",
      middleName: "",
      email: "",
      // No default choice: an untouched field must be reported as missing, not saved as a guess.
      gender: "" as Gender,
      boardingStatus: BoardingStatus.Day,
      dateOfBirth: "",
      address: "",
      emergencyContactName: "",
      emergencyContact: "",
      phoneNumber: "",
      secondaryPhoneNumber: "",
      admissionNumber: "",
      admissionStatus: AdmissionStatus.Active,
      medicalInformation: "",
      nationality: "",
      stateOfOrigin: "",
      joinedSchoolTerm: "",
      joinedSchoolSession: "",

      branchId: null,
      classId: null,
      armId: null,
    },
    validationSchema: studentSchema,
    validate: values => {
      const errors: FormikErrors<StudentInputValues> = {};
      if (!values.admissionNumber.trim()) errors.admissionNumber = "Admission Number is required!";
      return errors;
    },
    onSubmit: () => handleSubmit(),
  });

  const typedAdmissionNumber = formik.values.admissionNumber.trim();
  const admissionFormatWarning =
    typedAdmissionNumber &&
    typedAdmissionNumber !== generatedAdmissionNumber &&
    admissionResponse?.data?.prefix &&
    !matchesDynamicAdmissionFormat(typedAdmissionNumber, admissionFormat(), admissionResponse.data.padding)
      ? `This does not match your school's format, for example ${admissionFormat()}. You can still save it.`
      : undefined;

  const sendRequest = (values: StudentInputValues, allowDuplicate = false) => {
    // A second submit while one is in flight would race the first on the admission number constraint.
    if (isPending) return;
    mutate(
      {
        ...values,
        ...(allowDuplicate && { allowDuplicate: true }),
        dateOfBirth: values.dateOfBirth ? format(new Date(values.dateOfBirth), "yyyy-MM-dd") : values.dateOfBirth,
        tags,
        linkedParents: selectedParents.map(parent => parent.id),
        image: avatar,
      },
      {
        onSuccess: data => {
          setDuplicateDialog(null);
          toast({
            title: `Successfully added ${data.data.firstName} ${data.data.lastName}`,
            description: data.message,
            type: "success",
          });
          router.back();
        },
        onError: error => {
          if (isPossibleDuplicateStudentError(error)) {
            setDuplicateDialog({ message: getApiErrorReason(error), matches: getDuplicateMatches(error) });
            return;
          }
          setDuplicateDialog(null);
          if (isDuplicateAdmissionNumberError(error)) {
            // Don't fetch a replacement number: the user's earlier save may have worked, so point at the record that holds it.
            setAdmissionClash({
              admissionNumber: values.admissionNumber.trim(),
              message: getApiErrorReason(error) ?? "This admission number is already in use.",
              existingStudent: getExistingStudent(error),
            });
            formik.setFieldTouched("admissionNumber", true, false);
            setStep(3);
            scrollToFirstError();
            return;
          }
          if (applyConflictFieldError(error, formik.setFieldError)) {
            formik.setFieldTouched("phoneNumber", true, false);
            scrollToFirstError();
          }
          toast({
            title: "Could not add student",
            // An exact copy can't be overridden: if it really is a different child, one detail must differ.
            description: isExactDuplicateStudentError(error)
              ? `${getApiErrorReason(error)}. Search the student list for the existing record. If this is a different child, change a detail such as the first or middle name.`
              : getApiErrorReason(error),
            type: "error",
          });
        },
      },
    );
  };

  // Marks every missing field at once. On a phone the form is split in steps, so go back to the step with the first problem.
  const handleSubmit = async () => {
    if (isPending) return;
    const invalid = await validateAndFocus(formik);
    if (invalid.length > 0) {
      setStep(invalid.some(field => PERSONAL_FIELDS.includes(field)) ? 1 : invalid.includes("address") ? 2 : 3);
      return;
    }
    sendRequest(formik.values);
  };

  const handleSteps = () => {
    if (step < 3) {
      setStep(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(prev => prev - 1);
    } else {
      router.push("/staff/student-and-parent-record?tab=Students");
    }
  };

  return (
    <div className="flex h-screen flex-col">
      {open && <LinkParents open={open} setOpen={setOpen} selectedParents={selectedParents} setSelectedParents={setSelectedParents} />}

      <DuplicateStudentDialog
        open={!!duplicateDialog}
        setOpen={open => !open && setDuplicateDialog(null)}
        message={duplicateDialog?.message}
        matches={duplicateDialog?.matches ?? []}
        creating={isPending}
        onSameChild={match => router.replace(studentPath(match.studentId))}
        onCreateAnyway={() => sendRequest(formik.values, true)}
      />

      <div className="px-4 pt-3 md:hidden">
        <BackLink href="/staff/student-and-parent-record?tab=Students" />
      </div>

      <div className="border-border-default bg-bg-card-subtle flex justify-between border-b px-4 py-3 md:px-30 xl:px-70">
        <h1 className="text-text-default text-base font-semibold">
          Add <span className="hidden md:inline">New</span> Student
        </h1>
        <div className="bg-bg-badge-default text-text-subtle border-border-default flex h-6 w-8.5 items-center justify-center rounded-md border p-1 text-sm md:hidden">
          {step}/3
        </div>
      </div>

      <form
        noValidate
        onSubmit={e => {
          e.preventDefault();
          handleSubmit();
        }}
        className="text-text-default flex-1 px-4 pt-4 md:px-30 md:pt-8 xl:px-70"
      >
        <div className="block md:hidden">
          {step === 1 && (
            <div>
              <ProfilePicture setAvatar={setAvatar} />
              <PersonalInformation date={date} setDate={setDate} formik={formik} />
            </div>
          )}

          {step === 2 && <ContactInformation formik={formik} />}

          {step === 3 && (
            <AcademicInformation
              formik={formik}
              onAdmissionNumberGenerated={setGeneratedAdmissionNumber}
              admissionClash={admissionClash}
              admissionFormatWarning={admissionFormatWarning}
            />
          )}

          {/* Tags */}
          {step === 3 && <Tags tags={tags} setTags={setTags} />}

          {/* Linked Parents */}
          {step === 2 && <LinkedParents setOpen={setOpen} setSelectedParents={setSelectedParents} selectedParents={selectedParents} />}
        </div>

        <div className="hidden md:block">
          <ProfilePicture setAvatar={setAvatar} />
          <PersonalInformation date={date} setDate={setDate} formik={formik} />
          <ContactInformation formik={formik} />
          <AcademicInformation
            formik={formik}
            onAdmissionNumberGenerated={setGeneratedAdmissionNumber}
            admissionClash={admissionClash}
            admissionFormatWarning={admissionFormatWarning}
          />
          <Tags tags={tags} setTags={setTags} />
          <LinkedParents setOpen={setOpen} setSelectedParents={setSelectedParents} selectedParents={selectedParents} />
        </div>

        <div className="border-border-default bg-bg-default bottom-0 w-full border-t py-3">
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              onClick={() => handleBack()}
              className="bg-bg-state-soft text-text-subtle hover:bg-bg-state-soft-hover! h-7! text-sm"
            >
              {step > 1 ? "Back" : "Cancel"}
            </Button>

            {/* Desktop Submit button */}
            <Button
              type="submit"
              disabled={isPending}
              className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default hidden h-7! md:flex"
            >
              {isPending && <Spinner className="text-text-white-default" />}
              Add Student
            </Button>

            {/* Mobile Next/Submit button */}
            <Button
              type="button"
              onClick={() => handleSteps()}
              disabled={isPending}
              className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default flex h-7! md:hidden"
            >
              {isPending && <Spinner className="text-text-white-default" />}
              {step === 3 ? "Add Student" : "Next"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
