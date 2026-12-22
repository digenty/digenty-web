"use client";

import { CheckboxCircleFill, CircleFill, Edit, IdCard, Mail, Phone, Save, Timee, User } from "@digenty/icons";
import { Avatar } from "@/components/Avatar";

import { toast } from "@/components/Toast";
import { PageTrail } from "@/components/PageTrail";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useGetUserProfile, useUpdateUserProfile } from "@/hooks/queryHooks/useProfile";
import { useGetSecuritySettings } from "@/hooks/queryHooks/useSecurity";
import { useSendChangePasswordOtp } from "@/hooks/queryHooks/useAuth";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import React, { useEffect, useRef, useState } from "react";

import { uploadImage } from "@/app/actions/upload-image";
import { SearchableSelect } from "@/components/StudentAndParent/SearchableSelect";
import { Country } from "@/components/StudentAndParent/types";
import { useGetCountries } from "@/hooks/queryHooks/useCountry";
import { ChangePasswordDialog } from "../SecuritySettings/ChangePasswordDialog";
import { SignatureSection } from "./SignatureSection";
import { getApiErrorReason } from "@/lib/apiError";

type Timezone = {
  abbreviation: string;
  gmtOffset: number;
  gmtOffsetName: string;
  tzName: string;
  zoneName: string;
};

type EditProps = "editName" | "editPhoneNum" | "editTimezone" | null;

const PASSWORD_DOTS = 10;

const CARD = "border-border-default bg-bg-default shadow-light flex flex-col gap-5 rounded-2xl border p-4 md:p-6";
const FIELD = "bg-bg-default! border-border-default text-text-default h-11 rounded-xl border text-sm font-normal";
const OUTLINE_BTN =
  "bg-bg-default! border border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 shrink-0 rounded-xl px-4 text-sm font-medium whitespace-nowrap";
const PINK_BTN = "bg-[#FFB8E8]! hover:bg-[#ffa6e2]! text-[#1c1b29]! h-10 shrink-0 rounded-xl px-4 text-sm font-medium whitespace-nowrap";

const DetailRow = ({
  icon,
  label,
  value,
  action,
  children,
  last,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
  last?: boolean;
}) => (
  <div className={cn("flex flex-col gap-4 py-4 first:pt-0", !last && "border-border-default border-b", last && "pb-0")}>
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F4F8] dark:bg-white/10">{icon}</div>
        <div className="flex min-w-0 flex-col">
          <span className="text-text-muted text-sm">{label}</span>
          {value !== undefined && <span className="text-text-default truncate text-sm font-medium md:text-base">{value}</span>}
        </div>
      </div>
      {action}
    </div>
    {children}
  </div>
);

const getStrengthMeta = (strength: string | undefined) => {
  const normalized = (strength ?? "").toLowerCase().trim();
  if (!normalized) return { filled: 0, label: "Unknown", color: "var(--color-icon-default)", textClass: "text-text-muted" };
  if (normalized.includes("very") || normalized.includes("secure"))
    return { filled: 10, label: strength!, color: "var(--color-icon-success)", textClass: "text-text-success" };
  if (normalized.includes("strong")) return { filled: 7, label: strength!, color: "var(--color-icon-success)", textClass: "text-text-success" };
  if (normalized.includes("medium") || normalized.includes("fair") || normalized.includes("good"))
    return { filled: 5, label: strength!, color: "var(--color-icon-warning)", textClass: "text-text-warning" };
  if (normalized.includes("weak")) return { filled: 3, label: strength!, color: "var(--color-icon-destructive)", textClass: "text-text-destructive" };
  return { filled: PASSWORD_DOTS, label: strength!, color: "var(--color-icon-success)", textClass: "text-text-success" };
};

