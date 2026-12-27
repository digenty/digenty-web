"use client";
import { PageSkeleton } from "@/components/PageSkeleton";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Redirects to `redirectTo` when the staff only has view access — blocks direct-URL
// access to add/edit/upload routes, not just the buttons that link to them.
export const ManageAccessGate = ({
  permissionUtility,
  redirectTo,
  children,
}: {
  permissionUtility: (permissions: string[] | undefined) => boolean;
  redirectTo: string;
  children: React.ReactNode;
}) => {
  const router = useRouter();
  const { permissions, isUserLoading } = useLoggedInUser();
  const canManage = permissionUtility(permissions);

  useEffect(() => {
    if (!isUserLoading && permissions && !canManage) {
      router.replace(redirectTo);
    }
  }, [isUserLoading, permissions, canManage, router, redirectTo]);

  if (isUserLoading || !permissions) {
    return <PageSkeleton />;
  }

  if (!canManage) return null;

  return <>{children}</>;
};
