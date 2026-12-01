"use client";

import { useBreadcrumb } from "@/hooks/useBreadcrumb";

import { Assessment, Grading } from "@/api/types";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { getErrorStateProps, getApiErrorMessage } from "@/lib/apiError";
import { ScoreViewBySubject } from "@/components/ScoreViewBySubject";
import { ScoreType, SubmitScorePayload } from "@/components/ScoreViewBySubject/types";
import { toast } from "@/components/Toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetGradingsForClass } from "@/hooks/queryHooks/useGrading";
import { useAddScore } from "@/hooks/queryHooks/useScore";
import { useGetClassAssessments } from "@/hooks/queryHooks/useAssessment";
import { useIsMidtermEnabled } from "@/hooks/queryHooks/useMidterm";
import { useSubmitArmTeacherInput } from "@/hooks/queryHooks/useStudent";
import { useGetSubjectStudents } from "@/hooks/queryHooks/useSubject";
import { cn } from "@/lib/utils";
import { exportToCSV } from "@/lib/export-utils";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SubjectReportPermissionWrapper } from "../SubjectReportPermissionWrapper";
import { DevelopmentPreview } from "./DevelopmentPreview";
import { useArmDevelopmentData } from "./DevelopmentPreview/useArmDevelopmentData";
import { MidtermComments } from "./MidtermComments";
import { MidtermScores, midtermScoreKey } from "./MidtermScores";
import ScoresHeader from "./ScoresHeader";

const MIDTERM_COMMENTS_TAB = "Mid-term Comments";
const MIDTERM_SCORES_TAB = "Mid-term Scores";

