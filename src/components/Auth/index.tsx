"use client";
import { AuthLayout } from "@/components/Auth/AuthLayout";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import { ValidateEmail } from "./ValidateEmail";

export const Auth = ({ userType }: { userType: "SCHOOL_STAFF" | "PARENT" }) => {
  const params = useSearchParams();
  const step = params.get("step");

  return (
    <AuthLayout showNextStep={!!step}>
      <div className="flex h-full flex-col items-center justify-center">
        <div className={cn("mt-[15%]", step && "mt-0")}>
          <h4 className="text-text-default text-center text-lg font-semibold">
            {step === "signup" ? "Create your account" : step === "login" ? "Welcome Back 👋🏻" : "Log in or Sign up"}
          </h4>
          <p className="text-text-muted text-sm">
            {step === "signup" ? "Set your password to continue" : step === "login" ? "Log in to access your dashboard." : "Choose how to proceed"}
          </p>
        </div>

        {/* When Google/Apple sign-in is switched on, show it here with an "or" divider below it. */}
        <div className="mt-7 w-full">
          <ValidateEmail userType={userType} />
        </div>
      </div>
    </AuthLayout>
  );
};
