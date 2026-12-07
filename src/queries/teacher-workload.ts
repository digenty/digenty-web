export const teacherWorkloadKeys = {
  all: ["teacherWorkload"] as const,
  byBranch: (branchId?: number) => ["teacherWorkload", branchId ?? "all"] as const,
};
