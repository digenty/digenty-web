import { PageSkeleton } from "@/components/PageSkeleton";
import { PageEmptyState } from "@/components/Error/PageEmptyState";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canViewAttendance } from "@/lib/permissions/attendance";

export const AttendanceMgtWrapper = ({ children, isLoading }: { children: React.ReactNode; isLoading: boolean }) => {
  const { isUserLoading, ...user } = useLoggedInUser();
  const userExists = user && Object.keys(user).length > 0;
  const hasArmAccess = userExists && (user.armIds?.length ?? 0) > 0;
  const isAdmin = userExists && (user.isAdmin || user.isMain || (user?.adminBranchIds?.length ?? 0) > 0 || canViewAttendance(user.permissions));

  return (
    <>
      {(isUserLoading || isLoading) && <PageSkeleton />}

      {!isUserLoading && userExists && !isLoading && !hasArmAccess && !isAdmin && (
        <div className="flex h-150 items-center justify-center pt-15">
          <PageEmptyState
            title="Unauthorized"
            description="You are not authorized to view this page. You should be the class teacher of at least a class"
            buttonText="Go to Home page"
            url="/staff/"
          />
        </div>
      )}

      {!isUserLoading && userExists && !isLoading && (hasArmAccess || isAdmin) && children}
    </>
  );
};