export default function Score() {
  useBreadcrumb([
    { label: "Classes and Subjects", url: "/staff/classes-and-subjects" },
    { label: "My Subjects", url: "/staff/classes-and-subjects?tab=subjects" },
    { label: "Score Input", url: "" },
  ]);

  const pathname = usePathname();
  const classId = pathname.split("/")[6];
  const subjectId = pathname.split("/")[4];
  const armId = pathname.split("/")[8];

  const [updatedData, setUpdatedData] = useState<ScoreType[]>([]);
  const [activeScoreTab, setActiveScoreTab] = useState<string>("Annual Report");
  const [developmentEdits, setDevelopmentEdits] = useState<Record<string, string>>({});
  const [midtermScoreEdits, setMidtermScoreEdits] = useState<Record<string, string>>({});
  const [midtermCommentEdits, setMidtermCommentEdits] = useState<Record<number, string>>({});

  const { data: studentsItem, isLoading, isError, error } = useGetSubjectStudents(Number(subjectId), Number(armId));
  const { data: classGrading } = useGetGradingsForClass(Number(classId));
  const { mutate, isPending: isSubmitting } = useAddScore();
  const { mutate: submitDevelopment, isPending: isSubmittingDevelopment } = useSubmitArmTeacherInput();

  const studentsData = studentsItem?.data?.data?.response?.content ?? [];
  const status = studentsItem && studentsItem?.data?.data?.status;
  const {
    categories: developmentCategories,
    ratingLegend: developmentRatingLegend,
    ratings: developmentServerRatings,
    midtermComments: midtermServerComments,
  } = useArmDevelopmentData(Number(armId));
  const { enabled: midtermEnabled } = useIsMidtermEnabled(Number(armId));
  // Local edits win over whatever was last saved, so an in-progress rating survives switching category tabs.
  const developmentRatings = { ...developmentServerRatings, ...developmentEdits };
  const midtermComments = { ...midtermServerComments, ...midtermCommentEdits };
  const assessmentHeader = Object.values((studentsData[0]?.assessmentScores ?? {}) as Record<string, Assessment>).map((assessment: Assessment) => ({
    assessmentId: assessment.assessmentId,
    assessmentName: assessment.assessmentName,
    weight: assessment.weight,
    score: assessment.score,
  }));
  const { data: classAssessments } = useGetClassAssessments(Number(classId));
  const midtermAssessmentIds = new Set<number>(
    ((classAssessments?.data?.assessments ?? []) as { id: number; includeInMidterm?: boolean }[]).filter(a => a.includeInMidterm).map(a => a.id),
  );
  const midtermColumns = assessmentHeader.filter(header => midtermAssessmentIds.has(header.assessmentId));
  const showMidtermScores = midtermEnabled && midtermColumns.length > 0;
  const scoreTabs = [
    "Annual Report",
    ...(showMidtermScores ? [MIDTERM_SCORES_TAB] : []),
    ...developmentCategories.map(category => category.categoryName),
    ...(midtermEnabled ? [MIDTERM_COMMENTS_TAB] : []),
  ];
  const activeDevelopmentCategory = developmentCategories.find(category => category.categoryName === activeScoreTab);

  const gradings = classGrading?.data ?? [];

  const handleSubmit = (status: "SUBMITTED" | "IN_PROGRESS", closeModal: (bool: boolean) => void) => {
    const payload: SubmitScorePayload = {
      subjectId: Number(subjectId),
      armId: Number(armId),
      status,
      studentReports: updatedData.map(student => ({
        studentId: student.studentId,
        scores: [
          ...Object.entries(student.assessmentScores).map(([key, value]) => ({
            assessmentId: assessmentHeader.find(header => header.assessmentName === key)?.assessmentId as number,
            score: value.score,
          })),
        ],
      })),
    };

    mutate(payload, {
      onSuccess: () => {
        toast({
          title: `${status === "SUBMITTED" ? "Submitted" : "Saved as draft"}`,
          description: `Scores ${status === "SUBMITTED" ? "submitted" : "saved as draft"} successfully`,
          type: "success",
        });
        closeModal(false);
      },
      onError: error => {
        toast({
          title: `Could not ${status === "SUBMITTED" ? "submit" : "save"}`,
          description: getApiErrorMessage(error, `Failed to ${status === "SUBMITTED" ? "submit" : "save"} scores`),
          type: "error",
        });
        closeModal(false);
      },
    });
  };

  const handleExport = () => {
    const headers = ["S/N", "Student Name", ...assessmentHeader.map(h => h.assessmentName), "Total", "Grade", "Remark"];

    const rows =
      updatedData.length > 0
        ? updatedData
        : (studentsItem?.data?.data?.content ?? []).map((student: ScoreType) => ({
            ...student,
            assessmentScores: student.assessmentScores,
          }));

    const csvRows = rows.map((student: ScoreType, index: number) => {
      const assessments = assessmentHeader.map(h => student.assessmentScores[h.assessmentName]?.score ?? 0);
      const totalScore = Object.values(student.assessmentScores).reduce(
        (
          sum: number,
          assessment: {
            assessmentName: string;
            score: number;
            weight: number;
          },
        ) => sum + (assessment.score ?? 0),
        0,
      );
      const grading = gradings.find((g: Grading) => g.lowerLimit <= totalScore && g.upperLimit >= totalScore);

      return [index + 1, student.studentName, ...assessments, totalScore, grading?.grade ?? "", grading?.remark ?? ""];
    });

    const filename = `Scores_${subjectId}_${armId}.csv`;
    exportToCSV(filename, headers, csvRows);
  };

  const handleSubmitDevelopment = () => {
    const ratingsByStudent = new Map<number, { skillId: number; rating: number }[]>();

    Object.entries(developmentEdits).forEach(([key, value]) => {
      if (!value) return;
      const [studentIdPart, skillIdPart] = key.split("-");
      const studentId = Number(studentIdPart);
      const skillId = Number(skillIdPart);
      if (!ratingsByStudent.has(studentId)) ratingsByStudent.set(studentId, []);
      ratingsByStudent.get(studentId)!.push({ skillId, rating: Number(value) });
    });

    const studentReports = Array.from(ratingsByStudent.entries()).map(([studentId, ratings]) => ({ studentId, ratings }));

    submitDevelopment(
      { armId: Number(armId), studentReports },
      {
        onSuccess: () => {
          toast({ title: "Submitted", description: "Development ratings submitted successfully", type: "success" });
          setDevelopmentEdits({});
        },
        onError: error => {
          toast({ title: "Could not submit", description: getApiErrorMessage(error, "Failed to submit development ratings"), type: "error" });
        },
      },
    );
  };

  // Mid-term scores go through the same report endpoint as the Annual Report tab. Always IN_PROGRESS so saving mid-term scores never
  // submits (locks) the full-term report. Every assessment of an edited student is sent, with the edits laid over the saved scores.
  const handleSubmitMidtermScores = () => {
    const editedStudentIds = new Set(Object.keys(midtermScoreEdits).map(key => Number(key.split("-")[0])));
    const payload: SubmitScorePayload = {
      subjectId: Number(subjectId),
      armId: Number(armId),
      status: "IN_PROGRESS",
      studentReports: studentsData
        .filter((student: ScoreType) => editedStudentIds.has(student.studentId))
        .map((student: ScoreType) => ({
          studentId: student.studentId,
          scores: (Object.values(student.assessmentScores) as Assessment[]).map((assessment: Assessment) => {
            const edited = midtermScoreEdits[midtermScoreKey(student.studentId, assessment.assessmentId)];
            return { assessmentId: assessment.assessmentId, score: edited === undefined ? assessment.score : Number(edited) || 0 };
          }),
        })),
    };

    mutate(payload, {
      onSuccess: () => {
        toast({ title: "Saved", description: "Mid-term scores saved successfully", type: "success" });
        setMidtermScoreEdits({});
      },
      onError: error => {
        toast({ title: "Could not save", description: getApiErrorMessage(error, "Failed to save mid-term scores"), type: "error" });
      },
    });
  };

  const handleSubmitMidtermComments = () => {
    const studentReports = Object.entries(midtermCommentEdits).map(([studentId, midtermComment]) => ({
      studentId: Number(studentId),
      ratings: [],
      midtermComment,
    }));

    submitDevelopment(
      { armId: Number(armId), studentReports },
      {
        onSuccess: () => {
          toast({ title: "Submitted", description: "Mid-term comments submitted successfully", type: "success" });
          setMidtermCommentEdits({});
        },
        onError: error => {
          toast({ title: "Could not submit", description: getApiErrorMessage(error, "Failed to submit mid-term comments"), type: "error" });
        },
      },
    );
  };

  const tabDescription =
    activeScoreTab === "Annual Report"
      ? "Enter each student's score for every assessment below. Use “Save Scores as Draft” to keep editing later, or “Submit Scores” once you're done."
      : activeScoreTab === MIDTERM_SCORES_TAB
        ? "Enter each student's score for the mid-term assessments below, then click “Save Mid-term Scores”. These are saved as a draft and can be edited later."
        : activeScoreTab === MIDTERM_COMMENTS_TAB
          ? "Write a short mid-term comment for each student below, then click “Submit Mid-term Comments” when you're done."
          : activeDevelopmentCategory
            ? `Rate each student on ${activeDevelopmentCategory.categoryName} using the scale below, then click “Submit ${activeDevelopmentCategory.categoryName} Ratings” when you're done.`
            : "";

  return (
    <SubjectReportPermissionWrapper subjectId={Number(subjectId)} isLoading={isLoading} type="edit">
      <div className="flex w-full flex-col gap-5">
        <ScoresHeader
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          isError={isError}
          onExport={handleExport}
          status={status}
          showScoreActions={activeScoreTab === "Annual Report"}
        />

        <div className="border-border-default hide-scrollbar flex w-full max-w-full min-w-0 items-center overflow-x-auto overscroll-x-contain border-b px-4 [-webkit-overflow-scrolling:touch] md:px-8">
          {scoreTabs.map(tab => {
            const isActive = activeScoreTab === tab;
            return (
              <div
                role="button"
                onClick={e => {
                  setActiveScoreTab(tab);
                  e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
                }}
                key={tab}
                className={cn(
                  "shrink-0 cursor-pointer px-3 py-2.5 text-center whitespace-nowrap transition-all duration-150",
                  isActive && "border-border-informative border-b-[1.5px]",
                )}
              >
                <span className={cn("text-sm font-medium", isActive ? "text-text-informative" : "text-text-muted")}>{tab}</span>
              </div>
            );
          })}
        </div>

        {tabDescription && !isLoading && !isError && studentsData.length > 0 && (
          <p className="text-text-muted px-4 text-sm md:px-8">{tabDescription}</p>
        )}

        {/* Kept mounted (just hidden) on other tabs so unsaved score inputs aren't lost when switching tabs. */}
        <div className={cn("flex flex-col gap-5", activeScoreTab !== "Annual Report" && "hidden")}>
          <>
            {!isLoading && isError && !studentsItem && (
              <div className="flex h-80 items-center justify-center pt-15">
                {/* TODO: Set URL or action to contact admin */}
                {error.message === "No assessments configured for this class or branch" ? (
                  <ErrorComponent title="Not Found" description={error.message} buttonText="Contact Admin" url="" />
                ) : (
                  <ErrorComponent title="No Students" {...getErrorStateProps(error)} />
                )}
              </div>
            )}

            {isLoading && (
              <div className="px-4 md:px-8">
                <Skeleton className="bg-bg-input-soft h-100 w-full" />
              </div>
            )}

            {studentsItem?.data?.data?.response?.content.length === 0 && !isLoading && !isError && (
              <div className="flex h-80 items-center justify-center">
                <ErrorComponent
                  title="No Students"
                  description="No students for this class yet"
                  buttonText="Add Student"
                  url="/staff/student-and-parent-record/add-student"
                />
              </div>
            )}

            {!isLoading && !isError && studentsData.length > 0 && (
              <div className="px-4 md:px-8">
                <ScoreViewBySubject
                  scores={studentsData}
                  columns={assessmentHeader}
                  isEditable={status === "IN_PROGRESS" || status === "NOT_SUBMITTED" || status === "APPROVED_EDIT_ACCESS"}
                  subjectId={Number(subjectId)}
                  armId={Number(armId)}
                  gradings={gradings}
                  setUpdatedData={setUpdatedData}
                />
              </div>
            )}
          </>
        </div>

        {activeDevelopmentCategory && !isLoading && !isError && studentsData.length > 0 && (
          <DevelopmentPreview
            category={activeDevelopmentCategory}
            students={studentsData.map((s: ScoreType) => ({ studentId: s.studentId, studentName: s.studentName }))}
            ratingLegend={developmentRatingLegend}
            ratings={developmentRatings}
            onRatingChange={(studentId, columnId, value) => setDevelopmentEdits(prev => ({ ...prev, [`${studentId}-${columnId}`]: value }))}
            editable={status === "IN_PROGRESS" || status === "NOT_SUBMITTED" || status === "APPROVED_EDIT_ACCESS"}
            onSubmit={handleSubmitDevelopment}
            isSubmitting={isSubmittingDevelopment}
          />
        )}

        {activeScoreTab === MIDTERM_SCORES_TAB && showMidtermScores && !isLoading && !isError && studentsData.length > 0 && (
          <MidtermScores
            students={studentsData.map((s: ScoreType) => ({
              studentId: s.studentId,
              studentName: s.studentName,
              scores: Object.fromEntries((Object.values(s.assessmentScores) as Assessment[]).map((a: Assessment) => [a.assessmentId, a.score])),
            }))}
            columns={midtermColumns}
            edits={midtermScoreEdits}
            onScoreChange={(studentId, assessmentId, value) =>
              setMidtermScoreEdits(prev => ({ ...prev, [midtermScoreKey(studentId, assessmentId)]: value }))
            }
            editable={status === "IN_PROGRESS" || status === "NOT_SUBMITTED" || status === "APPROVED_EDIT_ACCESS"}
            onSubmit={handleSubmitMidtermScores}
            isSubmitting={isSubmitting}
          />
        )}

        {activeScoreTab === MIDTERM_COMMENTS_TAB && midtermEnabled && !isLoading && !isError && studentsData.length > 0 && (
          <MidtermComments
            students={studentsData.map((s: ScoreType) => ({ studentId: s.studentId, studentName: s.studentName }))}
            comments={midtermComments}
            onCommentChange={(studentId, value) => setMidtermCommentEdits(prev => ({ ...prev, [studentId]: value }))}
            editable={status === "IN_PROGRESS" || status === "NOT_SUBMITTED" || status === "APPROVED_EDIT_ACCESS"}
            onSubmit={handleSubmitMidtermComments}
            isSubmitting={isSubmittingDevelopment}
            hasEdits={Object.keys(midtermCommentEdits).length > 0}
          />
        )}
      </div>
    </SubjectReportPermissionWrapper>
  );
}
