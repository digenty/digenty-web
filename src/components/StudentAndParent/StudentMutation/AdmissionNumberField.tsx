import { toast } from "@/components/Toast";
import { Tooltip } from "@/components/Tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useGenerateAdmissionNumber } from "@/hooks/queryHooks/useAdmission";
import { useGetAdmissionNumberDetails } from "@/hooks/queryHooks/useAdmisssion";
import { cn } from "@/lib/utils";
import { FormikProps } from "formik";
import { Wand2 } from "lucide-react";
import { StudentInputValues } from "../types";
import { getApiErrorCode, getApiErrorReason } from "@/lib/apiError";
import { ADMISSION_NUMBER_SETTINGS_PATH, createdAgo, StudentMatch, studentFullName, studentPath, wasCreatedRecently } from "@/lib/studentDuplicates";
import Link from "next/link";
import { useRouter } from "next/navigation";

// A 409 DUPLICATE_ADMISSION_NUMBER, kept with the number it was about so it disappears as soon as the user edits the field.
export interface AdmissionNumberClash {
  admissionNumber: string;
  message: string;
  existingStudent?: StudentMatch;
}

const values_admission = (formik: FormikProps<StudentInputValues>) => formik.values.admissionNumber.trim();

export const AdmissionNumberField = ({
  formik,
  onGenerated,
  clash,
  formatWarning,
}: {
  formik: FormikProps<StudentInputValues>;
  onGenerated?: (number: string) => void;
  clash?: AdmissionNumberClash | null;
  /** Shown as a hint: numbers from before Axis can be in another format, so it never blocks saving. */
  formatWarning?: string;
}) => {
  const activeClash = clash && clash.admissionNumber === values_admission(formik) ? clash : null;
  const router = useRouter();
  const { handleBlur, handleChange, errors, touched, values, setFieldValue } = formik;
  const { mutateAsync: generateMutation, isPending: isGenerating } = useGenerateAdmissionNumber();
  const { data: admissionResponse } = useGetAdmissionNumberDetails();

  const admissionFormat = () => {
    const admission = admissionResponse?.data ?? (Array.isArray(admissionResponse) ? admissionResponse[0] : null);

    if (!admission || (!admission.prefix && !admission.startingNumber)) {
      return "Input Admission Number";
    }

    const prefix = admission.prefix || "";
    const numberFormat = admission.numberFormat || "";
    const padding = admission.padding || 0;
    const startingNumber = admission.startingNumber || 0;
    const separator = admission.separator || "";

    const seq = String(parseInt(startingNumber) || 1).padStart(Number(padding) || 2, "0");
    return [prefix, numberFormat, seq].filter(Boolean).join(separator);
  };

  const handleAutoGenerate = async () => {
    if (!values.classId) return;

    await generateMutation(values.classId, {
      onSuccess: data => {
        if (data?.data?.number) {
          setFieldValue("admissionNumber", data?.data?.number);
          // The backend just generated this number, so it's authoritative — the client-side
          // format regex doesn't know about school-specific tokens (e.g. a class-level segment)
          // it can embed, and shouldn't second-guess it.
          onGenerated?.(data.data.number);
          toast({
            title: "Admission number generated",
            type: "success",
          });
        }
      },
      onError: error => {
        toast({
          title: "Could not generate admission number",
          description: getApiErrorReason(error),
          type: "error",
          // The next 1,000 numbers are all taken: the fix is to raise the starting number in the settings.
          ...(getApiErrorCode(error) === "INVALID_REQUEST" && /admission numbers are all in use/i.test(getApiErrorReason(error) ?? "")
            ? { button: { label: "Open settings", onClick: () => router.push(ADMISSION_NUMBER_SETTINGS_PATH) } }
            : {}),
        });
      },
    });
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="admissionNumber" className="text-text-default text-sm font-medium">
        Admission Number<small className="text-text-destructive text-xs">*</small>
      </Label>
      <div className="flex w-full items-center gap-2">
        <Input
          id="admissionNumber"
          onChange={handleChange}
          placeholder={admissionFormat()}
          onBlur={handleBlur}
          value={values.admissionNumber}
          type="text"
          className={cn(
            "text-text-muted bg-bg-input-soft! placeholder:text-text-hint border-none text-sm font-normal",
            ((errors.admissionNumber && touched.admissionNumber) || activeClash) && "border-border-destructive border",
          )}
        />
        <Tooltip
          Trigger={
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={isGenerating || !values.classId}
              onClick={handleAutoGenerate}
              className="border-border-default shrink-0 cursor-pointer"
            >
              {isGenerating ? <Spinner className="text-text-muted h-4 w-4" /> : <Wand2 className="text-text-muted h-4 w-4" />}
            </Button>
          }
          description={values.classId ? "Auto generate admission number" : "Select a class first"}
          side="top"
        />
      </div>
      {activeClash ? (
        <div className="space-y-1">
          <p data-field-error className="text-text-destructive text-xs font-light">
            {activeClash.message}
          </p>
          {activeClash.existingStudent && (
            <p className="text-text-subtle text-xs font-light">
              {wasCreatedRecently(activeClash.existingStudent.createdAt)
                ? `This student was added ${createdAgo(activeClash.existingStudent.createdAt)}, so your earlier save most likely worked. `
                : ""}
              <Link
                href={studentPath(activeClash.existingStudent.studentId)}
                target="_blank"
                className="text-text-informative font-medium underline underline-offset-2"
              >
                Open {studentFullName(activeClash.existingStudent)}
              </Link>
            </p>
          )}
        </div>
      ) : (
        touched.admissionNumber &&
        errors.admissionNumber && (
          <p data-field-error className="text-text-destructive text-xs font-light">
            {errors.admissionNumber}
          </p>
        )
      )}
      {!activeClash && !errors.admissionNumber && formatWarning && <p className="text-bg-basic-orange-strong text-xs font-light">{formatWarning}</p>}
    </div>
  );
};
