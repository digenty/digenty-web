import {
  addStudent,
  addStudentByParent,
  addTeacherInput,
  commitStudentsUpload,
  deleteStudents,
  editStudent,
  exportStudents,
  getArmTeacherInput,
  getPossibleDuplicates,
  getStudent,
  getStudentReport,
  getStudentResultHistory,
  getStudents,
  getStudentsDistribution,
  getTeacherInputByStudentArm,
  submitArmTeacherInput,
  updateStudentOnboarding,
  validateStudentsUpload,
  withdrawStudents,
} from "@/api/student";
import { updateAssignSubjectTeacher } from "@/api/subject";
import { StudentsStatus } from "@/components/StudentAndParent/types";
import { staffKeys } from "@/queries/staff";
import { parentKeys } from "@/queries/parent";
import { studentKeys } from "@/queries/student";
import { subjectKeys } from "@/queries/subject";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { invalidateAcademicStructure } from "@/lib/academicStructureCache";

export const useAddStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: studentKeys.addStudent,
    mutationFn: addStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [studentKeys.all] });
      queryClient.invalidateQueries({ queryKey: [studentKeys.studentsDistributionByBranch] });
    },
  });
};

export const useAddStudentByParent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: studentKeys.addStudentByParent,
    mutationFn: addStudentByParent,
    onSuccess: data => {
      // GET /students/{id} is staff-only and 403s a parent, and there is no parent-portal
      // equivalent that returns full student fields - so seed useGetStudent's cache straight
      // from this response instead of ever refetching it for the Review step to read.
      if (data?.data?.id) {
        queryClient.setQueryData([studentKeys.getStudent, data.data.id], data);

        // The onboarding Review step and the Back-to-student step both read the child list from the
        // parent's own profile (GET /parent/portal/me), which is cached for minutes. Without this they
        // keep showing "no student" for a child that was just added. Append the child straight away so
        // nothing flickers, then refetch to pick up whatever the backend adds (e.g. the relationship).
        const added = data.data;
        queryClient.setQueryData(parentKeys.getMyProfile, (profile: { data?: { linkedStudents?: { id: number }[] } } | null | undefined) => {
          if (!profile?.data) return profile;
          const linked = profile.data.linkedStudents ?? [];
          if (linked.some(s => s.id === added.id)) return profile;
          const fullName = [added.firstName, added.lastName].filter(Boolean).join(" ");
          return {
            ...profile,
            data: { ...profile.data, linkedStudents: [...linked, { id: added.id, fullName, image: added.image ?? null, relationship: null }] },
          };
        });
        queryClient.invalidateQueries({ queryKey: parentKeys.getMyProfile });
      }
    },
  });
};

export const useGetStudents = ({
  limit,
  branchId,
  classId,
  armId,
  status,
  search,
  enabled = true,
}: {
  limit: number;
  branchId?: number;
  classId?: number;
  armId?: number;
  status?: StudentsStatus;
  search?: string;
  enabled?: boolean;
}) => {
  return useInfiniteQuery({
    queryKey: [studentKeys.all, branchId, classId, armId, status, search],
    queryFn: ({ pageParam }) => getStudents({ pageParam, limit, branchId, classId, armId, status, search }),
    initialPageParam: 0,
    enabled,
    getNextPageParam: lastPage => {
      if (lastPage.last) return undefined;
      return lastPage.number + 1;
    },
  });
};

export const useValidateStudentsUpload = ({ branchId }: { branchId?: number }) => {
  return useMutation({
    mutationKey: studentKeys.studentsValidateUpload,
    mutationFn: ({ file }: { file: File }) => validateStudentsUpload({ file, branchId: branchId! }),
  });
};

export const useCommitStudentsUpload = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: studentKeys.studentsCommitUpload,
    mutationFn: ({ batchId }: { batchId: string }) => commitStudentsUpload({ batchId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [studentKeys.all] });
      queryClient.invalidateQueries({ queryKey: [studentKeys.studentsDistributionByBranch] });
    },
  });
};

export const useGetStudentsDistribution = (branchId?: number) => {
  return useQuery({
    queryKey: [studentKeys.studentsDistributionByBranch, branchId],
    queryFn: () => getStudentsDistribution(branchId),
  });
};

export const useExportStudents = ({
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
  return useMutation({
    mutationKey: studentKeys.exportStudents,
    mutationFn: () => exportStudents({ branchId, classId, armId, status }),
  });
};

export const useWithdrawStudents = (studentIds: number[]) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: studentKeys.withdrawStudents,
    mutationFn: () => withdrawStudents(studentIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [studentKeys.all] });
      queryClient.invalidateQueries({ queryKey: [studentKeys.studentsDistributionByBranch] });
    },
  });
};

