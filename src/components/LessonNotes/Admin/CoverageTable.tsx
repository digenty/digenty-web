import { Check, Clock, MessageSquare, Pencil, X } from "lucide-react";
import Link from "next/link";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { LESSON_NOTE_STATUS_CONFIG } from "@/queries/lesson-note";

import { COVERAGE, COVERAGE_CLASSES } from "../mockData";
import { CardHeading, LessonCard } from "../shared/LessonCard";
import { LessonNoteStatus } from "../types";

const ICONS: Record<LessonNoteStatus, typeof Check> = {
  APPROVED: Check,
  TO_REVIEW: Clock,
  DRAFT: Clock,
  EDIT_REQUESTED: Pencil,
  CHANGES_ASKED: MessageSquare,
  NOT_SENT: X,
};

const Cell = ({ status, label }: { status: LessonNoteStatus; label: string }) => {
  const Icon = ICONS[status];
  const className = cn(
    "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-medium whitespace-nowrap",
    LESSON_NOTE_STATUS_CONFIG[status].badge,
  );
  const content = (
    <>
      <Icon className="size-3.5" aria-hidden />
      {LESSON_NOTE_STATUS_CONFIG[status].label}
    </>
  );

  return status === "TO_REVIEW" ? (
    <Link href="/staff/lesson-notes/review/3" aria-label={`Review ${label}`} className={className}>
      {content}
    </Link>
  ) : (
    <span className={className}>{content}</span>
  );
};

export const CoverageTable = () => (
  <LessonCard>
    <CardHeading title="Every subject, every class" description="Spot the gaps before Monday. Tap an amber box to review that note." />
    <div className="border-border-default overflow-x-auto rounded-xl border">
      <Table>
        <TableHeader className="bg-bg-muted">
          <TableRow className="border-border-default">
            <TableHead className="text-text-muted px-4 text-xs">Subject and teacher</TableHead>
            {COVERAGE_CLASSES.map(name => (
              <TableHead key={name} className="text-text-muted px-4 text-xs">
                {name}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {COVERAGE.map(row => (
            <TableRow key={row.subject} className="border-border-default">
              <TableCell className="px-4 py-3">
                <p className="text-text-default font-semibold">{row.subject}</p>
                <p className="text-text-muted text-xs">{row.teacher}</p>
              </TableCell>
              {row.cells.map((status, index) => (
                <TableCell key={COVERAGE_CLASSES[index]} className="px-4 py-3">
                  {status ? (
                    <Cell status={status} label={`${row.subject}, ${COVERAGE_CLASSES[index]}`} />
                  ) : (
                    <span className="text-text-muted text-xs">Not taught</span>
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  </LessonCard>
);
