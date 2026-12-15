"use client";
import { BackLink } from "@/components/BackLink";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useEditStudent, useGetStudent } from "@/hooks/queryHooks/useStudent";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { applyConflictFieldError } from "@/lib/formErrors";
import { studentSchema } from "@/schema/student";
import { AdmissionStatus, BoardingStatus, Gender } from "@/types";
import { format } from "date-fns";
import { FormikErrors, useFormik } from "formik";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { StudentInputValues } from "../../types";
import { LinkParents } from "../LinkParents";
import { LinkedParents } from "../LinkedParents";
import { AcademicInformation } from "./AcademicInformation";
import { ContactInformation } from "./ContactInformation";
import { PersonalInformation } from "./PersonalInformation";
import { ProfilePicture } from "../../ProfilePicture";
import { Tags } from "./Tags";
import { useGetAdmissionNumberDetails } from "@/hooks/queryHooks/useAdmisssion";
import { formatToDynamicRegex } from "@/lib/utils";
import { getApiErrorReason } from "@/lib/apiError";
import { getExistingStudent, isDuplicateAdmissionNumberError, isExactDuplicateStudentError } from "@/lib/studentDuplicates";
import { AdmissionNumberClash } from "../AdmissionNumberField";

export const EditStudent = () => {
  const router = useRouter();
  const pathname = usePathname();
  const studentId = pathname.split("/")[4] ?? "";

  const { data, isPending: loadingStudent } = useGetStudent(Number(studentId));
  const [date, setDate] = useState<Date | undefined>();
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [avatar, setAvatar] = useState<string>();
  const [step, setStep] = useState(1);
  const [selectedParents, setSelectedParents] = useState<{ id: number; fullName: string; image: string | null }[]>([]);
  // Tracks a backend-generated admission number so the client-side format check (which doesn't
  // know about school-specific tokens like a class-level segment) doesn't reject it.
  const [generatedAdmissionNumber, setGeneratedAdmissionNumber] = useState<string | null>(null);
  const [admissionClash, setAdmissionClash] = useState<AdmissionNumberClash | null>(null);

  useBreadcrumb([
    { label: "Student & Parent Record", url: "/staff/student-and-parent-record" },
    { label: "Students", url: "/staff/student-and-parent-record?tab=Students" },
    { label: "Edit Student", url: "" },
  ]);

  const { mutate, isPending } = useEditStudent();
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
      gender: Gender.Female,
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
      // departmentId: null,
      armId: null,
    },
    validationSchema: studentSchema,
    validate: values => {
      const errors: FormikErrors<StudentInputValues> = {};
      const isGenerated = !!values.admissionNumber && values.admissionNumber === generatedAdmissionNumber;
      if (
        !isGenerated &&
        admissionResponse &&
        !matchesDynamicAdmissionFormat(values.admissionNumber, admissionFormat(), admissionResponse?.data?.padding)
      ) {
        errors.admissionNumber = `Please enter a valid admission number in the format ${admissionFormat()}`;
      }
      return errors;
    },
    enableReinitialize: true,
    onSubmit: values => sendRequest(values),
  });

  // Sent without client-side validation gating, so the API decides what is missing and its message is toasted.
  const sendRequest = (values: StudentInputValues) => {
    if (isPending) return;
    mutate(
      {
        ...values,
        dateOfBirth: values.dateOfBirth ? format(new Date(values.dateOfBirth), "yyyy-MM-dd") : values.dateOfBirth,
        tags,

        linkedParents: selectedParents.map(parent => parent.id),
        image: avatar,
        studentId: Number(studentId),
      },
      {
        onSuccess: data => {
          toast({
            title: `Successfully edited ${data.data.firstName} ${data.data.lastName}`,
            description: data.message,
            type: "success",
          });
          router.back();
        },
        onError: error => {
          if (isDuplicateAdmissionNumberError(error)) {
            setAdmissionClash({
              admissionNumber: values.admissionNumber.trim(),
              message: getApiErrorReason(error) ?? "This admission number is already in use.",
              existingStudent: getExistingStudent(error),
            });
            formik.setFieldTouched("admissionNumber", true, false);
            return;
          }
          applyConflictFieldError(error, formik.setFieldError);
          toast({
            title: "Could not edit student details",
            description: isExactDuplicateStudentError(error)
              ? `${getApiErrorReason(error)}. These details would make this student an exact copy of another student.`
              : getApiErrorReason(error),
            type: "error",
          });
        },
      },
    );
  };

  useEffect(() => {
    if (data) {
      formik.setFieldValue("firstName", data.data.firstName);
      formik.setFieldValue("lastName", data.data.lastName);
      formik.setFieldValue("middleName", data.data.middleName);
      formik.setFieldValue("email", data.data.email);
      formik.setFieldValue("nationality", data.data.nationality);
      formik.setFieldValue("stateOfOrigin", data.data.stateOfOrigin);
      formik.setFieldValue("phoneNumber", data.data.phoneNumber || "");
      formik.setFieldValue("secondaryPhoneNumber", data.data.secondaryPhoneNumber ?? "");
      formik.setFieldValue("admissionNumber", data.data.admissionNumber ?? "");
      formik.setFieldValue("medicalInformation", data.data.medicalInformation ?? "");
      formik.setFieldValue("emergencyContactName", data.data.emergencyContactName ?? "");
      formik.setFieldValue("emergencyContact", data.data.emergencyContact ?? "");
      formik.setFieldValue("gender", data.data.gender);
      formik.setFieldValue("dateOfBirth", data.data.dateOfBirth);
      setDate(new Date(data.data.dateOfBirth));
      formik.setFieldValue("address", data.data.address);
      formik.setFieldValue("joinedSchoolSession", data.data.joinedSchoolSession);
      formik.setFieldValue("joinedSchoolTerm", data.data.joinedSchoolTerm);
      formik.setFieldValue("boardingStatus", data.data.boardingStatus || "DAY");
      formik.setFieldValue("admissionStatus", data.data.studentStatus);
      formik.setFieldValue("armId", data.data.armId);
      setTags(data.data.tags);

      // If parents detail is available, map it here
      if (data.data.linkedParents) {
        setSelectedParents(data.data.linkedParents);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const handleSteps = () => {
    if (step < 3) {
      setStep(prev => prev + 1);
    } else {
      sendRequest(formik.values);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(prev => prev - 1);
    } else {
      router.back();
    }
  };

  if (loadingStudent || !data) {
    return (
      <div className="flex h-screen flex-col p-4 md:p-8">
        <div className="pb-3 md:hidden">
          <BackLink href={`/staff/student-and-parent-record/students/${studentId}`} />
        </div>
        <Skeleton className="bg-bg-input-soft h-full w-full rounded-md" />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      {open && <LinkParents open={open} setOpen={setOpen} setSelectedParents={setSelectedParents} selectedParents={selectedParents} />}

      <div className="px-4 pt-3 md:hidden">
        <BackLink href={`/staff/student-and-parent-record/students/${studentId}`} />
      </div>

      <div className="border-border-default bg-bg-card-subtle flex justify-between border-b px-4 py-3 md:px-30 xl:px-70">
        <h1 className="text-text-default text-base font-semibold">Edit Student</h1>
        <div className="bg-bg-badge-default text-text-subtle border-border-default flex h-6 w-8.5 items-center justify-center rounded-md border p-1 text-sm md:hidden">
          {step}/3
        </div>
      </div>

      <form
        noValidate
        onSubmit={e => {
          e.preventDefault();
          sendRequest(formik.values);
        }}
        className="text-text-default flex-1 px-4 pt-4 md:px-30 md:pt-8 xl:px-70"
      >
        <div className="block md:hidden">
          {step === 1 && (
            <div>
              <ProfilePicture setAvatar={setAvatar} defaultImageUrl={data.data.image} />
              <PersonalInformation date={date} setDate={setDate} formik={formik} data={data} />
            </div>
          )}

          {step === 2 && <ContactInformation formik={formik} />}

          {step === 3 && (
            <AcademicInformation
              formik={formik}
              data={data}
              onAdmissionNumberGenerated={setGeneratedAdmissionNumber}
              admissionClash={admissionClash}
            />
          )}

          {/* Tags */}
          {step === 3 && <Tags tags={tags} setTags={setTags} />}

          {/* Linked Parents */}
          {step === 2 && <LinkedParents setOpen={setOpen} setSelectedParents={setSelectedParents} selectedParents={selectedParents} />}
        </div>

        <div className="hidden md:block">
          <ProfilePicture setAvatar={setAvatar} defaultImageUrl={data.data.image} />
          <PersonalInformation date={date} setDate={setDate} formik={formik} data={data} />
          <ContactInformation formik={formik} />
          <AcademicInformation formik={formik} data={data} onAdmissionNumberGenerated={setGeneratedAdmissionNumber} admissionClash={admissionClash} />
          <Tags tags={tags} setTags={setTags} />
          <LinkedParents setOpen={setOpen} setSelectedParents={setSelectedParents} selectedParents={selectedParents} />
        </div>

        <div className="border-border-default bg-bg-default sticky bottom-0 w-full border-t py-3">
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              onClick={() => handleBack()}
              className="bg-bg-state-soft text-text-subtle hover:bg-bg-state-soft-hover! h-7! text-sm"
            >
              {step > 1 ? "Back" : "Cancel"}
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default hidden h-7! md:flex"
            >
              {isPending && <Spinner className="text-text-white-default" />}
              Edit Student
            </Button>

            <Button
              type="button"
              onClick={() => handleSteps()}
              disabled={isPending}
              className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default flex h-7! md:hidden"
            >
              {isPending && <Spinner className="text-text-white-default" />}
              {step === 3 ? "Edit Student" : "Next"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
