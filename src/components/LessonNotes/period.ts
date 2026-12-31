import { addDays, addWeeks, format, isValid, isWithinInterval, parseISO, startOfWeek } from "date-fns";

import { Term } from "@/api/types";

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const DEFAULT_WEEKS = 12;
const MAX_WEEKS = 20;

export type TermWeek = { number: number; monday?: Date };

/** The weeks of a term, from its dates. Falls back to 12 undated weeks when the term has none. */
export const termWeeks = (term?: Term): TermWeek[] => {
  const start = term?.startDate ? parseISO(term.startDate) : null;
  const end = term?.endDate ? parseISO(term.endDate) : null;
  if (!start || !end || !isValid(start) || !isValid(end) || end < start) {
    return Array.from({ length: DEFAULT_WEEKS }, (_, index) => ({ number: index + 1 }));
  }

  const weeks: TermWeek[] = [];
  for (let monday = startOfWeek(start, { weekStartsOn: 1 }); monday <= end && weeks.length < MAX_WEEKS; monday = addWeeks(monday, 1)) {
    weeks.push({ number: weeks.length + 1, monday });
  }
  return weeks;
};

export const thisWeekNumber = (weeks: TermWeek[]) =>
  weeks.find(week => week.monday && isWithinInterval(new Date(), { start: week.monday, end: addDays(week.monday, 6) }))?.number;

export const weekLabel = ({ number, monday }: TermWeek) =>
  monday ? `Week ${number} · ${format(monday, "d MMM")} to ${format(addDays(monday, 4), "d MMM")}` : `Week ${number}`;

export const dayLabel = (day: string, monday?: Date) => (monday ? `${day.slice(0, 3)} ${format(addDays(monday, DAYS.indexOf(day)), "d MMM")}` : day);

export const describeDays = (days: string[]) => (days.length ? days.join(", ") : "Whole week");
