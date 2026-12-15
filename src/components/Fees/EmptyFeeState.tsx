"use client";

import { useHasActiveSubscription } from "@/hooks/queryHooks/useSubscription";
import { AddFill, QuickReferenceAll } from "@digenty/icons";
import { Button } from "../ui/button";

import { useRouter } from "next/navigation";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageFees } from "@/lib/permissions/fees";

export const EmptyFeeState = ({ title, description, buttonText, url }: { title: string; description: string; buttonText: string; url?: string }) => {
  const hasActiveSubscription = useHasActiveSubscription();
  const router = useRouter();
  return (
    <div className="flex min-h-screen place-content-center place-items-center items-center justify-center">
      <div className="flex max-w-80 flex-col items-center gap-4">
        <QuickReferenceAll />
        <p className="text-text-default text-lg font-medium">{title}</p>
        <p className="text-text-muted text-center text-xs font-normal">{description}</p>
        {hasActiveSubscription && (
          <PermissionCheck permissionUtility={canManageFees}>
            <Button
              onClick={() => router.push(url ?? "/staff/fees/add")}
              className="h-10 rounded-xl bg-[#FFB8E8] px-4 text-[#1c1b29] hover:bg-[#ffa6e2]!"
            >
              <AddFill fill="#1c1b29" />
              {buttonText}
            </Button>
          </PermissionCheck>
        )}
      </div>
    </div>
  );
};