export const UserProfile = () => {
  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Profile", url: "/staff/profile" },
  ]);
  const [timeZone, setTimeZone] = useState("");
  const [edit, setEdit] = useState<EditProps>(null);
  const [image, setImage] = useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const { data } = useGetUserProfile();
  const profileData = data?.data;

  // Only people who sign report cards need a signature: the principal/admin, or a class teacher (assigned arms). Subject-only teachers don't.
  const { isMain, isAdmin, armIds } = useLoggedInUser();
  const canSign = !!isMain || !!isAdmin || (armIds?.length ?? 0) > 0;

  const { mutate, isPending } = useUpdateUserProfile();

  const { data: countries = [] } = useGetCountries();

  const [open, setOpen] = useState(false);
  const { data: securityData, isPending: isLoadingSecurity } = useGetSecuritySettings();
  const { mutate: sendOtp, isPending: isSendingOtp } = useSendChangePasswordOtp();
  const strengthMeta = getStrengthMeta(securityData?.data?.passwordStrength);

  const uniqueTimezones = Array.from(
    new globalThis.Map<string, Timezone>(
      countries
        .flatMap((country: Country) => country.timezones || [])
        .filter(Boolean)
        .map((timezone: Timezone) => [timezone.zoneName, timezone] as [string, Timezone]),
    ).values(),
  )
    .sort((a: Timezone, b: Timezone) => a.zoneName.localeCompare(b.zoneName))
    .map((timezone: Timezone) => ({
      label: timezone.zoneName,
      value: `${timezone.zoneName} ${timezone.gmtOffsetName}`,
    }));

  useEffect(() => {
    if (profileData) {
      setFirstName(profileData.firstName || "");
      setMiddleName(profileData.middleName || "");
      setLastName(profileData.lastName || "");
      setPhoneNumber(profileData.phoneNumber || "");
      setEmail(profileData.email || "");
      setRole(profileData.roles || "");
      setImage(profileData.image || undefined);
      setTimeZone(profileData.timezone || "");
    }
  }, [profileData]);

  const handleUploadClick = () => inputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png"];
    const maxSize = 1024 * 1024;

    if (!validTypes.includes(file.type)) {
      toast({ title: "Invalid file type", description: "Please upload JPG or PNG images only.", type: "error" });
      e.currentTarget.value = "";
      return;
    }

    if (file.size > maxSize) {
      toast({ title: "File too large", description: "Max file size is 1MB.", type: "error" });
      e.currentTarget.value = "";
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const data = await uploadImage(formData);
      if (data?.url) {
        setImage(data.url);
        mutate(
          { image: data.url, firstName, middleName, lastName, phoneNumber, timezone: timeZone, signature: profileData?.signature || undefined },
          {
            onSuccess: () => toast({ title: "Avatar updated", description: "Your profile picture has been updated.", type: "success" }),
            onError: error => toast({ title: "Could not update profile picture", description: getApiErrorReason(error), type: "error" }),
          },
        );
      }
    } catch (error) {
      console.error("Failed to upload image:", error);
    } finally {
      setIsUploading(false);
      // e.currentTarget.value = "";
    }
  };

  const handleChangePassword = () => {
    sendOtp(undefined, {
      onSuccess: response => {
        toast({ title: "OTP sent", description: response?.message ?? "A code has been sent to your email", type: "success" });
        setOpen(true);
      },
      onError: error => {
        toast({
          title: "Could not send OTP",
          description: getApiErrorReason(error),
          type: "error",
        });
      },
    });
  };

  const handleSaveSignature = (url: string) => {
    mutate(
      { image, firstName, middleName, lastName, phoneNumber, timezone: timeZone, signature: url },
      {
        onSuccess: () => toast({ title: "Signature saved", description: "Your signature will appear on your report cards.", type: "success" }),
        onError: error => toast({ title: "Could not save your signature", description: getApiErrorReason(error), type: "error" }),
      },
    );
  };

  const handleSaveProfile = (overrides: { firstName?: string; lastName?: string; middleName?: string; phoneNumber?: string; timezone?: string }) => {
    mutate(
      { image, firstName, middleName, lastName, phoneNumber, timezone: timeZone, signature: profileData?.signature || undefined, ...overrides },
      {
        onSuccess: () => {
          toast({ title: "Saved", description: "Profile updated successfully.", type: "success" });
          setEdit(null);
        },
        onError: error => toast({ title: "Could not update your profile", description: getApiErrorReason(error), type: "error" }),
      },
    );
  };

  const fullName = `${firstName} ${lastName}`.trim();
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  const cancelName = () => {
    setFirstName(profileData?.firstName || "");
    setMiddleName(profileData?.middleName || "");
    setLastName(profileData?.lastName || "");
    setEdit(null);
  };

  return (
    <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
      <div className="flex flex-col gap-1">
        <PageTrail items={[{ label: "Settings", href: "/staff/settings" }, { label: "Profile" }]} />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Profile</h1>
        <p className="text-text-muted max-w-xl text-sm">Your own details, signature and password.</p>
      </div>

      <div className="flex w-full max-w-3xl flex-col gap-4">
        <section className={CARD}>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={handleFileChange}
            aria-label="Upload profile picture"
          />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative shrink-0">
              <Avatar className="size-20" url={image} />
              {!image && initials && <span className="sr-only">{initials}</span>}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="truncate text-xl font-semibold md:text-2xl">{fullName || "—"}</div>
              <div className="text-text-muted truncate text-sm">{email || "—"}</div>
              {role.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-2">
                  {role.map(r => (
                    <span key={r} className="rounded-full bg-[#EDE4FF] px-2.5 py-0.5 text-xs font-medium text-[#4A2FA0]">
                      {r}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <Button onClick={handleUploadClick} disabled={isUploading || isPending} className={OUTLINE_BTN}>
                {isUploading || isPending ? <Spinner className="size-4" /> : "Change photo"}
              </Button>
              <span className="text-text-muted text-xs">JPG or PNG, 1MB max</span>
            </div>
          </div>
        </section>

        <section className={CARD}>
          <div>
            <h2 className="text-lg font-semibold md:text-xl">Your details</h2>
            <p className="text-text-muted text-sm">What the school sees about you.</p>
          </div>

          <div className="flex flex-col">
            <DetailRow
              icon={<User fill="var(--color-icon-default-muted)" />}
              label="Name"
              value={fullName || "—"}
              action={
                edit !== "editName" && (
                  <Button onClick={() => setEdit("editName")} className={OUTLINE_BTN}>
                    <Edit fill="var(--color-icon-default-muted)" /> Edit
                  </Button>
                )
              }
            >
              {edit === "editName" && (
                <div className="flex flex-col gap-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-text-default text-sm font-medium">First name</Label>
                      <Input className={FIELD} value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="First name" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-text-default text-sm font-medium">Middle name</Label>
                      <Input className={FIELD} value={middleName} onChange={e => setMiddleName(e.target.value)} placeholder="Middle name" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-text-default text-sm font-medium">Last name</Label>
                      <Input className={FIELD} value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Last name" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button className={OUTLINE_BTN} onClick={cancelName}>
                      Cancel
                    </Button>
                    <Button className={PINK_BTN} onClick={() => handleSaveProfile({ firstName, middleName, lastName })} disabled={isPending}>
                      {isPending ? <Spinner className="size-4" /> : <Save fill="#1c1b29" />}
                      Save
                    </Button>
                  </div>
                </div>
              )}
            </DetailRow>

            <DetailRow
              icon={<Phone fill="var(--color-icon-default-muted)" />}
              label="Phone number"
              value={phoneNumber || "—"}
              action={
                edit !== "editPhoneNum" && (
                  <Button onClick={() => setEdit("editPhoneNum")} className={OUTLINE_BTN}>
                    <Edit fill="var(--color-icon-default-muted)" /> Edit
                  </Button>
                )
              }
            >
              {edit === "editPhoneNum" && (
                <div className="flex flex-col gap-4">
                  <div className="flex max-w-sm flex-col gap-1.5">
                    <Label className="text-text-default text-sm font-medium">Phone number</Label>
                    <Input className={FIELD} value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} placeholder="e.g. 09040000000" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      className={OUTLINE_BTN}
                      onClick={() => {
                        setPhoneNumber(profileData?.phoneNumber || "");
                        setEdit(null);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button className={PINK_BTN} onClick={() => handleSaveProfile({ phoneNumber })} disabled={isPending}>
                      {isPending ? <Spinner className="size-4" /> : <Save fill="#1c1b29" />}
                      Save
                    </Button>
                  </div>
                </div>
              )}
            </DetailRow>

            <DetailRow icon={<Mail fill="var(--color-icon-default-muted)" />} label="Email address" value={email || "—"} />
            <DetailRow icon={<IdCard fill="var(--color-icon-default-muted)" />} label="Role" value={role.length > 0 ? role.join(", ") : "—"} />

            <DetailRow
              icon={<Timee fill="var(--color-icon-default-muted)" />}
              label="Time zone"
              action={
                <SearchableSelect
                  options={uniqueTimezones}
                  value={timeZone}
                  onValueChange={val => {
                    setTimeZone(val);
                    handleSaveProfile({ timezone: val });
                  }}
                  placeholder="Select Time Zone"
                  searchPlaceholder="Search time zone..."
                  className="border-border-default h-10! w-full rounded-xl border md:w-72"
                />
              }
              last
            />
          </div>
        </section>

        {canSign && <SignatureSection signature={profileData?.signature} isSaving={isPending} onSave={handleSaveSignature} />}

        <section className={CARD}>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold md:text-xl">Password</h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {isLoadingSecurity ? (
                  <Skeleton className="h-4 w-32" />
                ) : (
                  <>
                    <div className="flex flex-wrap gap-1">
                      {Array.from({ length: PASSWORD_DOTS }).map((_, i) => (
                        <CircleFill key={i} fill={i < strengthMeta.filled ? strengthMeta.color : "var(--color-icon-default)"} />
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      <CheckboxCircleFill fill={strengthMeta.color} className="size-3" />
                      <div className={`text-sm font-medium ${strengthMeta.textClass}`}>{strengthMeta.label}</div>
                    </div>
                  </>
                )}
              </div>
            </div>
            <Button
              disabled={isSendingOtp}
              onClick={handleChangePassword}
              className={cn(OUTLINE_BTN, "w-fit disabled:cursor-not-allowed disabled:opacity-60")}
            >
              {isSendingOtp && <Spinner className="size-4" />} Change password
            </Button>
          </div>
        </section>
      </div>

      <ChangePasswordDialog open={open} setOpen={setOpen} />
    </div>
  );
};
