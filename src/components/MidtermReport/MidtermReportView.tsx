import { MidtermCommentRow, MidtermReport } from "@/api/types";
import { format } from "date-fns";
import { useState } from "react";
import { DataTable } from "../DataTable";
import { ReportHeader } from "../ReportHeader";
import { ReportSignatures } from "../ReportSignatures";
import { DevelopmentResult, developmentColumns } from "../StudentResult";

const formatDate = (value?: string | null) => {
  if (!value) return "--";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : format(date, "d MMMM, yyyy");
};

const CommentSection = ({ title, rows }: { title: string; rows: MidtermCommentRow[] }) => {
  if (rows.length === 0) return null;
  return (
    <div className="mt-3 w-full overflow-x-auto">
      <table className="border-border-default bg-bg-card w-full border text-xs md:text-sm">
        <thead>
          <tr className="text-text-muted border-border-default border-b">
            <th className="border-border-default w-1/3 border-r px-2 py-2 text-left font-medium">{title}</th>
            <th className="px-2 py-2 text-left font-medium">Comment</th>
          </tr>
        </thead>
        <tbody className="text-text-default">
          {rows.map(row => (
            <tr key={row.id} className="border-border-default border-b align-top last:border-b-0">
              <td className="border-border-default border-r px-2 py-2 capitalize">{row.name?.toLowerCase()}</td>
              <td className="px-2 py-2 whitespace-pre-wrap">{row.comment?.trim() || ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Shared by the staff preview and the parent portal. Rules from the API contract: a CA without a score is
// blank (never 0), and a subject with scoresEntered: false reads "Not entered" across its total columns.
// A report renders by its own `format`: on COMMENT the score fields are empty and the comment rows are shown instead.
export const MidtermReportView = ({ report }: { report: MidtermReport }) => {
  const isComment = report.format === "COMMENT";
  const unit = report.sessionsPerDay === 2 ? "Sessions" : "Days";
  const [page, setPage] = useState(1);
  const developmentSkills = (report.developments ?? []).flatMap(category => category.skills);
  const ratingLegend = report.ratingLegend ?? [];
  const developmentRows: DevelopmentResult[] = developmentSkills.map(skill => ({
    skill: skill.skillName ?? "Skill",
    rating: ratingLegend.find(entry => entry.value === skill.rating)?.label ?? "--",
  }));
  const ratingScale = [...ratingLegend]
    .sort((a, b) => b.value - a.value)
    .map(entry => `${entry.value} – ${entry.label}`)
    .join(" | ");
  const assessmentHeaders = report.subjectReports[0]?.assessments.map(a => ({ id: a.assessmentId, name: a.assessmentName, weight: a.weight })) ?? [];

  return (
    <div
      id="midterm-report"
      className="border-t-bg-basic-cyan-contrast border-x-border-default border-b-border-default mb-10 border-x border-t-2 border-b"
    >
      <ReportHeader schoolName={report.schoolName} schoolLogo={report.schoolLogo}>
        <p className="text-text-muted text-sm font-normal capitalize">
          {report.sessionName} {report.termName?.toLowerCase()} · Mid-term report
        </p>
      </ReportHeader>

      <div className="border-border-default text-text-default flex flex-wrap justify-between gap-2 border-y px-4 py-2.5 text-sm font-normal">
        <span>
          Name: <span className="font-medium">{report.studentName}</span>
        </span>
        <span>
          Class: <span className="font-medium">{report.className}</span>
        </span>
        {isComment && report.age && (
          <span>
            Age: <span className="font-medium">{report.age}</span>
          </span>
        )}
        <span>
          As of: <span className="font-medium">{formatDate(report.asOf)}</span>
        </span>
      </div>

      {/* <div className="flex flex-col gap-5 px-4 py-5">
        <div className="w-full space-y-2">
          <h3 className="text-bg-basic-red-accent text-sm font-semibold">
            ATTENDANCE <span className="text-text-muted font-normal normal-case">(as of {formatDate(report.asOf)})</span>
          </h3>
          <div className="text-text-subtle border-border-default border text-xs font-medium md:text-sm">
            <div className="border-border-default flex justify-between border-b px-2">
              <div className="flex-1 py-2">{unit} Held:</div>
              <div className="border-border-default w-1/4 border-l py-2 pl-2 text-center">{report.totalSessions}</div>
            </div>
            <div className="border-border-default flex justify-between border-b px-2">
              <div className="flex-1 py-2">{unit} Present:</div>
              <div className="border-border-default w-1/4 border-l py-2 pl-2 text-center">{report.sessionsPresent}</div>
            </div>
            <div className="flex justify-between px-2">
              <div className="flex-1 py-2">{unit} Absent:</div>
              <div className="border-border-default w-1/4 border-l py-2 pl-2 text-center">{report.sessionsAbsent}</div>
            </div>
          </div>
        </div>
      </div> */}

      <div className="bg-bg-subtle border-border-default flex flex-col border-t p-4">
        <h3 className="text-bg-basic-cyan-contrast text-center text-xs font-semibold md:text-sm">MID-TERM ACADEMIC REPORT</h3>

        {isComment ? (
          <>
            <CommentSection title="Academic Progress" rows={report.academicProgress ?? []} />
            <CommentSection title="Personal Qualities" rows={report.personalQualities ?? []} />
            {(report.academicProgress ?? []).length === 0 && (report.personalQualities ?? []).length === 0 && (
              <p className="text-text-muted my-10 text-center text-sm">No comments to show for this mid-term yet.</p>
            )}
          </>
        ) : report.subjectReports.length === 0 ? (
          <p className="text-text-muted my-10 text-center text-sm">No subjects to show for this mid-term yet.</p>
        ) : (
          <div className="mt-3 w-full overflow-x-auto">
            <table className="border-border-default bg-bg-card w-full border text-xs md:text-sm">
              <thead>
                <tr className="text-text-muted border-border-default border-b">
                  <th className="border-border-default border-r px-2 py-2 text-left font-medium">Subject</th>
                  {assessmentHeaders.map(header => (
                    <th key={header.id} className="border-border-default border-r px-2 py-2 text-center font-medium">
                      {header.name} <span className="text-text-muted font-normal">({header.weight})</span>
                    </th>
                  ))}
                  <th className="border-border-default border-r px-2 py-2 text-center font-medium">Total</th>
                  <th className="border-border-default border-r px-2 py-2 text-center font-medium">%</th>
                  <th className="border-border-default border-r px-2 py-2 text-center font-medium">Grade</th>
                  <th className="px-2 py-2 text-center font-medium">Remark</th>
                </tr>
              </thead>
              <tbody className="text-text-default">
                {report.subjectReports.map(subject => (
                  <tr key={subject.subjectId} className="border-border-default border-b last:border-b-0">
                    <td className="border-border-default border-r px-2 py-2 capitalize">{subject.subjectName?.toLowerCase()}</td>
                    {assessmentHeaders.map(header => {
                      const score = subject.assessments.find(a => a.assessmentId === header.id)?.score;
                      return (
                        <td key={header.id} className="border-border-default border-r px-2 py-2 text-center">
                          {score ?? ""}
                        </td>
                      );
                    })}
                    {subject.scoresEntered ? (
                      <>
                        <td className="border-border-default border-r px-2 py-2 text-center">
                          {subject.subtotal ?? ""}/{subject.maxScore}
                        </td>
                        <td className="border-border-default border-r px-2 py-2 text-center">
                          {subject.percentage != null ? `${subject.percentage}%` : ""}
                        </td>
                        <td className="border-border-default border-r px-2 py-2 text-center">{subject.grade ?? "-"}</td>
                        <td className="px-2 py-2 text-center">{subject.remark ?? "-"}</td>
                      </>
                    ) : (
                      <td colSpan={4} className="text-text-muted px-2 py-2 text-center italic">
                        Not entered
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {developmentSkills.length > 0 && (
        <div className="border-border-default flex flex-col gap-2 border-t px-4 py-5">
          <h3 className="text-bg-basic-red-accent text-sm font-semibold">DEVELOPMENT</h3>
          {ratingScale && <p className="text-text-subtle text-xs font-normal md:text-sm">Rating Scale: {ratingScale}</p>}
          <DataTable
            columns={developmentColumns()}
            data={developmentRows}
            totalCount={developmentRows.length}
            page={page}
            setCurrentPage={setPage}
            pageSize={developmentRows.length}
            fullBorder
            showPagination={false}
            classNames={{
              tableWrapper: "rounded-none",
              tableHeadCell: "px-2",
              tableBodyCell: "px-0",
            }}
          />
        </div>
      )}

      <div className="text-text-default flex flex-col gap-4 px-4 py-5 text-sm font-normal">
        {!isComment && (
          <div>
            <span>OVERALL PERCENTAGE:</span>{" "}
            <span className="font-medium">{report.overallPercentage != null ? `${Math.round(report.overallPercentage * 100) / 100}%` : "--"}</span>
          </div>
        )}
        <div className="flex flex-col gap-2.5 md:flex-row md:gap-1">
          <span className="text-text-subtle">Class Teacher&apos;s Mid-term Comment:</span>{" "}
          <span className="border-border-default block min-w-[150px] flex-1 border-b">{report.classTeacherComment?.trim() || "--"}</span>
        </div>
        {report.principalComment && (
          <div className="flex flex-col gap-2.5 md:flex-row md:gap-1">
            <span className="text-text-subtle">{report.principalCommentTitle ?? "Principal's Comment"}:</span>{" "}
            <span className="border-border-default inline-block min-w-[150px] flex-1 border-b">{report.principalComment.toWellFormed()}</span>
          </div>
        )}
      </div>

      <ReportSignatures
        signers={[
          { label: "Class Teacher", name: report.classTeacherName, signature: report.classTeacherSignature },
          { label: report.principalCommentTitle ?? "Principal", name: report.principalName, signature: report.principalSignature },
        ]}
      />
    </div>
  );
};
