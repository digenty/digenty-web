"use client";
import { useRetryFailed } from "@/hooks/useRetryFailed";
import { QuickReferenceAll } from "@digenty/icons";
import { useRouter } from "next/navigation";

import { Button } from "../ui/button";

export const PageEmptyState = ({
  title,
  description,
  buttonText,
  url,
  retryFailed,
}: {
  title: string;
  description: string;
  buttonText?: string;
  url?: string;
  /** Makes the button load everything that failed on this page again. */
  retryFailed?: boolean;
}) => {
  const router = useRouter();
  const retry = useRetryFailed();
  return (
    <div className="flex min-h-screen place-content-center place-items-center items-center justify-center">
      <div className="flex max-w-80 flex-col items-center gap-4">
        <QuickReferenceAll />
        <p className="text-text-default text-lg font-medium">{title}</p>
        <p className="text-text-muted text-center text-xs font-normal">{description}</p>
        {buttonText && (
          <Button
            onClick={() => (retryFailed ? retry() : router.push(url ?? "/staff/"))}
            className="h-10 rounded-xl bg-[#FFB8E8] px-4 text-[#1c1b29] hover:bg-[#ffa6e2]!"
          >
            {buttonText}
          </Button>
        )}
      </div>
    </div>
  );
};
