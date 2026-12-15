"use client";

import { Edit } from "@digenty/icons";
import Image from "next/image";
import { useFormik } from "formik";
import React, { useRef, useState } from "react";

import { uploadImage } from "@/app/actions/upload-image";
import { Avatar } from "@/components/Avatar";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageSettings } from "@/lib/permissions/settings";
import { toast } from "@/components/Toast";
import { Toggle } from "@/components/Toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CARD, CardHeader, FIELD, FieldBlock, OUTLINE_BTN, PINK_BTN, ToggleRow } from "./ui";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

import { InvoiceSettingsResponse, ResetRule, UpdateInvoiceSettingsPayload } from "@/api/invoice";
import { useCreateInvoiceSettings, useGetInvoiceSettings, useUpdateInvoiceSettings } from "@/hooks/queryHooks/useInvoice";
import { invoiceSettingsSchema } from "@/schema/invoice";
import { getApiErrorReason } from "@/lib/apiError";

const digits = [3, 4, 5, 6, 7, 8, 9];

const RESET_RULES: { value: ResetRule; label: string }[] = [
  { value: "NEVER", label: "Never" },
  { value: "YEARLY", label: "Yearly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "TERMLY", label: "Termly" },
  { value: "SESSION", label: "Session" },
];

type FormValues = {
  schoolLogoUrl: string;
  invoicePrefix: string;
  numberFormat: string;
  startingNumber: number;
  padding: number;
  defaultDueDate: Date | null;
  defaultNote: string;
  resetRule: ResetRule;
  remindBeforeDays: number;
  remindAfterDays: number;
  repeatReminders: boolean;
  repeatEveryDays: number;
};

const emptyValues: FormValues = {
  schoolLogoUrl: "",
  invoicePrefix: "",
  numberFormat: "",
  startingNumber: 1,
  padding: 4,
  defaultDueDate: null,
  defaultNote: "",
  resetRule: "NEVER",
  remindBeforeDays: 0,
  remindAfterDays: 0,
  repeatReminders: false,
  repeatEveryDays: 0,
};

export const InvoiceSetting = () => {
  const { data: rawData, isPending: loadingSettings, isError } = useGetInvoiceSettings();

  const rawList = (rawData as { data?: InvoiceSettingsResponse[] } | undefined)?.data ?? rawData;
  const settings: InvoiceSettingsResponse | undefined = Array.isArray(rawList) ? rawList[0] : rawList;
  const hasSettings = !!settings && !isError;
  const { mutate: createSettings, isPending: creating } = useCreateInvoiceSettings();
  const { mutate: updateSettings, isPending: updating } = useUpdateInvoiceSettings();
  const saving = creating || updating;

  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formik = useFormik<FormValues>({
    initialValues: settings
      ? {
          schoolLogoUrl: settings.schoolLogoUrl ?? "",
          invoicePrefix: settings.invoicePrefix ?? "",
          numberFormat: settings.numberFormat ?? "",
          startingNumber: settings.startingNumber ?? 1,
          padding: settings.padding ?? 4,
          defaultDueDate: settings.defaultDueDate ? new Date(settings.defaultDueDate) : null,
          defaultNote: settings.defaultNote ?? "",
          resetRule: settings.resetRule ?? "NEVER",
          remindBeforeDays: settings.remindBeforeDays ?? 0,
          remindAfterDays: settings.remindAfterDays ?? 0,
          repeatReminders: settings.repeatReminders ?? false,
          repeatEveryDays: settings.repeatEveryDays ?? 0,
        }
      : emptyValues,
    enableReinitialize: true,
    validationSchema: invoiceSettingsSchema,
    onSubmit: values => {
      const onSuccess = () => {
        toast({ title: "Invoice settings saved", type: "success" });
        setIsEditing(false);
      };
      const onError = (error: unknown) => {
        toast({ title: "Failed to save settings", description: getApiErrorReason(error), type: "error" });
      };

      if (hasSettings) {
        const updatePayload: UpdateInvoiceSettingsPayload = {
          schoolLogoUrl: values.schoolLogoUrl || undefined,
          invoicePrefix: values.invoicePrefix || undefined,
          numberFormat: values.numberFormat || undefined,
          startingNumber: values.startingNumber,
          padding: values.padding,
          defaultDueDate: values.defaultDueDate ? values.defaultDueDate.toISOString() : undefined,
          defaultNote: values.defaultNote || undefined,
          resetRule: values.resetRule,
          remindBeforeDays: values.remindBeforeDays,
          remindAfterDays: values.remindAfterDays,
          repeatReminders: values.repeatReminders,
          repeatEveryDays: values.repeatEveryDays,
        };
        updateSettings({ invoiceId: settings!.id!, payload: updatePayload }, { onSuccess, onError });
      } else {
        createSettings(
          {
            image: values.schoolLogoUrl || undefined,
            invoicePrefix: values.invoicePrefix || undefined,
            numberFormat: values.numberFormat || undefined,
            startNumber: values.startingNumber,
            numberPadding: values.padding,
            defaultDueDate: values.defaultDueDate ? values.defaultDueDate.toISOString() : undefined,
            defaultInvoiceNote: values.defaultNote || undefined,
            resetRule: values.resetRule,
            noOfDaysBeforeDueDate: values.remindBeforeDays,
            noOfDaysAfterDueDate: values.remindAfterDays,
            repeatFrequency: values.repeatEveryDays,
          },
          { onSuccess, onError },
        );
      }
    },
  });

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const result = await uploadImage(formData);
      if (result?.url) {
        formik.setFieldValue("schoolLogoUrl", result.url);
      } else {
        toast({ title: "Upload failed", type: "error" });
      }
    } catch {
      toast({ title: "Upload failed", type: "error" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (loadingSettings) {
    return (
      <div className="flex w-full flex-col gap-4">
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const logo = formik.values.schoolLogoUrl;
  const disabled = !isEditing;
  const err = <K extends keyof FormValues>(key: K) => (formik.touched[key] ? (formik.errors[key] as string | undefined) : undefined);
  const SELECT_TRIGGER = "bg-bg-default! border-border-default text-text-default h-11! w-full rounded-xl border px-3 disabled:opacity-100";

  const previewNext =
    settings?.nextInvoiceNumber ||
    `${formik.values.invoicePrefix || ""}${String(formik.values.startingNumber || 1).padStart(formik.values.padding || 4, "0")}`;

  return (
    <div className="flex w-full flex-col gap-4">
      <section className={CARD}>
        <CardHeader
          title="Invoice numbers"
          subtitle="Every invoice gets the next number in order."
          action={
            !isEditing && (
              <PermissionCheck permissionUtility={canManageSettings}>
                <Button onClick={() => setIsEditing(true)} className={OUTLINE_BTN}>
                  <Edit fill="var(--color-icon-default-muted)" /> Edit
                </Button>
              </PermissionCheck>
            )
          }
        />

        <div className="flex flex-col gap-4 rounded-2xl bg-[#EDF2FF] p-4 sm:flex-row sm:items-center sm:justify-between md:p-5 dark:bg-[#1c2740]">
          <div className="flex flex-col">
            <span className="text-sm text-[#3730A3] dark:text-[#b9c4ff]">Next invoice</span>
            <span className="text-2xl font-bold tracking-wide break-all text-[#2A2F8F] md:text-3xl dark:text-[#d6dcff]">{previewNext}</span>
          </div>
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              aria-label="Upload school logo"
              onChange={handleFileChange}
            />
            {logo ? (
              <Image src={logo} alt="School logo" width={40} height={40} className="size-10 rounded-full object-cover" />
            ) : (
              <Avatar className="size-10" />
            )}
            <div className="flex flex-col items-start gap-1">
              <span className="text-text-muted text-xs">Invoice logo · JPG or PNG, 1MB max</span>
              {isEditing && (
                <PermissionCheck permissionUtility={canManageSettings}>
                  <Button onClick={handleUploadClick} disabled={isUploading} className={cn(OUTLINE_BTN, "h-8 px-3 text-xs")}>
                    {isUploading && <Spinner className="mr-1 size-4" />}
                    {isUploading ? "Uploading..." : "Upload logo"}
                  </Button>
                </PermissionCheck>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FieldBlock label="Starts with" hint="Common formats: INV-, FEE-, BILL-" error={err("invoicePrefix")}>
            <Input
              name="invoicePrefix"
              value={formik.values.invoicePrefix}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={disabled}
              className={cn(FIELD, "capitalize!")}
              placeholder="Input Prefix"
            />
          </FieldBlock>

          <FieldBlock label="Number format" hint="Use tokens: YEAR, MONTH, SESSION, SEQ" error={err("numberFormat")}>
            <Input
              name="numberFormat"
              value={formik.values.numberFormat}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={disabled}
              className={FIELD}
              placeholder="Input Format"
            />
          </FieldBlock>

          <FieldBlock label="First number" hint="The first invoice number to use" error={err("startingNumber")}>
            <Input
              name="startingNumber"
              type="number"
              min={1}
              value={formik.values.startingNumber}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={disabled}
              className={FIELD}
              placeholder="Input First Number"
            />
          </FieldBlock>

          <FieldBlock label="Number length" error={err("padding")}>
            <Select value={String(formik.values.padding)} onValueChange={v => formik.setFieldValue("padding", Number(v))} disabled={disabled}>
              <SelectTrigger className={SELECT_TRIGGER}>
                <SelectValue>
                  <span className="text-text-default text-sm">{formik.values.padding} digits</span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-border-default">
                {digits.map(dgt => (
                  <SelectItem key={dgt} value={String(dgt)} className="text-text-default text-sm font-medium">
                    {dgt} digits
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldBlock>

          <FieldBlock label="Start again" hint="When the count goes back to the first number" error={err("resetRule")}>
            <Select value={formik.values.resetRule} onValueChange={v => formik.setFieldValue("resetRule", v)} disabled={disabled}>
              <SelectTrigger className={SELECT_TRIGGER}>
                <SelectValue>
                  <span className="text-text-default text-sm">{RESET_RULES.find(r => r.value === formik.values.resetRule)?.label}</span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-bg-card border-border-default">
                {RESET_RULES.map(rule => (
                  <SelectItem key={rule.value} value={rule.value} className="text-text-default text-sm font-medium">
                    {rule.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldBlock>
        </div>
      </section>

      <section className={CARD}>
        <CardHeader title="Invoice defaults & reminders" subtitle="Used for every new invoice. You can still change them on one invoice." />

        <div className="grid gap-5 md:grid-cols-2">
          <FieldBlock label="Payment due" error={err("defaultDueDate")}>
            <Popover>
              <PopoverTrigger asChild>
                <Button disabled={disabled} className={cn(FIELD, "hover:bg-bg-default! flex items-center justify-between font-normal")}>
                  <span className="text-text-default text-sm font-normal">
                    {formik.values.defaultDueDate ? (
                      formik.values.defaultDueDate.toLocaleDateString()
                    ) : (
                      <span className="text-text-muted">dd / mm / yyyy</span>
                    )}
                  </span>
                  <CalendarIcon className="text-text-muted size-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="bg-bg-card border-border-default w-full border p-0">
                <Calendar
                  mode="single"
                  selected={formik.values.defaultDueDate ?? undefined}
                  onSelect={d => formik.setFieldValue("defaultDueDate", d ?? null)}
                  className="text-text-default text-sm!"
                />
              </PopoverContent>
            </Popover>
          </FieldBlock>

          <FieldBlock label="Note printed on every invoice" hint="You can edit it for individual invoices if needed." error={err("defaultNote")}>
            <Input
              name="defaultNote"
              value={formik.values.defaultNote}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={disabled}
              className={FIELD}
              placeholder="Add a default note"
            />
          </FieldBlock>

          <FieldBlock label="Remind parents before the due date" hint="Days before" error={err("remindBeforeDays")}>
            <Input
              name="remindBeforeDays"
              type="number"
              min={0}
              value={formik.values.remindBeforeDays}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={disabled}
              className={FIELD}
              placeholder="1"
            />
          </FieldBlock>

          <FieldBlock label="Remind parents when it's late" hint="Days after the due date" error={err("remindAfterDays")}>
            <Input
              name="remindAfterDays"
              type="number"
              min={0}
              value={formik.values.remindAfterDays}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={disabled}
              className={FIELD}
              placeholder="2"
            />
          </FieldBlock>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl bg-[#F6F8FC] p-4 dark:bg-white/5">
          <ToggleRow title="Repeat reminders" hint="Send follow-up reminders for unpaid invoices">
            <Toggle
              withBorder={false}
              checked={formik.values.repeatReminders}
              disabled={disabled}
              onChange={e => formik.setFieldValue("repeatReminders", (e.target as HTMLInputElement).checked)}
            />
          </ToggleRow>

          {formik.values.repeatReminders && (
            <FieldBlock label="Repeat every (days)" error={err("repeatEveryDays")}>
              <Input
                name="repeatEveryDays"
                type="number"
                min={0}
                value={formik.values.repeatEveryDays}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                disabled={disabled}
                className={FIELD}
                placeholder="0"
              />
            </FieldBlock>
          )}
        </div>

        {isEditing && (
          <div className="border-border-default flex items-center justify-end gap-2 border-t pt-4">
            <Button
              onClick={() => {
                formik.resetForm();
                setIsEditing(false);
              }}
              disabled={saving}
              className={OUTLINE_BTN}
            >
              Cancel
            </Button>
            <Button type="submit" onClick={() => formik.handleSubmit()} disabled={saving} className={PINK_BTN}>
              {saving && <Spinner className="mr-1 size-4" />}
              Save changes
            </Button>
          </div>
        )}
      </section>
    </div>
  );
};
