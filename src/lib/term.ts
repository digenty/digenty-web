import { Term } from "@/api/types";
import { format, isWeekend, parseISO, subDays } from "date-fns";

type TermDates = Pick<Term, "startDate" | "endDate">;

const day = (value?: string | null) => (value ? value.slice(0, 10) : undefined);
const today = () => format(new Date(), "yyyy-MM-dd");

/** Where a term is right now, going by its dates. Undefined when the dates aren't set. */
export const getTermPhase = (term?: Partial<TermDates> | null): "upcoming" | "current" | "ended" | undefined => {
  const start = day(term?.startDate);
  const end = day(term?.endDate);
  if (!start || !end) return undefined;
  if (today() < start) return "upcoming";
  return today() > end ? "ended" : "current";
};

type NamedTerm = { label: string; start?: Date; end?: Date };

/**
 * What is wrong with each term's dates, in the order the terms run: it ends before it starts, or it starts
 * before any earlier term has ended. Terms without both dates are skipped.
 */
export const getTermDateProblems = (terms: NamedTerm[]): (string | undefined)[] => {
  let latest: NamedTerm | undefined;
  return terms.map(term => {
    if (!term.start || !term.end) return undefined;
    if (term.end < term.start) return "Ends before it starts";
    const before = latest;
    if (!latest?.end || term.end > latest.end) latest = term;
    return before?.end && term.start < before.end ? `Starts before ${before.label.toLowerCase()} ends` : undefined;
  });
};

/** True when the date falls inside the term. A term without dates doesn't restrict anything. */
export const isDateInTerm = (date: Date, term?: Partial<TermDates> | null) => {
  const value = format(date, "yyyy-MM-dd");
  const start = day(term?.startDate);
  const end = day(term?.endDate);
  return (!start || value >= start) && (!end || value <= end);
};

/** The day to open a register on: today during the term, otherwise the closest school day inside it. */
export const getDefaultTermDate = (term?: Partial<TermDates> | null) => {
  const phase = getTermPhase(term);
  if (phase === "upcoming") return parseISO(day(term?.startDate) as string);
  if (phase !== "ended") return new Date();

  let date = parseISO(day(term?.endDate) as string);
  while (isWeekend(date)) date = subDays(date, 1);
  return date;
};
