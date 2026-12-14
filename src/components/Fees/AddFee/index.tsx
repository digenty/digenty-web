"use client";

import React, { useRef } from "react";
import { Formik, Form, type FormikHelpers } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import FeeDetails from "./FeeDetails";
import { FeeBranch } from "./FeeBranch";
import FeesClassApplyTo from "./FeesClassApplyTo";
import FeeAmount from "./FeeAmount";
import { Button } from "@/components/ui/button";
import { BackLink } from "@/components/BackLink";
import { FEES_STEPS, useFeesStep } from "./FeesSteps";
import { Badge } from "@/components/ui/badge";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { feeSchema } from "@/schema/fees";
import { useCreateFeeItem } from "@/hooks/queryHooks/useFee";
import { buildFeeItemPayload, initialFeeItemValues, useFeeFormData, type FeeItemFormValues } from "./useFeeForm";
import { getApiErrorReason } from "@/lib/apiError";

export const AddFee = () => {
  useBreadcrumb([
    { label: "Fees", url: "/staff/fees" },
    { label: "Class Fees", url: "/staff/fees" },
    { label: "Add fees", url: "/staff/fees/add" },
  ]);

  const router = useRouter();
  const { step, goToStep } = useFeesStep();
  const stepIndex = FEES_STEPS.findIndex(s => s.key === step);
  const current = stepIndex + 1;
  const total = FEES_STEPS.length;

  const { sessionId } = useFeeFormData();
  const { mutate: createFeeItem, isPending } = useCreateFeeItem();
  const addAnotherRef = useRef(false);

  const initialValues: FeeItemFormValues = {
    ...initialFeeItemValues,
    sessionId: sessionId ?? "",
  };

  const handleSubmit = (values: FeeItemFormValues, helpers: FormikHelpers<FeeItemFormValues>) => {
    createFeeItem(buildFeeItemPayload(values), {
      onSuccess: () => {
        toast.success("Fee created successfully");
        if (addAnotherRef.current) {
          helpers.resetForm({ values: { ...initialValues } });
          goToStep("details");
        } else {
          router.push("/staff/fees?tab=Fee Items");
        }
      },
      onError: (error: unknown) => {
        toast.error("Failed to create fee", { description: getApiErrorReason(error) });
      },
      onSettled: () => {
        addAnotherRef.current = false;
      },
    });
  };

  return (
    <Formik initialValues={initialValues} enableReinitialize validationSchema={feeSchema} onSubmit={handleSubmit}>
      {formik => (
        <Form>
          <div className="px-4 pt-3 md:hidden">
            <BackLink href="/staff/fees" />
          </div>
          <div className="flex w-full items-center justify-between p-3 md:px-8 md:pt-6">
            <div className="mx-auto flex w-full flex-col md:max-w-150">
              <p className="text-text-muted text-xs">Fees / Class Fees / Add fees</p>
              <div className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">Add Fees</div>
            </div>
            <Badge className="text-text-subtle bg-bg-badge-default border-border-default block h-6 rounded-sm border p-1 md:hidden">
              {current}/{total}
            </Badge>
          </div>

          <div className="mx-auto my-4 hidden w-full md:block md:max-w-150">
            <div className="border-border-default bg-bg-default shadow-light mx-3 mb-24 hidden flex-col gap-6 rounded-2xl border p-6 md:mx-0 md:flex">
              <FeeDetails />
              <FeeBranch />
              <FeesClassApplyTo />
              <FeeAmount />
            </div>

            <div className="border-border-default bg-bg-default fixed bottom-0 w-full max-w-150 rounded-t-2xl border-t px-4 py-3">
              <div className="flex justify-between">
                <Button
                  type="button"
                  onClick={() => router.push("/staff/fees")}
                  className="bg-bg-default! border-border-default text-text-default! h-10! rounded-xl border px-4 text-sm"
                >
                  Cancel
                </Button>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      addAnotherRef.current = true;
                      formik.handleSubmit();
                    }}
                    className="bg-bg-default! border-border-default text-text-default! h-10! rounded-xl border px-4 text-sm"
                  >
                    Save & Add Another
                  </Button>
                  <Button type="submit" disabled={isPending} className="h-10! rounded-xl bg-[#FFB8E8]! px-5 text-[#1c1b29] hover:bg-[#ffa6e2]!">
                    {isPending ? "Saving..." : "Add Fee"}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex md:hidden">
            <div className="w-full p-3">
              {step === "details" && <FeeDetails />}
              {step === "branch" && <FeeBranch />}
              {step === "classes" && <FeesClassApplyTo />}
              {step === "amount" && <FeeAmount />}
            </div>
            <div className="border-border-default bg-bg-default absolute right-0 bottom-0 left-0 z-20 mt-4 flex w-full justify-between gap-2 border-t p-2">
              {stepIndex > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  className="bg-bg-state-soft! text-text-subtle h-8! rounded-sm border-none px-2.5! py-1.5 text-sm"
                  onClick={() => goToStep(FEES_STEPS[stepIndex - 1].key)}
                >
                  Back
                </Button>
              )}
              <div>
                {stepIndex == 0 && (
                  <Button
                    type="button"
                    onClick={() => router.push("/staff/fees")}
                    className="bg-bg-state-soft! text-text-subtle h-8! border-none px-2.5! py-1.5 text-sm"
                  >
                    Cancel
                  </Button>
                )}
              </div>

              <div className="flex flex-row items-center justify-between">
                {stepIndex < FEES_STEPS.length - 1 ? (
                  <Button
                    type="button"
                    className="h-10! rounded-xl border-none bg-[#FFB8E8]! px-4! text-sm text-[#1c1b29]"
                    onClick={() => goToStep(FEES_STEPS[stepIndex + 1].key)}
                  >
                    Next
                  </Button>
                ) : (
                  <Button type="submit" disabled={isPending} className="h-10! rounded-xl border-none bg-[#FFB8E8]! px-4! text-sm text-[#1c1b29]">
                    {isPending ? "Saving..." : "Add Fee"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
};
