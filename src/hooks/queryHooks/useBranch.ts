import { keepPreviousPage } from "@/lib/keepPreviousPage";
import {
  addBranch,
  deleteBranch,
  getAllBranchesDetails,
  getBranchDetails,
  getBranchesBySchool,
  getBranchesForASchool,
  updateBranch,
} from "@/api/branch";
import { branchKeys } from "@/queries/branch";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { invalidateAcademicStructure, refreshIfStale } from "@/lib/academicStructureCache";

export const useGetBranches = () => {
  return useQuery({
    queryKey: branchKeys.branches,
    queryFn: getBranchesForASchool,
  });
};

export const useAddBranch = () => {
  return useMutation({
    mutationKey: branchKeys.addBranch,
    mutationFn: addBranch,
  });
};

export const useGetAllBranchesDetails = (termId?: number, search?: string) => {
  return useQuery({
    queryKey: branchKeys.allBranchesDetail(termId, search),
    queryFn: getAllBranchesDetails,
    placeholderData: keepPreviousPage(branchKeys.allBranchesDetail(termId, search), [2]),
  });
};

export const useGetBranchDetails = (branchId: number, termId?: number, search?: string, levelId?: number) => {
  return useQuery({
    queryKey: [branchKeys.branchDetail, branchId, termId, search, levelId],
    queryFn: () => getBranchDetails(branchId, termId, search, levelId),
    enabled: !!branchId,
  });
};

export const useUpdateBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: branchKeys.updateBranch,
    mutationFn: updateBranch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [branchKeys.branches] });
    },
  });
};

export const useGetBranchesBySchool = (schoolId?: number) => {
  return useQuery({
    queryKey: branchKeys.branchBySchool(String(schoolId)),
    queryFn: () => getBranchesBySchool(schoolId!),
    enabled: !!schoolId,
  });
};

export const useDeleteBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: branchKeys.delete,
    mutationFn: (branchId: number) => deleteBranch(branchId),
    onSuccess: () => invalidateAcademicStructure(queryClient),
    onError: refreshIfStale(queryClient),
  });
};
