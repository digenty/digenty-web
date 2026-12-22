"use client";
import { CSVUpload, ValidationError } from "@/components/StudentAndParent/BulkUpload/CSVUpload";
import { ConfirmUpload } from "@/components/StudentAndParent/BulkUpload/ConfirmUpload";
import { CSVUploadProgress } from "@/components/StudentAndParent/BulkUpload/CSVUploadProgress";
import { Step, UploadInvalidRow, ValidateUploadResponse } from "@/components/StudentAndParent/BulkUpload/types";
import { getUploadErrorMessage, isBatchExpired, isUnknownHeaders } from "@/components/StudentAndParent/BulkUpload/uploadErrors";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCommitStaffsUpload, useValidateStaffsUpload } from "@/hooks/queryHooks/useStaff";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Branch } from "@/api/types";
import { StaffUploadInstructions } from "./StaffUploadInstructions";
import { StaffShell } from "../StaffShell";

const STAFF_LIST_URL = "/staff/settings/permissions?tab=staff";

const steps: Step[] = [
  { id: 1, label: "Instructions", completed: false },
  { id: 2, label: "Upload Staff", completed: false },
  { id: 3, label: "Confirm & Upload", completed: false },
];

const mapInvalidRows = (rows: UploadInvalidRow[] = []): ValidationError[] =>
  rows.map(row => ({
    row: row.rowNumber,
    errors: row.errors.map(error => (error.field ? `${error.field}: ${error.message}` : error.message)),
  }));

export const StaffsUpload = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [branchSelected, setBranchSelected] = useState<Branch | null>(null);
  const [validation, setValidation] = useState<ValidateUploadResponse | null>(null);
  const [uploadResult, setUploadResult] = useState<{ uploaded: number; errors: ValidationError[] } | null>(null);

  const { mutate: validateUpload, isPending: isValidating } = useValidateStaffsUpload({ branchId: branchSelected?.id });
  const { mutate: commitUpload, isPending: isCommitting } = useCommitStaffsUpload();

  const validationErrors = mapInvalidRows(validation?.invalidRows);
  const validCount = validation?.summary?.valid ?? 0;

  const handleFileChange = (nextFile: File | null) => {
    setFile(nextFile);
    setValidation(null);
  };

  const goToNext = () => {
    if (currentStep === 1) {
      setCompletedSteps(prev => [...prev, 1]);
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      if (!file || !branchSelected) return;

      validateUpload(
        { file },
        {
          onSuccess: response => {
            setValidation(response);
            setCompletedSteps(prev => [...prev, 2]);
            setCurrentStep(3);
          },
          onError: error => {
            if (isUnknownHeaders(error)) {
              toast({
                title: "Unrecognised column headers",
                description: getUploadErrorMessage(error, "Rename or remove the unrecognised column(s), then upload again."),
                type: "error",
              });
              return;
            }
            toast({
              title: "Could not validate file",
              description: getUploadErrorMessage(error, "Check that the file matches the template and try again."),
              type: "error",
            });
          },
        },
      );
      return;
    }

    if (!validation) return;

    commitUpload(
      { batchId: validation.batchId },
      {
        onSuccess: result => {
          const imported = result?.summary?.imported ?? 0;
          const failed = result?.summary?.failed ?? 0;

          if (failed > 0) {
            setUploadResult({ uploaded: imported, errors: mapInvalidRows(result.failedRows) });
            toast({
              title: `${imported} of ${imported + failed} staff member(s) imported`,
              description: `${failed} row(s) had errors and were skipped — see the breakdown below.`,
              type: imported === 0 ? "error" : "warning",
            });
            return;
          }

          toast({
            title: "Successfully uploaded staff",
            description: result?.message ?? "Success",
            type: "success",
          });
          setFile(null);
          router.push(STAFF_LIST_URL);
        },
        onError: error => {
          if (isBatchExpired(error)) {
            toast({
              title: "This import has already been completed",
              description: "The batch was already committed or has expired. Refreshing the staff list.",
              type: "warning",
            });
            router.push(STAFF_LIST_URL);
            return;
          }

          toast({
            title: "Could not upload staff",
            description: getUploadErrorMessage(error, "Something went wrong"),
            type: "error",
          });
        },
      },
    );
  };

  const handlePrevious = () => {
    if (uploadResult) {
      setUploadResult(null);
      setFile(null);
      setValidation(null);
      setCompletedSteps([1]);
      setCurrentStep(2);
      return;
    }

    if (currentStep === steps.length) {
      setValidation(null);
      setCompletedSteps(prev => prev.filter(id => id !== 2));
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      setCompletedSteps(prev => prev.filter(id => id !== 1));
      setCurrentStep(1);
      return;
    }

    router.back();
  };

  const downloadErrorReport = () => {
    const reportErrors = uploadResult ? uploadResult.errors : validationErrors;
    const headers = ["Row", "Errors"];

    const rows = reportErrors.map(item => [item.row, item.errors.join(" | ")]);

    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "error-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <StaffShell title="Import staff" subtitle="Add many staff at once from a spreadsheet. Nothing is saved until you confirm.">
      <section className="border-border-default bg-bg-default shadow-light rounded-2xl border p-4 md:p-6">
        <div className="mx-auto w-full max-w-150 space-y-4 md:space-y-6">
          <CSVUploadProgress currentStep={currentStep} steps={steps} className="w-full" completedSteps={completedSteps} />

          {uploadResult ? (
            <ConfirmUpload
              entity="Staff"
              errors={uploadResult.errors}
              validCount={uploadResult.uploaded}
              downloadErrorReport={downloadErrorReport}
              title="Upload Results"
              subtitle="Here's what happened during the import."
              bannerText={`${uploadResult.errors.length} row(s) had errors and were not imported.`}
            />
          ) : currentStep === 1 ? (
            <StaffUploadInstructions />
          ) : currentStep === steps.length ? (
            <ConfirmUpload
              entity="Staff"
              errors={validationErrors}
              validCount={validCount}
              downloadErrorReport={downloadErrorReport}
              bannerText={
                validationErrors.length > 0
                  ? `${validationErrors.length} row(s) have errors and will be skipped. Only the ${validCount} valid row(s) will be imported.`
                  : undefined
              }
            />
          ) : (
            <CSVUpload branchSelected={branchSelected} setBranchSelected={setBranchSelected} file={file} setFile={handleFileChange} entity="Staff" />
          )}

          <div className="border-border-default mt-6 flex w-full items-center justify-between border-t pt-4">
            <Button
              variant="outline"
              onClick={handlePrevious}
              className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 rounded-xl border px-4 text-sm font-medium"
            >
              {uploadResult ? "Upload another file" : currentStep === 1 ? "Cancel" : "Back"}
            </Button>

            <Button
              disabled={
                !uploadResult &&
                ((currentStep === 2 && (file === null || !branchSelected || isValidating)) ||
                  (currentStep === steps.length && (validCount === 0 || isCommitting)))
              }
              onClick={uploadResult ? () => router.push(STAFF_LIST_URL) : goToNext}
              className="h-10 rounded-xl bg-[#FFB8E8]! px-4 text-sm font-medium text-[#1c1b29]! hover:bg-[#ffa6e2]!"
            >
              {(isValidating || isCommitting) && <Spinner className="size-4" />}
              <span>{uploadResult ? "Done" : currentStep === steps.length ? "Confirm & import" : "Continue"}</span>
            </Button>
          </div>
        </div>
      </section>
    </StaffShell>
  );
};
