"use client";
import { useRetryFailed } from "@/hooks/useRetryFailed";
import { QuickReferenceAll } from "@digenty/icons";
import { useRouter } from "next/navigation";

import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

export const ErrorComponent = ({
  title,
  description,
  buttonText,
  url,
  retryFailed,
  buttonStyle,
  onClick,
}: {
  title: string;
  description: string;
  buttonText?: string;
  url?: string;
  /** Makes the button load everything that failed on this page again. */
  retryFailed?: boolean;
  buttonStyle?: string;
  onClick?: () => void;
}) => {
  const router = useRouter();
  const retry = useRetryFailed();
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex max-w-80 flex-col items-center gap-4">
        <QuickReferenceAll stroke="var(--color-icon-default-muted)" />
        <p className="text-text-default text-center text-lg font-medium">{title}</p>
        <p className="text-text-muted text-center text-xs font-normal">{description}</p>
        {(buttonText || onClick) && (
          <Button
            onClick={() => (onClick ? onClick() : retryFailed ? retry() : router.push(url ?? "/staff/"))}
            className={cn("h-10 rounded-xl bg-[#FFB8E8] px-4 text-[#1c1b29] hover:bg-[#ffa6e2]!", buttonStyle)}
          >
            {buttonText}
          </Button>
        )}
      </div>
    </div>
  );
};
