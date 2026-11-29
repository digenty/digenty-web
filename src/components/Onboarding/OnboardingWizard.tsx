"use client";

import { refreshSessionToken } from "@/app/actions/auth";
import { getBranchesForASchool } from "@/api/branch";
import { getSchoolDetails } from "@/api/school";
import { useReAutheticateUser } from "@/hooks/queryHooks/useAuth";
import { useAddBranch } from "@/hooks/queryHooks/useBranch";
import { useAddSchool, usePutSchool } from "@/hooks/queryHooks/useSchool";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { getApiErrorReason } from "@/lib/apiError";
import { cn } from "@/lib/utils";
import { checkSession, endTabSession, logout } from "@/lib/session-client";
import { schoolSchema } from "@/schema/school";
import { LogoMark } from "@digenty/icons";
import { useQuery } from "@tanstack/react-query";
import { useFormik } from "formik";
import { ArrowLeft, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { toast } from "../Toast";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { DashboardPreview } from "./DashboardPreview";
import { SchoolOverview } from "./SchoolOverview";
import { BranchFormValues, CreateBranchPayload, CreateSchoolTypes } from "./types";
import { WelcomeInputs } from "./WelcomeInputs";
import { WelcomePlan } from "./WelcomePlan";

const TOTAL_STEPS = 3;
const STEP_LABELS = ["About you", "Your branches", "Get started"];

interface OnboardingWizardProps {
  /** Whether the user already had a school when this page was requested. Frozen on mount: the
   *  session gains a schoolId mid-flow (after the branch step) and that must not eject the user
   *  before they see the final step. */
  hadSchoolOnLoad: boolean;
}

export const OnboardingWizard = ({ hadSchoolOnLoad }: OnboardingWizardProps) => {
  const router = useRouter();
  const [startedWithSchool] = useState(hadSchoolOnLoad);

  // Kept as local state rather than a `?step=` URL param: a query param would survive a hard
  // navigation and imply the wizard should resume mid-way, which it can't (the school already exists).
  const [step, setStep] = useState(1);

  // Someone who already has a school has no business here — send them to the dashboard.
  useEffect(() => {
    if (startedWithSchool) router.replace("/staff");
  }, [startedWithSchool, router]);

  const user = useLoggedInUser();
  const { mutate: mutateSchool, isPending: isSchoolPending } = useAddSchool();
  const { mutate: putSchool, isPending: isSchoolUpdating } = usePutSchool();
  const { mutate: mutateBranch, isPending: isBranchPending } = useAddBranch();
  const { mutate: reAuthUser, isPending: isAuthenticating } = useReAutheticateUser();

  const schoolId = useRef<number | undefined>(undefined);
  const [schoolExists, setSchoolExists] = useState(false);

  const schoolFormik = useFormik<CreateSchoolTypes>({
    initialValues: {
      firstName: "",
      lastName: "",
      schoolName: "",
      schoolSize: "",
      role: "",
      country: "",
      currency: "",
    },
    validationSchema: schoolSchema,
    onSubmit: values => {
      // Once the school exists (created earlier, or found when resuming) editing it is a PUT, never a second POST.
      if (schoolExists) {
        putSchool(
          { ...values, schoolId: schoolId.current, adminId: user.id ? Number(user.id) : undefined },
          {
            onSuccess: () => setStep(2),
            onError: error => {
              toast({ title: "Could not update your details", description: getApiErrorReason(error), type: "error" });
            },
          },
        );
        return;
      }

      mutateSchool(values, {
        onSuccess: data => {
          toast({ title: "School created successfully", description: data.message, type: "success" });
          schoolId.current = data?.data?.schoolId ?? data?.data?.id;
          setSchoolExists(true);
          setStep(2);
        },
        onError: error => {
          toast({ title: "Could not create a school", description: getApiErrorReason(error), type: "error" });
        },
      });
    },
  });

  // Branches exist: refresh the token so it carries the schoolId, then move on to the last step.
  const completeBranchStep = (announce: boolean) => {
    reAuthUser(undefined, {
      onError: () => {
        endTabSession();
      },
      onSuccess: async data => {
        // createSession() would redirect immediately, skipping the final step — just update the cookie in place.
        const { applied } = await refreshSessionToken(data.data.token);
        if (!applied) {
          // Another tab signed in as someone else meanwhile; the session guard explains.
          void checkSession();
          return;
        }
        if (announce) toast({ title: "Branch(es) created successfully", type: "success" });
        setStep(3);
      },
    });
  };

  const branchFormik = useFormik<BranchFormValues>({
    initialValues: {
      activeOption: null,
      numOfBranches: 2,
      branches: [
        { branchName: "", address: "", levels: [] },
        { branchName: "", address: "", levels: [] },
      ],
      singleBranch: { branchName: "", address: "", levels: [] },
    },
    onSubmit: async values => {
      if (!values.activeOption) {
        toast({ title: "Please select a branch option", type: "error" });
        return;
      }

      const formatLevels = (levels: string[]) => levels.map(level => level.toUpperCase());

      let payload: CreateBranchPayload;

      if (values.activeOption === "one") {
        if (!values.singleBranch.branchName || !values.singleBranch.address || values.singleBranch.levels.length === 0) {
          toast({ title: "Fill all required fields for the branch", type: "error" });
          return;
        }

        payload = {
          branchDtos: [
            {
              branchName: values.singleBranch.branchName,
              address: values.singleBranch.address,
              levels: formatLevels(values.singleBranch.levels),
            },
          ],
        };
      } else {
        const filledBranches = values.branches.filter(b => b.branchName && b.address && b.levels.length > 0);

        if (filledBranches.length === 0) {
          toast({ title: "Fill at least one branch completely", type: "error" });
          return;
        }

        payload = {
          branchDtos: filledBranches.map(b => ({
            branchName: b.branchName,
            address: b.address,
            levels: formatLevels(b.levels),
          })),
        };
      }

      mutateBranch(payload, {
        onError: error => {
          toast({ title: "Could not create branch(es)", description: getApiErrorReason(error), type: "error" });
        },
        onSuccess: () => completeBranchStep(true),
      });
    },
  });

  // Resume: whatever was saved on the server (from this or any other device) decides where we start.
  const { data: saved, isLoading: isResuming } = useQuery({
    queryKey: ["onboarding-resume"],
    enabled: !startedWithSchool,
    retry: false,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const school = await getSchoolDetails().then(
        r => r?.data ?? null,
        () => null,
      );
      if (!school?.schoolName) return null;
      const branchResp = await getBranchesForASchool().then(
        r => r?.data,
        () => null,
      );
      const branchList = Array.isArray(branchResp) ? branchResp : (branchResp?.content ?? []);
      return { school, hasBranches: branchList.length > 0 };
    },
  });

  const hasResumed = useRef(false);
  useEffect(() => {
    if (hasResumed.current || isResuming || !saved) return;
    hasResumed.current = true;

    const { school } = saved;
    schoolId.current = school.schoolId ?? school.id;
    setSchoolExists(true);
    schoolFormik.setValues({
      firstName: school.firstName ?? "",
      lastName: school.lastName ?? "",
      schoolName: school.schoolName ?? "",
      schoolSize: school.schoolSize ?? school.studentPopulation ?? "",
      role: school.role ?? "",
      country: school.country ?? "",
      currency: school.currency ?? "",
    });

    if (saved.hasBranches) completeBranchStep(false);
    else setStep(2);
  }, [saved, isResuming]);

  useEffect(() => {
    const targetLength = branchFormik.values.numOfBranches;
    const updated = [...branchFormik.values.branches];

    while (updated.length < targetLength) updated.push({ branchName: "", address: "", levels: [] });
    while (updated.length > targetLength) updated.pop();

    branchFormik.setFieldValue("branches", updated);
  }, [branchFormik.values.numOfBranches]);

  const isStep2Valid = () => {
    const { activeOption, singleBranch, branches } = branchFormik.values;
    if (!activeOption) return false;

    if (activeOption === "one") {
      return !!(singleBranch.branchName && singleBranch.address && singleBranch.levels.length > 0);
    }

    return branches.every(b => b.branchName && b.address && b.levels.length > 0);
  };

  // Validate the values themselves (not "was a field touched"): prefilled values are valid without being touched.
  const isSchoolValid = schoolSchema.isValidSync(schoolFormik.values);

  const isLoading = isSchoolPending || isSchoolUpdating || isAuthenticating || isBranchPending;
  const isContinueDisabled = isLoading || (step === 1 && !isSchoolValid) || (step === 2 && !isStep2Valid());

  const handleContinue = () => {
    if (step === 1) schoolFormik.handleSubmit();
    else branchFormik.handleSubmit();
  };

  if (startedWithSchool) return null;

  if (isResuming) {
    return (
      <div className="bg-bg-default flex min-h-dvh items-center justify-center">
        <Spinner className="text-text-muted size-6" />
      </div>
    );
  }

  const { activeOption, singleBranch, branches } = branchFormik.values;
  const previewBranches = activeOption === "one" ? [singleBranch.branchName] : activeOption === "multiple" ? branches.map(b => b.branchName) : [];

  return (
    <div className="bg-bg-default min-h-dvh lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="border-border-default bg-bg-card sticky top-0 z-10 border-b">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-4 md:px-6">
            <LogoMark />
            <div className="text-text-muted text-sm">
              Step {step} of {TOTAL_STEPS}
            </div>
          </div>

          <div
            className="mx-auto flex w-full max-w-2xl gap-2 px-4 pb-4 md:px-6"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={TOTAL_STEPS}
            aria-valuenow={step}
          >
            {STEP_LABELS.map((label, i) => (
              <div key={label} className="flex flex-1 flex-col gap-1.5">
                <div className={cn("h-1 rounded-full transition-colors duration-500", i < step ? "bg-bg-state-primary" : "bg-bg-muted")} />
                <span className={cn("hidden text-xs sm:block", i + 1 === step ? "text-text-default font-medium" : "text-text-muted")}>{label}</span>
              </div>
            ))}
          </div>
        </header>

        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 md:px-6 md:py-12">
          {/* key re-triggers the enter animation on every step change */}
          <div key={step} className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
            {step === 1 && <WelcomeInputs formik={schoolFormik} />}
            {step === 2 && <SchoolOverview formik={branchFormik} />}
            {step === 3 && <WelcomePlan onUpgrade={() => router.push("/staff/settings/subscription")} />}
          </div>

          <p className="text-text-muted mt-10 text-center text-sm">
            Not ready to finish?{" "}
            <button type="button" onClick={() => logout()} className="text-text-default font-medium underline underline-offset-4">
              Log out
            </button>{" "}
            and pick up where you left off when you sign back in.
          </p>
        </main>

        {step !== 3 && (
          <footer className="border-border-default bg-bg-card sticky bottom-0 border-t">
            <div className={"mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-3 md:px-6"}>
              <div className="flex items-center gap-2">
                {step === 2 && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isLoading}
                    onClick={() => setStep(1)}
                    className="border-border-default text-text-default flex items-center gap-2"
                  >
                    <ArrowLeft className="size-4" />
                    Back
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  disabled={isLoading}
                  onClick={() => logout()}
                  className="text-text-muted hover:text-text-default flex items-center gap-2 border-none"
                >
                  <LogOut className="size-4" />
                  Log out
                </Button>
              </div>
              <Button
                disabled={isContinueDisabled}
                onClick={handleContinue}
                className="bg-bg-state-primary text-text-white-default hover:bg-bg-state-primary-hover! flex items-center gap-2 border-none"
              >
                {isLoading && <Spinner className="text-text-white-default" />}
                Continue
              </Button>
            </div>
          </footer>
        )}
      </div>

      {/* Large screens: the product, filling in as the user goes */}
      <aside className="bg-bg-muted hidden lg:block">
        <div className="sticky top-0 flex h-dvh items-center justify-center p-10 xl:p-14">
          <DashboardPreview firstName={schoolFormik.values.firstName} branchNames={previewBranches} />
        </div>
      </aside>
    </div>
  );
};
