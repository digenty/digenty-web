import { SCHEME_SUBJECTS } from "../Scheme/schemeData";
import { FormatAssignment, LessonPeriod, NoteFormat } from "../types";

export type FormatRules = {
  formats: NoteFormat[];
  mainId: string;
  /** A main format that is switched on but starts in a later week. */
  next: { formatId: string; week: number; termId?: number } | null;
  assignments: FormatAssignment[];
};

type Lesson = { className: string; subject: string; branchId?: number; period: LessonPeriod };

const isSubject = (target: string) => SCHEME_SUBJECTS.includes(target);

/** The more exact rule wins: a branch beats the whole school, then a subject beats a class. */
const weight = ({ branchId, target }: FormatAssignment) => (branchId ? 4 : 0) + (target ? (isSubject(target) ? 2 : 1) : 0);

export const resolveFormat = ({ formats, mainId, next, assignments }: FormatRules, { className, subject, branchId, period }: Lesson) => {
  const [match] = assignments
    .filter(rule => (!rule.branchId || rule.branchId === branchId) && (!rule.target || rule.target === className || rule.target === subject))
    .sort((a, b) => weight(b) - weight(a));

  const hasStarted = next && (period.termId !== next.termId || period.week >= next.week);
  const id = match?.formatId ?? (hasStarted ? next.formatId : mainId);
  return formats.find(item => item.id === id) ?? formats[0];
};
