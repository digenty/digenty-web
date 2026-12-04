import { getTeacherWorkload } from "@/api/teacher-workload";
import { teacherWorkloadKeys } from "@/queries/teacher-workload";
import { useQuery } from "@tanstack/react-query";

export const useGetTeacherWorkload = (branchId?: number) => {
  return useQuery({
    queryKey: teacherWorkloadKeys.byBranch(branchId),
    queryFn: () => getTeacherWorkload(branchId),
    retry: false,
  });
};
