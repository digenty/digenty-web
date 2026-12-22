"use client";

import { AcademicAssAndGradeSetupDone } from "../AcademicSettings/AcademicSetupView/GradingAndAssessment";
import { ResultSubPage } from "./ResultSubPage";

/** Assessment weights and grade bands per level, on their own page under Report cards. */
export const AssessmentGradingSettings = () => (
  <ResultSubPage label="Assessment & grading" url="/staff/settings/result/assessment-grading">
    <AcademicAssAndGradeSetupDone />
  </ResultSubPage>
);
