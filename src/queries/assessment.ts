export const assessmentKeys = {
  addDefault: ["addAssessmentDefault"] as const,
  add: ["addAssessment"] as const,
  updateAssessmentForLevel: ["updateAssessmentForLevel"] as const,
  getClassAssessment: ["getClassAssessment"] as const,
  classAssessments: (classId: number) => ["getClassAssessment", classId] as const,
  getBranchAssessment: ["getBranchAssessment"] as const,
  getSchoolAssessment: ["getSchoolAssessment"] as const,
  updateMidterm: ["updateMidtermAssessments"] as const,
  deleteAssessment: ["deleteAssessment"] as const,
  getAssessmentDefault: ["getAssessmentDefault"] as const,
};
