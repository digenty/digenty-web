import { ReactNode } from "react";
import { CorsImage } from "../CorsImage";

// Shared header for the term and mid-term report cards: large school logo centred at the top, with the school name and subtitle stacked underneath.
// The logo comes straight from the report payload (`schoolLogo`).
export const ReportHeader = ({ schoolName, schoolLogo, children }: { schoolName: string; schoolLogo?: string | null; children: ReactNode }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-5">
      {schoolLogo && <CorsImage src={schoolLogo} alt={schoolName} className="h-40 w-full max-w-md object-contain md:h-48 md:max-w-lg" />}
      <h1 className="text-bg-basic-cyan-contrast text-center text-xl font-semibold">{schoolName}</h1>
      {children}
    </div>
  );
};
