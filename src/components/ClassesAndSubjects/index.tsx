"use client";
import { getErrorStateProps, isServerUnreachable } from "@/lib/apiError";
import { ErrorComponent } from "../Error/ErrorComponent";
import { PageSkeleton } from "@/components/PageSkeleton";
import { PillTabs } from "../PillTabs";
import { BookOpen, CircleCheck, Clock, GraduationCap } from "lucide-react";
import { useBreadcrumbStore } from "@/store/breadcrumb";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { MyClasses } from "./Classes";
import { Subjects } from "./Subjects";
import { useGetTeacherSubjects } from "@/hooks/queryHooks/useSubject";
import { useGetTeacherClasses } from "@/hooks/queryHooks/useClass";
import { PageEmptyState } from "../Error/PageEmptyState";
import { ClassesAndSubjectsPermissionWrapper } from "./ClassesAndSubjectsPermissionWrapper";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { AllClassesMain } from "./Classes/AllClasses";
import { Button } from "../ui/button";
import { AllBranches } from "./AllBranches/AllBranch";
import { canViewClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";
import { PastelCard, PastelCards } from "../PastelCard";
const tabs = [
  { id: "classes", label: "My Classes" },
  { id: "subjects", label: "My Subjects" },
];

const ClassesAndSubjects = () => {
  const router = useRouter();
  const { setBreadcrumbs } = useBreadcrumbStore();
  const params = useSearchParams();
  const activeTab = params.get("tab") ?? "classes";

  const { data: subjectListResponse, isLoading: isLoadingSubjects, error: subjectsError } = useGetTeacherSubjects();
  const { data: classesResponse, isLoading: isLoadingClasses, error: classesError } = useGetTeacherClasses();
  const subjectList = subjectListResponse?.data?.data ?? [];
  const classes = classesResponse?.data?.data ?? [];
  const isLoading = isLoadingClasses || isLoadingSubjects;
  const hasClasses = classes.length > 0;
  const hasSubjects = subjectList.length > 0;
  const showTabs = hasClasses && hasSubjects;
  const classCount = new Set(classes.map((c: { armId: number }) => c.armId)).size;
  const reportStatuses: string[] = subjectList.flatMap((s: { classArmReportDtos?: { reportStatus: string }[] }) =>
    (s.classArmReportDtos ?? []).map(r => r.reportStatus),
  );
  const pendingReports = reportStatuses.filter(status => status === "NOT_SUBMITTED" || status === "IN_PROGRESS").length;
  const submittedReports = reportStatuses.filter(status => status === "SUBMITTED").length;
  const { isUserLoading, ...user } = useLoggedInUser();

  useEffect(() => {
    setBreadcrumbs([
      { label: "Classes and Subjects", url: "/staff/classes-and-subjects" },
      {
        label: showTabs ? (tabs.find(tab => tab.id === activeTab)?.label ?? "") : hasSubjects ? "My Subjects" : "My Classes",
        url: `/staff/classes-and-subjects${showTabs ? `?tab=${activeTab}` : ""}`,
      },
    ]);
  }, [activeTab, showTabs, hasSubjects, setBreadcrumbs]);

  if (isLoading || isUserLoading) {
    return (
      <ClassesAndSubjectsPermissionWrapper isLoading={true}>
        <PageSkeleton />
      </ClassesAndSubjectsPermissionWrapper>
    );
  }

  if (user && user?.isAdmin && user?.adminBranchIds && user?.adminBranchIds?.length > 1 && !hasClasses && !hasSubjects) {
    return <AllClassesMain />;
  }

  if (user && user?.isMain && !hasClasses && !hasSubjects) {
    return <AllBranches />;
  }

  // Has module access but nothing assigned: show the full class list instead of an empty page.
  if (user && canViewClassesAndSubjects(user.permissions) && !hasClasses && !hasSubjects) {
    return <AllClassesMain />;
  }

  // The server answering "nothing assigned" is not a failure; not reaching it is, and must not read as "nothing assigned".
  const loadError = [subjectsError, classesError].find(isServerUnreachable);
  if (loadError && !hasClasses && !hasSubjects) {
    return (
      <div className="flex h-120 items-center justify-center px-4">
        <ErrorComponent title="Couldn't load your classes and subjects" {...getErrorStateProps(loadError)} />
      </div>
    );
  }

  return (
    <ClassesAndSubjectsPermissionWrapper isLoading={isLoading}>
      <div className="flex flex-col gap-6 px-4 py-6 md:px-8">
        <>
          <div className="space-y-1">
            <p className="text-text-muted text-xs">Records / Classes &amp; Subjects</p>
            <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">Classes &amp; Subjects</h1>
            <p className="text-text-muted text-xs md:text-sm">
              {hasClasses && hasSubjects
                ? "Your assigned classes and the subjects you teach."
                : hasSubjects
                  ? "The subjects you teach and their report status."
                  : hasClasses
                    ? "Your assigned classes."
                    : "Nothing has been assigned to you yet."}
            </p>
          </div>

          {(hasClasses || hasSubjects) && (
            <PastelCards>
              <PastelCard tone="pink" title="My Classes" icon={<GraduationCap />} value={classCount} footer="Assigned to you" />
              <PastelCard tone="yellow" title="My Subjects" icon={<BookOpen />} value={subjectList.length} footer="You teach" />
              <PastelCard tone="blue" title="Pending reports" icon={<Clock />} value={pendingReports} footer="Scores to enter" />
              <PastelCard tone="lilac" title="Submitted reports" icon={<CircleCheck />} value={submittedReports} footer="Awaiting approval" />
            </PastelCards>
          )}

          {/* Case 1: Class teacher with subjects — show tabs */}
          {showTabs && (
            <>
              <div className="flex w-full flex-wrap items-center justify-between gap-3">
                <PillTabs tabs={tabs} activeId={activeTab} onChange={id => router.push(`/staff/classes-and-subjects?tab=${id}`)} />
                <div className="flex items-center gap-2">
                  {user && user?.isAdmin && user?.adminBranchIds && user?.adminBranchIds?.length > 1 && (
                    <Button
                      onClick={() => router.push("/staff/classes-and-subjects/all-classes")}
                      className="border-border-darker bg-bg-state-secondary hover:bg-bg-state-secondary-hover! text-text-default shadow-light h-10 rounded-xl border px-4"
                    >
                      View Branch Panel
                    </Button>
                  )}

                  {user && user?.isMain && (
                    <Button
                      onClick={() => router.push("/staff/classes-and-subjects/all-branches")}
                      className="border-border-darker bg-bg-state-secondary hover:bg-bg-state-secondary-hover! text-text-default shadow-light h-10 rounded-xl border px-4"
                    >
                      View All Branches
                    </Button>
                  )}
                </div>
              </div>
              {activeTab === "classes" ? (
                <MyClasses classes={classes} isLoading={isLoadingClasses} />
              ) : (
                <Subjects subjectList={subjectList} isLoading={isLoadingSubjects} />
              )}
            </>
          )}

          {/* Case 2: Subject teacher only */}
          {!hasClasses && hasSubjects && <Subjects subjectList={subjectList} isLoading={isLoadingSubjects} />}

          {/* Case 3: Class teacher only */}
          {hasClasses && !hasSubjects && (
            <div className="pb-10">
              <MyClasses classes={classes} isLoading={isLoadingClasses} />
            </div>
          )}

          {!hasClasses && !hasSubjects && (
            <PageEmptyState
              title="No class or subject found"
              description="No active class or subject available for you at the moment, kindly contact admin."
              buttonText="Go back"
            />
          )}
        </>
      </div>
    </ClassesAndSubjectsPermissionWrapper>
  );
};

export default ClassesAndSubjects;
