import { StudentInputType, StudentsStatus } from "@/components/StudentAndParent/types";
import { PossibleDuplicateGroup } from "@/lib/studentDuplicates";
import { CommitUploadResponse, ValidateUploadResponse } from "@/components/StudentAndParent/BulkUpload/types";
import api from "@/lib/axios/axios-auth";
import { longestWord, searchWords, toPage, uniqueById } from "@/lib/recordSearch";
import { isAxiosError } from "axios";
import { getParents } from "./parent";
import { Parent, Student } from "./types";

// allowDuplicate: true = the user confirmed this is a different child, so the probable-duplicate check is skipped.
export const addStudent = async (payload: StudentInputType & { allowDuplicate?: boolean }) => {
  try {
    const { data } = await api.post("/students", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

// StudentOnboardingDto (the backend contract for both onboarding endpoints below) has no
// linkedParents field - the backend links the student to the authenticated parent itself.
export type StudentOnboardingInput = Omit<StudentInputType, "linkedParents">;

export const addStudentByParent = async (payload: StudentOnboardingInput) => {
  try {
    const { data } = await api.post("/students/onboarding", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

type StudentFilters = { branchId?: number; classId?: number; armId?: number; status?: StudentsStatus };

const PARENT_SEARCH_MAX_NAMES = 10;

// The student search only looks at the student's own details. When it finds nobody, look for a parent with that name and
// return their children, keeping the filters that are on. Whoever can't read parent records just gets no extra matches.
const findStudentsByParent = async (search: string, filters: StudentFilters): Promise<Student[]> => {
  try {
    const parents = await getParents({ limit: 50, pageParam: 0, branchId: filters.branchId, search });
    const children = uniqueById(((parents?.content ?? []) as Parent[]).flatMap(parent => parent.linkedStudents));
    if (children.length === 0) return [];

    const childIds = new Set(children.map(child => child.id));
    const names = [...new Set(children.map(child => longestWord(searchWords(child.fullName))).filter(Boolean))].slice(0, PARENT_SEARCH_MAX_NAMES);
    const results = await Promise.all(names.map(name => api.get("/students/school", { params: { ...filters, size: 100, page: 0, search: name } })));
    const students = results.flatMap(({ data }) => (data.data?.content ?? []) as Student[]).filter(Boolean);
    return uniqueById(students.filter(student => childIds.has(student.id)));
  } catch {
    return [];
  }
};

export const getStudents = async ({
  limit,
  pageParam,
  branchId,
  classId,
  armId,
  status,
  search,
}: {
  limit: number;
  pageParam: number;
  branchId?: number;
  classId?: number;
  armId?: number;
  status?: StudentsStatus;
  search?: string;
}) => {
  try {
    const term = search?.trim() || undefined;
    const filters = { branchId: branchId || undefined, classId: classId || undefined, armId: armId || undefined, status: status || undefined };
    const { data } = await api.get("/students/school", { params: { ...filters, size: limit, page: pageParam, search: term } }); // page starts from 0
    if (term && data.data?.totalElements === 0) return toPage(await findStudentsByParent(term, filters), pageParam, limit);
    return data.data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const validateStudentsUpload = async ({ file, branchId }: { file: File; branchId: number }): Promise<ValidateUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);
  try {
    const { data } = await api.post(`/students/upload/validate/${branchId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const commitStudentsUpload = async ({ batchId }: { batchId: string }): Promise<CommitUploadResponse> => {
  try {
    const { data } = await api.post(`/students/upload/${batchId}/commit`);
    return data.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const getStudentsDistribution = async (branchId?: number) => {
  try {
    const { data } = await api.get(`/students/status/distribution?${branchId ? `branchId=${branchId}` : ""}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const exportStudents = async ({
  branchId,
  classId,
  armId,
  status,
}: {
  branchId?: number;
  classId?: number;
  armId?: number;
  status?: StudentsStatus;
}) => {
  try {
    const res = await api.get(
      `/students/export?${branchId ? `branchId=${branchId}` : ""}${classId ? `${branchId && "&"}classId=${classId}` : ""}${armId ? `${branchId || (classId && "&")}armId=${armId}` : ""}${status ? `${branchId || classId || (armId && "&")}status=${status}` : ""}`,
      {
        responseType: "blob",
      },
    );

    const disposition = res.headers["content-disposition"];
    const filename = disposition?.match(/filename="?(.+)"?/)?.[1] ?? "students.xlsx";

    const blob = new Blob([res.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const downloadUrl = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();

    a.remove();
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const withdrawStudents = async (studentIds: number[]) => {
  try {
    const { data } = await api.put(`/students/withdraw/${studentIds.join(",")}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const deleteStudents = async (studentIds: number[]) => {
  try {
    const { data } = await api.delete(`/students/${studentIds.join(",")}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getPossibleDuplicates = async (branchId?: number): Promise<PossibleDuplicateGroup[]> => {
  try {
    const { data } = await api.get("/students/possible-duplicates", { params: branchId ? { branchId } : undefined });
    const body = data?.data ?? data;
    return Array.isArray(body) ? body : [];
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getStudent = async (studentId?: number) => {
  try {
    const { data } = await api.get(`/students/${studentId}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const editStudent = async (payload: StudentInputType & { studentId: number }) => {
  try {
    const { data } = await api.put("/students", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

// Self-service equivalent of editStudent for the parent portal onboarding flow -
// PUT /students is staff-permission-gated; this lets a parent update their own
// linked student instead, matching updateParentOnboarding.
export const updateStudentOnboarding = async (payload: StudentOnboardingInput & { studentId: number }) => {
  try {
    const { data } = await api.put("/students/onboarding", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getStudentReport = async ({ studentId, termId, armId }: { studentId?: number; termId?: number; armId?: number | null }) => {
  try {
    const { data } = await api.get(`/report-card/student/${studentId}/arm/${armId}?termId=${termId}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export type StudentResultHistoryItem = {
  sessionId: number;
  sessionName: string;
  termId: number;
  term: string;
  /** The arm the student was in during that term (not necessarily the current one). */
  armId: number;
  classArmName: string;
  overallPercentage?: number | null;
  position?: number | null;
  published?: boolean;
};

/** Every term the student has results for, newest first, across all sessions. */
export const getStudentResultHistory = async (studentId: number): Promise<StudentResultHistoryItem[]> => {
  try {
    const { data } = await api.get(`/report-card/student/${studentId}/history`);
    const body = data?.data ?? data;
    return Array.isArray(body) ? body : (body?.terms ?? []);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const addTeacherInput = async (payload: {
  studentId: number;
  armId: number;
  ratings: { skillId: number; rating: number }[];
  classTeacherComment: string;
  /** Up to 1000 chars. Omit to leave the stored comment alone; send "" to clear it. */
  midtermComment?: string;
}) => {
  try {
    const { data } = await api.post("/teacher-input", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getTeacherInputByStudentArm = async ({ studentId, armId }: { studentId: number; armId: number }) => {
  try {
    const { data } = await api.get(`/teacher-input/student/${studentId}/arm/${armId}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

// Proposed batch counterpart to GET /teacher-input/student/{studentId}/arm/{armId} so a roster grid can
// hydrate every student's current ratings (and the category/skill list) in one call instead of one
// request per student.
export const getArmTeacherInput = async (armId: number) => {
  try {
    const { data } = await api.get(`/teacher-input/arm/${armId}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

// Proposed batch counterpart to POST /teacher-input (which only saves one student at a time) so a class
// roster's development ratings can be submitted in a single request, mirroring how /report/subject/students
// batches score submission across a whole arm.
export const submitArmTeacherInput = async (payload: {
  armId: number;
  studentReports: {
    studentId: number;
    ratings: { skillId: number; rating: number }[];
    classTeacherComment?: string | null;
    /** Null/missing leaves the stored comment alone; "" clears it. */
    midtermComment?: string | null;
  }[];
}) => {
  try {
    const { data } = await api.post(`/teacher-input/arm/${payload.armId}`, { studentReports: payload.studentReports });
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};
