import { PageSkeleton } from "@/components/PageSkeleton";
import { PageEmptyState } from "@/components/Error/PageEmptyState";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canViewClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";

export const ClassPermissionWrapper = ({ children, armId, isLoading }: { children: React.ReactNode; armId: number; isLoading: boolean }) => {
  const { isUserLoading, ...user } = useLoggedInUser();
  const hasAccess = canViewClassesAndSubjects(user.permissions) || user.armIds?.includes(Number(armId));

  return (
    <>
      {isUserLoading && <PageSkeleton />}

      {!isUserLoading && !hasAccess && !isLoading && (
        <div className="flex h-80 items-center justify-center pt-15">
          <PageEmptyState title="Unauthorized" description="You are not authorized to view this page" buttonText="Go to Home page" url="/staff/" />
        </div>
      )}

      {!isUserLoading && hasAccess && children}
    </>
  );
};
