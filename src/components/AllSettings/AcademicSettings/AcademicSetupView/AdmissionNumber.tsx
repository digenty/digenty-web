"use client";

import { Edit } from "@digenty/icons";
import { ErrorComponent } from "@/components/Error/ErrorComponent";

import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/Toggle";
import { CARD, CardHeader, FIELD, FieldBlock, OUTLINE_BTN, PINK_BTN, READ_FIELD, Segmented, ToggleRow } from "../../InvoiceSettings/ui";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useGetAdmissionNumberDetails, useUpdateAdmissionNumber } from "@/hooks/queryHooks/useAdmisssion";
import { canManageSettings } from "@/lib/permissions/settings";
import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/apiError";

const DIGITS = [2, 3, 4];

const buildPreview = (prefix: string, numberFormat: string, startingNumber: string, padding: string, separator: string): string => {
  const seq = String(parseInt(startingNumber) || 1).padStart(Number(padding) || 2, "0");
  const year = numberFormat;
  const sep = separator || "-";
  return [prefix || "ADM", year, seq].filter(Boolean).join(sep).toUpperCase();
};

export const AdmissionNumberSetupDone = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [prefix, setPrefix] = useState("");
  const [numberFormat, setNumberFormat] = useState("");
  const [startingNumber, setStartingNumber] = useState("");
  const [padding, setPadding] = useState("");
  const [includeClassOfEntry, setIncludeClassOfEntry] = useState("");
  const [separator, setSeparator] = useState("");

  const { data: admissionResponse, isLoading, isError, error } = useGetAdmissionNumberDetails();
  const { mutateAsync: updateAdmission } = useUpdateAdmissionNumber();

  const currentYear = String(new Date().getFullYear());

  const admission = admissionResponse?.data ?? admissionResponse?.[0];

  useEffect(() => {
    if (!admission) return;
    setPrefix(admission.prefix ?? "");
    setNumberFormat(currentYear);
    setStartingNumber(String(admission.startingNumber ?? ""));
    setPadding(String(admission.padding ?? ""));
    setIncludeClassOfEntry(admission.includeClassOfEntry !== undefined ? String(admission.includeClassOfEntry) : "");
    setSeparator(admission.separator ?? "");
  }, [admission, currentYear]);

  const preview = buildPreview(prefix, numberFormat, startingNumber, padding, separator);

  const handleEdit = () => setIsEditing(true);

  const handleCancel = () => {
    if (admission) {
      setPrefix(admission.prefix ?? "");
      setNumberFormat(currentYear);
      setStartingNumber(String(admission.startingNumber ?? ""));
      setPadding(String(admission.padding ?? ""));
      setIncludeClassOfEntry(admission.includeClassOfEntry !== undefined ? String(admission.includeClassOfEntry) : "");
      setSeparator(admission.separator ?? "");
    }
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!admission?.id) return;

    if (!prefix || !numberFormat || !startingNumber || !padding || !includeClassOfEntry || !separator) {
      toast({ title: "All fields are required", description: "Please fill in all fields before saving.", type: "warning" });
      return;
    }

    setIsSaving(true);
    try {
      await updateAdmission({
        payload: {
          prefix,
          numberFormat,
          startingNumber: parseInt(startingNumber),
          padding: parseInt(padding),
          includeClassOfEntry: includeClassOfEntry === "true",
          separator,
        },
        id: admission.id,
      });

      toast({ title: "Admission number updated", description: "Your admission number format has been saved.", type: "success" });
      setIsEditing(false);
    } catch (error: unknown) {
      const message = getApiErrorMessage(error, "Something went wrong. Please try again.");

      toast({
        title: "Failed to update",
        description: message,
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const separatorOptions = [
    { value: "/", label: "/" },
    { value: "-", label: "-" },
    { value: "_", label: "_" },
    { value: ".", label: "." },
  ];
  if (separator && !separatorOptions.some(o => o.value === separator)) separatorOptions.push({ value: separator, label: separator });

  const disabled = !isEditing;

  return (
    <div className="w-full">
      {isLoading && (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      )}
      {!isLoading && isError && (
        <div className="flex h-80 w-full items-center justify-center">
          <ErrorComponent
            title="Couldn't load admission numbers"
            description={`${error.message || "This is our problem, we are looking into it so as to serve you better"}`}
            buttonText="Retry"
            retryFailed
          />
        </div>
      )}
      {!isLoading && !isError && (
        <section className={CARD}>
          <CardHeader
            title="Admission numbers"
            subtitle="Given to each new student automatically. Change the parts and watch the example update."
            action={
              !isEditing && (
                <PermissionCheck permissionUtility={canManageSettings}>
                  <Button type="button" onClick={handleEdit} className={OUTLINE_BTN}>
                    <Edit fill="var(--color-icon-default-muted)" /> Edit
                  </Button>
                </PermissionCheck>
              )
            }
          />

          <div className="flex flex-col items-center gap-1 rounded-2xl bg-[#EAFBF1] px-4 py-8 text-center dark:bg-[#12301f]">
            <span className="text-sm text-[#1B7A4B]">Example of the next admission number</span>
            <span className="text-3xl font-bold tracking-wide break-all text-[#0F5A36] md:text-5xl dark:text-[#7be0a8]">{preview}</span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <FieldBlock label="Starts with" hint="Short school code, e.g. ZOK or ADM">
              {isEditing ? (
                <Input value={prefix} onChange={e => setPrefix(e.target.value)} className={FIELD} placeholder="e.g. ADM" />
              ) : (
                <div className={READ_FIELD}>{prefix || "—"}</div>
              )}
            </FieldBlock>

            <FieldBlock label="Next number" hint="Counts up from here">
              {isEditing ? (
                <Input value={startingNumber} onChange={e => setStartingNumber(e.target.value)} type="number" className={FIELD} placeholder="1" />
              ) : (
                <div className={READ_FIELD}>{startingNumber || "—"}</div>
              )}
            </FieldBlock>

            <FieldBlock label="Separator" hint="Character between the parts of the number">
              <Segmented label="Separator" options={separatorOptions} value={separator} onChange={setSeparator} disabled={disabled} />
            </FieldBlock>

            <FieldBlock label="Number length">
              <Segmented
                label="Number length"
                options={DIGITS.map(d => ({ value: String(d), label: `${d} digits` }))}
                value={padding}
                onChange={setPadding}
                disabled={disabled}
              />
            </FieldBlock>
          </div>

          <div className="flex flex-col gap-4">
            <ToggleRow title="Include the year they joined" hint={`Adds ${currentYear} — always included`}>
              <Toggle withBorder={false} checked readOnly disabled />
            </ToggleRow>
            <ToggleRow title="Include the class they joined" hint="Adds e.g. JSS1">
              <Toggle
                withBorder={false}
                checked={includeClassOfEntry === "true"}
                disabled={disabled}
                onChange={e => setIncludeClassOfEntry((e.target as HTMLInputElement).checked ? "true" : "false")}
              />
            </ToggleRow>
          </div>

          {isEditing && (
            <div className="border-border-default flex items-center justify-end gap-2 border-t pt-4">
              <Button type="button" onClick={handleCancel} disabled={isSaving} className={OUTLINE_BTN}>
                Cancel
              </Button>
              <PermissionCheck permissionUtility={canManageSettings}>
                <Button type="button" onClick={handleSave} disabled={isSaving} className={PINK_BTN}>
                  {isSaving && <Spinner className="size-4" />}
                  Save changes
                </Button>
              </PermissionCheck>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
