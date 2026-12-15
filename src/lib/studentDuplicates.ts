import { getApiErrorCode, getApiErrorDetails } from "@/lib/apiError";
import { formatDistanceToNow } from "date-fns";

export const ADMISSION_NUMBER_SETTINGS_PATH = "/staff/settings/academic/academic-setup";
export const POSSIBLE_DUPLICATES_PATH = "/staff/student-and-parent-record/possible-duplicates";

export interface StudentMatch {
  studentId: number;
  admissionNumber: string | null;
  firstName: string;
  middleName: string | null;
  lastName: string;
  dateOfBirth: string | null;
  branchId: number;
  className: string | null;
  armName: string | null;
  status: string;
  createdAt: string;
  parentLinks: number;
  hasScores: boolean;
  hasInvoices: boolean;
  hasPayments: boolean;
}

export interface PossibleDuplicateGroup {
  name: string;
  students: StudentMatch[];
}

export interface DeleteStudentsResult {
  requested: number;
  deleted: number;
  failed: { studentId: number; reason: string }[];
  message: string;
}

export const studentPath = (studentId: number) => `/staff/student-and-parent-record/students/${studentId}`;

export const studentFullName = (s: Pick<StudentMatch, "firstName" | "middleName" | "lastName">) =>
  [s.firstName, s.middleName, s.lastName].filter(Boolean).join(" ");

export const studentPlacement = (s: Pick<StudentMatch, "className" | "armName">) => [s.className, s.armName].filter(Boolean).join(" ") || "No class";

// createdAt is UTC with an offset ("2026-12-08T09:42:10.000+00:00"), which Date parses correctly.
export const createdAgo = (createdAt: string) => {
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime()) ? "" : formatDistanceToNow(date, { addSuffix: true });
};

// "A few minutes" - if the clash was created this recently, the user's earlier save most likely worked.
const RECENT_MS = 10 * 60 * 1000;
export const wasCreatedRecently = (createdAt: string) => {
  const time = new Date(createdAt).getTime();
  return !Number.isNaN(time) && Date.now() - time < RECENT_MS && Date.now() - time > -RECENT_MS;
};

export const isDuplicateAdmissionNumberError = (error: unknown) => getApiErrorCode(error) === "DUPLICATE_ADMISSION_NUMBER";
export const isPossibleDuplicateStudentError = (error: unknown) => getApiErrorCode(error) === "POSSIBLE_DUPLICATE_STUDENT";

export const getExistingStudent = (error: unknown): StudentMatch | undefined => {
  const details = getApiErrorDetails(error) as { existingStudent?: StudentMatch } | undefined;
  return details?.existingStudent;
};

export const getDuplicateMatches = (error: unknown): StudentMatch[] => {
  const details = getApiErrorDetails(error) as { matches?: StudentMatch[] } | undefined;
  return Array.isArray(details?.matches) ? details.matches : [];
};

// Which copy to keep: the one with payments, then invoices, then scores, then the most parent links; a tie goes to the earliest created.
export const suggestStudentToKeep = (students: StudentMatch[]): StudentMatch | undefined =>
  [...students].sort(
    (a, b) =>
      Number(b.hasPayments) - Number(a.hasPayments) ||
      Number(b.hasInvoices) - Number(a.hasInvoices) ||
      Number(b.hasScores) - Number(a.hasScores) ||
      b.parentLinks - a.parentLinks ||
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )[0];

// 409s the user cannot override: the child is already registered (DUPLICATE_RECORD_REQUEST is the same thing, lost in a race).
export const isExactDuplicateStudentError = (error: unknown) => {
  const code = getApiErrorCode(error);
  return code === "DUPLICATE_STUDENT" || code === "DUPLICATE_RECORD_REQUEST";
};

// Records that would lose their visible history if deleted.
export const hasHistory = (s: Pick<StudentMatch, "hasScores" | "hasInvoices" | "hasPayments">) => s.hasScores || s.hasInvoices || s.hasPayments;

// DELETE /students/{ids} accepts at most 100 ids.
export const DELETE_BATCH_LIMIT = 100;
