import { PageSkeleton } from "@/components/PageSkeleton";
import { PageEmptyState } from "@/components/Error/PageEmptyState";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canViewClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";

export const SubjectReportPermissionWrapper = ({
  children,
  subjectId,
  isLoading,
  type,
}: {
  children: React.ReactNode;
  subjectId: number;
  isLoading: boolean;
  type: "view" | "edit";
}) => {
  const { isUserLoading, ...user } = useLoggedInUser();
  const adminEditAccess = user.isMain && type === "edit";
  const adminViewAccess = (user.isMain || user.isAdmin || canViewClassesAndSubjects(user.permissions)) && type === "view";
  const hasSubjectAccess = user.subjectIds?.includes(Number(subjectId));

  return (
    <>
      {isUserLoading && <PageSkeleton />}

      {!isUserLoading && !hasSubjectAccess && adminEditAccess && !isLoading && (
        <div className="flex h-80 items-center justify-center pt-15">
          <PageEmptyState title="Unauthorized" description="You are not authorized to view this page" buttonText="Go to Home page" url="/staff/" />
        </div>
      )}

      {!isUserLoading && (hasSubjectAccess || adminViewAccess) && children}
    </>
  );
};
