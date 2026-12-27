"use client";

import { FormikProps } from "formik";

import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";

import { channelOptions } from "../mockData";
import { htmlToPlainText, plainTextToHtml } from "../messageText";
import { CampaignChannel, CampaignFormValues } from "../types";
import { CampaignScheduleCard } from "./CampaignScheduleCard";
import { MessageEditor } from "./MessageEditor";
import { RecipientsSelect } from "./RecipientsSelect";

type CampaignFormFieldsProps = {
  formik: FormikProps<CampaignFormValues>;
  onEditSchedule: () => void;
  onCancelSchedule: () => void;
};

export const CampaignFormFields = ({ formik, onEditSchedule, onCancelSchedule }: CampaignFormFieldsProps) => {
  const scheduled = Boolean(formik.values.scheduledDate && formik.values.scheduledTime);

  // SMS is plain text, so switching to or from it converts what has been typed so far.
  const handleChannelChange = (value: string) => {
    const channel = value as CampaignChannel;
    const { channel: previous, message } = formik.values;
    const converted =
      channel === "SMS" && previous !== "SMS"
        ? htmlToPlainText(message)
        : channel !== "SMS" && previous === "SMS"
          ? plainTextToHtml(message)
          : message;
    formik.setValues({ ...formik.values, channel, message: converted });
  };

  return (
    <div className="border-border-default bg-bg-default shadow-light flex w-full flex-col gap-5 rounded-2xl border p-4 md:p-6">
      {scheduled && formik.values.scheduledDate && formik.values.scheduledTime && (
        <CampaignScheduleCard
          date={formik.values.scheduledDate}
          time={formik.values.scheduledTime}
          onEdit={onEditSchedule}
          onCancel={onCancelSchedule}
        />
      )}

      <div className="flex flex-col gap-2">
        <Label className="text-text-default text-sm font-medium">Campaign Title</Label>
        <Input
          name="title"
          placeholder="Input Campaign Title"
          value={formik.values.title}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className="bg-bg-input-soft! text-text-default h-10 rounded-xl border-none text-sm"
        />
        {formik.touched.title && formik.errors.title && (
          <p data-field-error role="alert" className="text-text-destructive text-xs">
            {formik.errors.title}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label className="text-text-default text-sm font-medium">Communication Channel</Label>
        <Select value={formik.values.channel} onValueChange={handleChannelChange}>
          <SelectTrigger className="bg-bg-input-soft! text-text-default h-10! w-full rounded-xl border-none px-3 text-sm font-normal!">
            <SelectValue placeholder="Select Channel" />
          </SelectTrigger>
          <SelectContent className="bg-bg-card border-border-default">
            {channelOptions.map(opt => {
              const isComingSoon = opt.value === "WHATSAPP";
              return (
                <SelectItem key={opt.value} value={opt.value} disabled={isComingSoon} className="text-text-default text-sm">
                  <span className="flex items-center gap-2">
                    {opt.label}
                    {isComingSoon && (
                      <span className="bg-bg-badge-orange text-bg-basic-orange-strong rounded px-1.5 py-0.5 text-xs font-medium">Coming soon</span>
                    )}
                  </span>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        {formik.touched.channel && formik.errors.channel && (
          <p data-field-error role="alert" className="text-text-destructive text-xs">
            {formik.errors.channel}
          </p>
        )}
      </div>

      <MessageEditor
        value={formik.values.message}
        onChange={value => formik.setFieldValue("message", value)}
        error={formik.touched.message ? (formik.errors.message as string | undefined) : undefined}
        channel={formik.values.channel}
      />

      <RecipientsSelect
        value={formik.values.recipients}
        onChange={value => formik.setFieldValue("recipients", value)}
        error={formik.touched.recipients ? (formik.errors.recipients as string | undefined) : undefined}
      />
    </div>
  );
};
