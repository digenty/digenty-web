"use client";
import { BackLink } from "@/components/BackLink";
import { toast } from "@/components/Toast";
import { Spinner } from "@/components/ui/spinner";
import { useEditParent, useGetParent } from "@/hooks/queryHooks/useParent";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { applyConflictFieldError, scrollToFirstError, validateAndFocus } from "@/lib/formErrors";
import { parentSchema } from "@/schema/parent";
import { Gender, Relationship } from "@/types";
import { useFormik } from "formik";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "../../../ui/button";
import { Tags } from "../../StudentMutation/Tags";
import { ParentInputValues } from "../../types";
import { ContactInformation } from "./ContactInformation";
import { LinkedStudents } from "./LinkedStudents";
import { LinkStudents } from "./LinkStudents";
import { PersonalInformation } from "./PersonalInformation";
import { ProfilePicture } from "../../ProfilePicture";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorReason } from "@/lib/apiError";

const CONTACT_FIELDS = ["email", "phoneNumber", "secondaryPhoneNumber", "address"];

export const EditParent = () => {
  const router = useRouter();
  const pathname = usePathname();
  const parentId = pathname.split("/")[4] ?? "";

  const { data, isPending: loadingParent } = useGetParent(Number(parentId));

  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<{ id: number; fullName: string; image: string | null }[]>([]);

  const [avatar, setAvatar] = useState<string>();
  const [step, setStep] = useState(1);

  useBreadcrumb([
    { label: "Student & Parent Record", url: "/staff/student-and-parent-record" },
    { label: "Parents", url: "/staff/student-and-parent-record?tab=Parents" },
    { label: "Edit Parent", url: "" },
  ]);

  const { mutate, isPending } = useEditParent();

  const formik = useFormik<ParentInputValues>({
    initialValues: {
      firstName: "",
      lastName: "",
      middleName: "",
      email: "",
      gender: "" as Gender,
      address: "",
      phoneNumber: "",
      secondaryPhoneNumber: "",
      nationality: "",
      stateOfOrigin: "",
      relationship: "" as Relationship,
      branchId: null,
    },
    validationSchema: parentSchema,
    enableReinitialize: true,
    onSubmit: () => handleSubmit(),
  });

  const sendRequest = (values: ParentInputValues) => {
    mutate(
      {
        ...values,
        tags,
        linkedStudents: selectedStudents.map(student => student.id),
        image: avatar,
        id: Number(parentId),
      },
      {
        onSuccess: data => {
          toast({
            title: `Successfully updated ${data.data.firstName} ${data.data.lastName}`,
            description: data.message,
            type: "success",
          });
          router.back();
        },
        onError: error => {
          if (applyConflictFieldError(error, formik.setFieldError)) {
            formik.setFieldTouched("phoneNumber", true, false);
            scrollToFirstError();
          }
          toast({
            title: "Could not update parent's details",
            description: getApiErrorReason(error),
            type: "error",
          });
        },
      },
    );
  };

  useEffect(() => {
    if (data) {
      formik.setFieldValue("firstName", data.data.firstName ?? "");
      formik.setFieldValue("lastName", data.data.lastName ?? "");
      formik.setFieldValue("middleName", data.data.middleName ?? "");
      formik.setFieldValue("email", data.data.email ?? "");
      formik.setFieldValue("phoneNumber", data.data.phoneNumber ?? "");
      formik.setFieldValue("secondaryPhoneNumber", data.data.secondaryPhoneNumber ?? "");
      formik.setFieldValue("gender", data.data.gender ?? "");
      formik.setFieldValue("relationship", data.data.relationship ?? "");
      formik.setFieldValue("address", data.data.address ?? "");
      formik.setFieldValue("nationality", data.data.nationality ?? "");
      formik.setFieldValue("stateOfOrigin", data.data.stateOfOrigin ?? "");
      setTags(data.data.tags ?? []);
      setSelectedStudents(data.data.linkedStudents ?? []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Marks every missing field at once. On a phone the form is split in steps, so go back to the step with the first problem.
  const handleSubmit = async () => {
    if (isPending) return;
    const invalid = await validateAndFocus(formik);
    if (invalid.length > 0) {
      setStep(invalid.every(field => CONTACT_FIELDS.includes(field)) ? 2 : 1);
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
    if (step > 0) {
      setStep(prev => prev - 1);
    } else {
      router.back();
    }
  };

  if (loadingParent || !data) {
    return (
      <div className="flex h-screen flex-col">
        <div className="px-4 pt-3 md:hidden">
          <BackLink href={`/staff/student-and-parent-record/parents/${parentId}`} />
        </div>
        <Skeleton className="bg-bg-input-soft h-full w-full rounded-md" />
      </div>
    );
  }
  return (
    <div className="flex h-screen flex-col">
      {open && <LinkStudents selectedStudents={selectedStudents} setSelectedStudents={setSelectedStudents} open={open} setOpen={setOpen} />}

      <div className="px-4 pt-3 md:hidden">
        <BackLink href={`/staff/student-and-parent-record/parents/${parentId}`} />
      </div>

      <div className="border-border-default bg-bg-card-subtle flex justify-between border-b px-4 py-3 md:px-30 xl:px-70">
        <h1 className="text-text-default text-base font-semibold">Edit Parent</h1>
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
              <PersonalInformation formik={formik} data={data} />
            </div>
          )}

          {step === 2 && <ContactInformation formik={formik} />}

          {/* Tags */}
          {step === 3 && <Tags tags={tags} setTags={setTags} />}

          {/* Linked Parents */}
          {step === 3 && <LinkedStudents setOpen={setOpen} setSelectedStudents={setSelectedStudents} selectedStudents={selectedStudents} />}
        </div>

        <div className="hidden md:block">
          <ProfilePicture setAvatar={setAvatar} />
          <PersonalInformation formik={formik} data={data} />
          <ContactInformation formik={formik} />
          <Tags tags={tags} setTags={setTags} />
          <LinkedStudents setOpen={setOpen} selectedStudents={selectedStudents} setSelectedStudents={setSelectedStudents} />
        </div>
      </form>
      <div className="border-border-default bg-bg-default sticky bottom-0 w-full border-t px-4 py-3 md:px-30 xl:px-70">
        <div className="flex items-center justify-between gap-2">
          <Button onClick={() => handleBack()} className="bg-bg-state-soft text-text-subtle hover:bg-bg-state-soft-hover! h-7! text-sm">
            {step > 1 ? "Back" : "Cancel"}
          </Button>
          <Button
            onClick={() => handleSubmit()}
            disabled={isPending}
            className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default! hidden h-7! md:flex"
          >
            {isPending && <Spinner className="text-text-white-default" />}
            Edit Parent
          </Button>

          <Button
            type="button"
            onClick={() => handleSteps()}
            disabled={isPending}
            className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default! flex h-7! md:hidden"
          >
            {isPending && <Spinner className="text-text-white-default" />}
            {step === 3 ? "Edit Parent" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
};