export const useDeleteStudents = (studentIds: number[]) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: studentKeys.deleteStudents,
    // ids passed to mutate() win, so a screen that picks rows right before deleting does not depend on state having re-rendered.
    mutationFn: (ids?: number[]) => deleteStudents(ids ?? studentIds),
    // Deleting ends the student's class placement, so arm rosters and dashboard counts change too.
    onSuccess: () => {
      invalidateAcademicStructure(queryClient);
      queryClient.invalidateQueries({ queryKey: [studentKeys.all] });
      queryClient.invalidateQueries({ queryKey: [studentKeys.studentsDistributionByBranch] });
      queryClient.invalidateQueries({ queryKey: ["possibleDuplicates"] });
    },
  });
};

export const useGetPossibleDuplicates = (branchId?: number) => {
  return useQuery({
    queryKey: studentKeys.possibleDuplicates(branchId),
    queryFn: () => getPossibleDuplicates(branchId),
    retry: false,
  });
};

export const useGetStudent = (studentId?: number) => {
  return useQuery({
    queryKey: [studentKeys.getStudent, studentId],
    queryFn: () => getStudent(studentId),
    enabled: !!studentId,
  });
};

export const useGetStudentReport = ({ studentId, termId, armId }: { studentId?: number; termId?: number; armId?: number | null }) => {
  return useQuery({
    queryKey: [studentKeys.studentReport, studentId, termId, armId],
    queryFn: () => getStudentReport({ studentId, termId, armId }),
    enabled: typeof studentId === "number" && !Number.isNaN(studentId) && !!termId && !!armId,
  });
};

export const useGetStudentResultHistory = (studentId?: number) => {
  return useQuery({
    queryKey: studentKeys.studentResultHistory(studentId),
    queryFn: () => getStudentResultHistory(studentId!),
    enabled: typeof studentId === "number" && !Number.isNaN(studentId),
    retry: false,
  });
};

export const useEditStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: studentKeys.editStudent,
    mutationFn: editStudent,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [studentKeys.all] });
      queryClient.invalidateQueries({ queryKey: [studentKeys.getStudent, variables.studentId] });
      queryClient.invalidateQueries({ queryKey: [studentKeys.studentsDistributionByBranch] });
    },
  });
};

export const useUpdateStudentOnboarding = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: studentKeys.updateStudentOnboarding,
    mutationFn: updateStudentOnboarding,
    onSuccess: (data, variables) => {
      // Same reasoning as useAddStudentByParent - seed the cache from the response rather than
      // invalidating, since invalidating would trigger a refetch against the staff-only endpoint.
      queryClient.setQueryData([studentKeys.getStudent, variables.studentId], data);
      // The child's name may have changed, and the profile's linkedStudents list carries it.
      queryClient.invalidateQueries({ queryKey: parentKeys.getMyProfile });
    },
  });
};

export const useAddTeacherInput = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: studentKeys.teacherInput,
    mutationFn: addTeacherInput,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [studentKeys.studentReport] });
      queryClient.invalidateQueries({ queryKey: [studentKeys.teacherInputByStudentArm] });
    },
  });
};

export const useGetTeacherInputByStudentArm = ({ studentId, armId, enabled = true }: { studentId?: number; armId?: number; enabled?: boolean }) => {
  return useQuery({
    queryKey: [studentKeys.teacherInputByStudentArm, studentId, armId],
    queryFn: () => getTeacherInputByStudentArm({ studentId: studentId!, armId: armId! }),
    enabled: enabled && !!studentId && !!armId,
  });
};

export const useGetArmTeacherInput = (armId?: number) => {
  return useQuery({
    queryKey: [studentKeys.armTeacherInput, armId],
    queryFn: () => getArmTeacherInput(armId!),
    enabled: !!armId,
  });
};

export const useSubmitArmTeacherInput = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: studentKeys.submitArmTeacherInput,
    mutationFn: submitArmTeacherInput,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [studentKeys.studentReport] });
      queryClient.invalidateQueries({ queryKey: [studentKeys.teacherInputByStudentArm] });
      queryClient.invalidateQueries({ queryKey: [studentKeys.armTeacherInput] });
    },
  });
};

export const useUpdateAssignSubjectTeacher = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: subjectKeys.updateTeacherSubjectAssignment,
    mutationFn: (payload: { teacherId: number; subjectArmAndClassDtos: { subjectId: number; armId: number }[] }) =>
      updateAssignSubjectTeacher(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: staffKeys.staffDetails(variables.teacherId) });
    },
  });
};
