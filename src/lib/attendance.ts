import { StudentTermAttendance } from "@/api/types";

/**
 * Attendance counted over the sessions that were actually marked. The server's `totalSessions` is every session in the
 * term, so dividing by it reports 3% for a class that was present every time a register was taken.
 */
export const getMarkedAttendance = (student: Pick<StudentTermAttendance, "weeks">) => {
  const marks = student.weeks.flatMap(week => week.days.flatMap(day => day.sessions.map(session => session.isPresent)));
  const present = marks.filter(mark => mark === true).length;
  const marked = marks.filter(mark => mark === true || mark === false).length;
  return { present, marked, percentage: marked > 0 ? (present / marked) * 100 : 0 };
};

/** How many different sessions have at least one mark across the class. */
export const countSessionsTaken = (students: Pick<StudentTermAttendance, "weeks">[]) => {
  const taken = new Set<string>();
  students.forEach(student =>
    student.weeks.forEach(week =>
      week.days.forEach(day =>
        day.sessions.forEach(session => {
          if (session.isPresent === true || session.isPresent === false) taken.add(`${day.date}|${session.session}`);
        }),
      ),
    ),
  );
  return taken.size;
};
