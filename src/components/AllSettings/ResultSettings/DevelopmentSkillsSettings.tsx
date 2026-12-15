"use client";

import { DevelopmentSettings } from "../AcademicSettings/AcademicSetupView/DevelopmentSettings";
import { ResultSubPage } from "./ResultSubPage";

export const DevelopmentSkillsSettings = () => (
  <ResultSubPage label="Development skills" url="/staff/settings/result/development-skills">
    <DevelopmentSettings />
  </ResultSubPage>
);
