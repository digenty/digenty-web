"use client";

import { CheckboxCircleFill } from "@digenty/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export type MidtermScoreStudent = { studentId: number; studentName: string; scores: Record<number, number> };
export type MidtermScoreColumn = { assessmentId: number; assessmentName: string; weight: number };

export const midtermScoreKey = (studentId: number, assessmentId: number) => `${studentId}-${assessmentId}`;

// A separate grid from the Annual Report tab: only the assessments flagged "include in mid-term" are shown, and the total is the
// mid-term total, not the full-term one. Edits are held by the parent page (keyed by studentId-assessmentId) so they survive tab switches.
export const MidtermScores = ({
  students,
  columns,
  edits,
  onScoreChange,
  editable = false,
  onSubmit,
  isSubmitting = false,
}: {
  students: MidtermScoreStudent[];
  columns: MidtermScoreColumn[];
  edits: Record<string, string>;
  onScoreChange: (studentId: number, assessmentId: number, value: string) => void;
  editable?: boolean;
  onSubmit?: () => void;
  isSubmitting?: boolean;
}) => {
  const valueFor = (student: MidtermScoreStudent, assessmentId: number) =>
    edits[midtermScoreKey(student.studentId, assessmentId)] ?? student.scores[assessmentId];

  const totalFor = (student: MidtermScoreStudent) => columns.reduce((sum, column) => sum + (Number(valueFor(student, column.assessmentId)) || 0), 0);
  const maxTotal = columns.reduce((sum, column) => sum + column.weight, 0);

  return (
    <div className="flex flex-col gap-4 py-4">
      {editable && onSubmit && (
        <div className="flex justify-end px-4 md:px-8">
          <Button
            onClick={onSubmit}
            disabled={isSubmitting || Object.keys(edits).length === 0}
            size="sm"
            className="text-text-white-default bg-bg-state-primary hover:bg-bg-state-primary/90! flex h-8 w-fit items-center gap-1 text-sm font-normal"
          >
            {isSubmitting ? (
              <Spinner className="text-text-white-default size-3" />
            ) : (
              <CheckboxCircleFill fill="var(--color-icon-white-default)" className="size-3" />
            )}
            Save Mid-term Scores
          </Button>
        </div>
      )}

      <div className="px-4 md:px-8">
        <div className="border-border-default overflow-x-auto rounded-md border">
          <table className="w-full min-w-120 text-sm">
            <thead className="bg-bg-subtle">
              <tr className="text-text-muted text-left font-medium">
                <th className="w-12 px-3 py-3">S/N</th>
                <th className="px-3 py-3">Student Name</th>
                {columns.map(column => (
                  <th key={column.assessmentId} className="px-3 py-3 text-center">
                    {column.assessmentName} <span className="text-xs font-light">({column.weight})</span>
                  </th>
                ))}
                <th className="px-3 py-3 text-center">
                  Mid-term Total <span className="text-xs font-light">({maxTotal})</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr key={student.studentId} className="border-border-default border-t">
                  <td className="text-text-default px-3 py-2">{index + 1}</td>
                  <td className="text-text-default px-3 py-2">{student.studentName}</td>
                  {columns.map(column => (
                    <td key={column.assessmentId} className="px-3 py-2 text-center">
                      <Input
                        type="number"
                        min={0}
                        max={column.weight}
                        disabled={!editable}
                        value={valueFor(student, column.assessmentId) ?? ""}
                        onChange={e => {
                          if (e.target.value !== "" && Number(e.target.value) > column.weight) return;
                          onScoreChange(student.studentId, column.assessmentId, e.target.value);
                        }}
                        className="text-text-default bg-bg-input-soft! mx-auto h-8 w-16 [appearance:textfield] rounded-md border-none px-2 text-center text-sm [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                    </td>
                  ))}
                  <td className="text-text-default px-3 py-2 text-center">{totalFor(student)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
