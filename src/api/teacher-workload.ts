import { isAxiosError } from "axios";
import api from "@/lib/axios/axios-auth";

export type WorkloadClass = {
  armId: number;
  classId?: number;
  classArmName: string;
  studentCount?: number;
};

export type WorkloadSubject = {
  subjectId: number;
  subjectName: string;
  armId: number;
  classId?: number;
  classArmName: string;
  studentCount?: number;
};

export type TeacherWorkload = {
  staffId: number;
  name: string;
  avatar?: string | null;
  branchId?: number;
  branchName?: string;
  /** Arms where this teacher is the class teacher. */
  classTeacherOf: WorkloadClass[];
  /** Subject + arm pairs this teacher teaches. */
  subjects: WorkloadSubject[];
  totalClasses?: number;
  totalSubjects?: number;
  totalStudents?: number;
};

export type UnassignedClass = { armId: number; classId?: number; classArmName: string; branchId?: number; branchName?: string };
export type UnassignedSubject = { subjectId: number; subjectName: string; armId: number; classId?: number; classArmName: string; branchId?: number };

export type TeacherWorkloadResponse = {
  summary?: {
    totalTeachers?: number;
    classesWithoutTeacher?: number;
    subjectsWithoutTeacher?: number;
  };
  teachers: TeacherWorkload[];
  unassigned?: {
    classes?: UnassignedClass[];
    subjects?: UnassignedSubject[];
  };
};

export const getTeacherWorkload = async (branchId?: number): Promise<TeacherWorkloadResponse> => {
  try {
    const params = new URLSearchParams();
    if (branchId) params.append("branchId", String(branchId));
    const query = params.toString();
    const { data } = await api.get(`/teachers/workload${query ? `?${query}` : ""}`);
    const body = data?.data ?? data;
    return { ...body, teachers: body?.teachers ?? [] };
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};
