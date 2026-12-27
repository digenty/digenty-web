import { PageSkeleton } from "@/components/PageSkeleton";
import { PageEmptyState } from "@/components/Error/PageEmptyState";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canViewClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";

export const ClassesAndSubjectsPermissionWrapper = ({ children, isLoading }: { children: React.ReactNode; isLoading: boolean }) => {
  const { isUserLoading, ...user } = useLoggedInUser();
  const isTeacher = user.subjectIds && user.armIds && (user.subjectIds?.length > 0 || user?.armIds?.length > 0);
  const hasAccess = canViewClassesAndSubjects(user.permissions) || isTeacher;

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
