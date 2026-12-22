"use client";

import { MidtermFormatSettings } from "../AcademicSettings/AcademicSetupView/MidtermFormatSettings";
import { ResultSubPage } from "./ResultSubPage";

export const MidTermReportSettings = () => (
  <ResultSubPage label="Mid-term report" url="/staff/settings/result/mid-term-report">
    <MidtermFormatSettings />
  </ResultSubPage>
);
