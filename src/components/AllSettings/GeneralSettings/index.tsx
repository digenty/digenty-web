"use client";

import { DeleteBin, School } from "@digenty/icons";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageSettings } from "@/lib/permissions/settings";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useAddBranch, useGetBranches, useUpdateBranch } from "@/hooks/queryHooks/useBranch";
import { useGetSchoolDetails, usePutSchool } from "@/hooks/queryHooks/useSchool";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { PlusIcon } from "lucide-react";
import React, { useEffect, useState, useRef } from "react";

import { DeleteBranchModal } from "./DeleteBranchModal";
import { uploadImage } from "@/app/actions/upload-image";
import { useGetCountries } from "@/hooks/queryHooks/useCountry";
import { currencies } from "@/store/currenciesCode";
import { Spinner } from "@/components/ui/spinner";
// import { Timezones } from "@/store/timeZone";
import { Skeleton } from "@/components/ui/skeleton";
import { Country } from "@/components/StudentAndParent/types";
import { Branch, BranchWithClassLevels } from "@/api/types";
import { Avatar } from "@/components/Avatar";
import { PageTrail } from "@/components/PageTrail";
import { SettingsSideNav } from "../SettingsSideNav";
import { SearchableSelect } from "@/components/StudentAndParent/SearchableSelect";
import { getApiErrorReason } from "@/lib/apiError";

// An empty phone field must be omitted; Number("") would send 0 and the backend rejects it.
const toPhonePayload = (value: string | number) => {
  const trimmed = String(value ?? "").trim();
  return trimmed ? Number(trimmed) : undefined;
};

type EditProps = "editName" | "editSchoolName" | "motto" | "editPhoneNum" | "editBranch" | "newBranch" | null;

type Timezone = {
  abbreviation: string;
  gmtOffset: number;
  gmtOffsetName: string;
  tzName: string;
  zoneName: string;
};

const OUTLINE_BTN =
  "bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-9 rounded-xl border px-3 text-sm font-medium";
const PINK_BTN = "bg-[#FFB8E8]! text-[#1c1b29]! hover:bg-[#ffa6e2]! h-9 rounded-xl px-4 text-sm font-medium";
const FIELD = "bg-bg-default! border-border-default text-text-default h-10 rounded-xl border text-sm";
const CARD = "border-border-default bg-bg-default shadow-light rounded-2xl border p-4 md:p-6";

const SaveCancel = ({ onSave, onCancel, saving }: { onSave: () => void; onCancel: () => void; saving?: boolean }) => (
  <div className="flex items-center gap-2">
    <Button className={OUTLINE_BTN} onClick={onCancel}>
      Cancel
    </Button>
    <Button className={PINK_BTN} onClick={onSave} disabled={saving}>
      {saving && <Spinner className="size-3" />} Save
    </Button>
  </div>
);

// One label/value line with an Edit (or pink Add when empty) button. `form` is the inline editor shown below while editing.
const Row = ({
  label,
  value,
  onEdit,
  editing,
  form,
  last,
  empty,
}: {
  label: string;
  value?: string | null;
  onEdit?: () => void;
  editing?: boolean;
  form?: React.ReactNode;
  last?: boolean;
  empty?: string;
}) => (
  <div className={`flex flex-col gap-3 py-4 ${last ? "" : "border-border-default border-b"}`}>
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-text-muted text-xs">{label}</div>
        <div className={`truncate text-base ${value ? "text-text-default font-medium" : "text-text-muted"}`}>{value || empty || "Not added yet"}</div>
      </div>
      {onEdit && (
        <PermissionCheck permissionUtility={canManageSettings}>
          <Button
            onClick={onEdit}
            className={
              value ? OUTLINE_BTN : "h-9 rounded-xl border border-[#F3B9E3] bg-[#FFF0FB]! px-3 text-sm font-medium text-[#1c1b29] hover:bg-[#FFE3F7]!"
            }
          >
            {value ? "Edit" : "Add"}
          </Button>
        </PermissionCheck>
      )}
    </div>
    {editing && form}
  </div>
);

export const General = () => {
  const user = useLoggedInUser();
  const schoolId = user?.schoolId as number;
  const adminId = user?.id;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [currency, setCurrency] = useState(currencies[0]);
  const [edit, setEdit] = useState<EditProps>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [motto, setMotto] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [countryName, setCountryName] = useState("");
  const [timezone, setTimezone] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [branchName, setBranchName] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [activeBranchId, setActiveBranchId] = useState<number | null>(null);
  const [branchList, setBranchList] = useState<Branch[]>([]);
  const [deleteBranchOpen, setDeleteBranchOpen] = useState(false);

  const { data: schoolResponse } = useGetSchoolDetails();
  const { data: branchesResponse, isFetching: isLoadingBranch } = useGetBranches();
  const { data: countries = [] } = useGetCountries();

  const school = schoolResponse?.data;
  const branches = branchesResponse?.data ?? [];
  const { mutate, isPending: isSavingSchool } = usePutSchool();
  const addBranch = useAddBranch();
  const updateBranch = useUpdateBranch();

  useEffect(() => {
    if (!school) return;
    setSchoolName(school.schoolName ?? "");
    setFirstName(school.firstName ?? "");
    setLastName(school.lastName ?? "");
    setMotto(school.motto ?? "");
    setPhoneNumber(school.phoneNumber ?? "");
    setCountryName(school.country ?? "");
    setCurrency(school.currency ?? "");
    setTimezone(school.timezone ?? "Select");
    setLogoUrl(school.logo ?? "");
    setBranchList(branches.map((branch: BranchWithClassLevels) => ({ ...branch.branch })) ?? []);
  }, [school, branchesResponse]);

  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "General Settings", url: "/staff/settings/general" },
  ]);

  const buildSchoolPayload = (overrides: Partial<Parameters<typeof mutate>[0]> = {}) => ({
    schoolId,
    adminId: Number(adminId),
    logo: logoUrl,
    schoolName,
    firstName,
    lastName,
    motto,
    phoneNumber: toPhonePayload(phoneNumber),
    country: countryName,
    currency,
    timezone,
    ...overrides,
  });

  const resetBranchForm = () => {
    setEdit(null);
    setBranchName("");
    setBranchAddress("");
    setActiveBranchId(null);
  };

  const handleSaveSchool = (overrides?: Partial<Parameters<typeof mutate>[0]>) => {
    mutate(buildSchoolPayload(overrides), {
      onSuccess: () => {
        toast({ title: "Saved", description: "Settings updated.", type: "success" });
        setEdit(null);
      },
      onError: error => {
        toast({ title: "Could not save changes", description: getApiErrorReason(error), type: "error" });
      },
    });
  };

  const handleSaveBranch = () => {
    if (activeBranchId) {
      updateBranch.mutate(
        { branchId: activeBranchId, name: branchName, address: branchAddress },
        {
          onSuccess: () => {
            toast({ title: "Saved", description: "Branch updated.", type: "success" });
            resetBranchForm();
          },
          onError: error => {
            toast({ title: "Could not update branch", description: getApiErrorReason(error), type: "error" });
          },
        },
      );
    } else {
      addBranch.mutate(
        {
          branchDtos: [{ branchName: branchName, address: branchAddress }],
        },
        {
          onSuccess: data => {
            toast({ title: "Saved", description: "Branch added", type: "success" });
            setBranchList([...branchList, data.data[0].branch]);
            resetBranchForm();
          },
          onError: error => {
            toast({ title: "Could not add branch", description: getApiErrorReason(error), type: "error" });
          },
        },
      );
    }
  };

  const selectedCountry = countries.find((country: Country) => country.name === countryName);
  const isSavingBranch = addBranch.isPending || updateBranch.isPending;

  const uniqueCurrencies = (
    Object.values(
      countries.reduce((acc: Record<string, Country>, c: Country) => {
        if (c.currencyCode && !acc[c.currencyCode]) {
          acc[c.currencyCode] = c;
        }
        return acc;
      }, {}),
    ) as Country[]
  ).map((c: Country) => ({
    label: `${c.currencyCode} (${c.currency})`,
    value: c.currencyCode,
  }));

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

  const handleUploadClick = () => inputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const result = await uploadImage(formData);
      if (result?.url) {
        setLogoUrl(result.url);
        handleSaveSchool({ logo: result.url });
      }
    } catch (error) {
      console.error("Failed to upload image:", error);
      toast({ title: "Upload failed", description: "Could not upload logo.", type: "error" });
    } finally {
      setIsUploading(false);
    }
  };

  const initials = (schoolName || "S")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase())
    .join("");

  const levelsByBranch = new globalThis.Map<number, string[]>(
    branches.map((b: BranchWithClassLevels) => [b.branch.id, (b.classLevels ?? []).map(l => l.levelName)] as [number, string[]]),
  );

  const BranchForm = (
    <div className="border-border-default flex flex-col gap-4 rounded-xl border p-4">
      <div className="flex flex-col gap-2">
        <Label className="text-text-default text-sm font-medium">Branch name</Label>
        <Input className={FIELD} value={branchName} onChange={e => setBranchName(e.target.value)} placeholder="Branch name" />
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-text-default text-sm font-medium">Branch address</Label>
        <Input className={FIELD} value={branchAddress} onChange={e => setBranchAddress(e.target.value)} placeholder="Branch address" />
      </div>
      <SaveCancel onSave={handleSaveBranch} onCancel={resetBranchForm} saving={isSavingBranch} />
    </div>
  );

  const motto_ = motto.trim();
  const missingContact = !motto_ || !phoneNumber.trim();

  return (
    <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
      <div className="flex flex-col gap-1">
        <PageTrail items={[{ label: "Settings", href: "/staff/settings" }, { label: "School profile" }]} />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">School profile</h1>
        <p className="text-text-muted text-sm">The basics parents see on report cards and invoices.</p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)] xl:grid-cols-[256px_minmax(0,1fr)_340px]">
        <SettingsSideNav />

        <div className="flex min-w-0 flex-col gap-4">
          <section className={CARD}>
            <h2 className="mb-4 text-lg font-semibold">School details</h2>

            <div className="flex items-center gap-4 pb-2">
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={handleFileChange}
                aria-label="Upload school logo"
              />
              {logoUrl ? (
                <Avatar className="border-border-default size-16 shrink-0 rounded-2xl border" url={logoUrl} />
              ) : (
                <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#C7DCFF] text-xl font-bold text-[#1c1b29]">
                  {initials}
                </span>
              )}
              <div className="flex min-w-0 flex-col items-start gap-1.5">
                <PermissionCheck permissionUtility={canManageSettings}>
                  <Button onClick={handleUploadClick} disabled={isUploading} className={OUTLINE_BTN}>
                    {isUploading && <Spinner className="size-3" />}
                    Upload logo
                  </Button>
                </PermissionCheck>
                <p className="text-text-muted text-xs">JPG or PNG, up to 1 MB. Shows on report cards and invoices.</p>
              </div>
            </div>

            <Row
              label="School name"
              value={schoolName}
              onEdit={() => setEdit("editSchoolName")}
              editing={edit === "editSchoolName"}
              form={
                <div className="flex flex-col gap-3">
                  <Input className={FIELD} value={schoolName} onChange={e => setSchoolName(e.target.value)} placeholder="School name" />
                  <SaveCancel onSave={() => handleSaveSchool({ schoolName })} onCancel={() => setEdit(null)} saving={isSavingSchool} />
                </div>
              }
            />
            <Row
              label="Motto"
              value={motto_}
              onEdit={() => setEdit("motto")}
              editing={edit === "motto"}
              form={
                <div className="flex flex-col gap-3">
                  <Input className={FIELD} value={motto} onChange={e => setMotto(e.target.value)} placeholder="Your school motto" />
                  <SaveCancel onSave={() => handleSaveSchool({ motto })} onCancel={() => setEdit(null)} saving={isSavingSchool} />
                </div>
              }
            />
            <Row
              label="Phone number"
              value={phoneNumber.trim()}
              onEdit={() => setEdit("editPhoneNum")}
              editing={edit === "editPhoneNum"}
              form={
                <div className="flex flex-col gap-3">
                  <Input className={FIELD} value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} placeholder="e.g. 09040000000" />
                  <SaveCancel
                    onSave={() => handleSaveSchool({ phoneNumber: toPhonePayload(phoneNumber) })}
                    onCancel={() => setEdit(null)}
                    saving={isSavingSchool}
                  />
                </div>
              }
            />
            <Row label="Email address" value={school?.email} empty="—" />
            <Row
              label="School owner / admin"
              value={`${firstName} ${lastName}`.trim()}
              onEdit={() => setEdit("editName")}
              editing={edit === "editName"}
              last
              form={
                <div className="flex flex-col gap-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input className={FIELD} value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="First name" />
                    <Input className={FIELD} value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Last name" />
                  </div>
                  <SaveCancel onSave={() => handleSaveSchool({ firstName, lastName })} onCancel={() => setEdit(null)} saving={isSavingSchool} />
                </div>
              }
            />
          </section>

          <section className={CARD}>
            <h2 className="text-lg font-semibold">Location &amp; money</h2>
            <p className="text-text-muted mb-4 text-sm">Used for currency on fees and the time reminders are sent.</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-2">
                <Label className="text-text-default text-sm font-medium">Country</Label>
                <SearchableSelect
                  options={countries.map((country: Country) => ({
                    label: country.name,
                    value: country.name,
                    flag: country.flag,
                  }))}
                  value={countryName}
                  onValueChange={val => {
                    setCountryName(val);
                    handleSaveSchool({ country: val });
                  }}
                  placeholder="Select country"
                  searchPlaceholder="Search country..."
                  className="h-10 w-full rounded-xl"
                />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label className="text-text-default text-sm font-medium">Currency</Label>
                <SearchableSelect
                  options={uniqueCurrencies}
                  value={currency}
                  onValueChange={val => {
                    setCurrency(val);
                    handleSaveSchool({ currency: val });
                  }}
                  placeholder="Select currency"
                  searchPlaceholder="Search currency..."
                  className="h-10 w-full rounded-xl"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Label className="text-text-default text-sm font-medium">Time zone</Label>
                {(!school?.timezone || timezone === "Select") && (
                  <span className="rounded-full bg-[#FFF1D6] px-2 py-0.5 text-xs font-medium text-[#B4500A]">Not set</span>
                )}
              </div>
              <SearchableSelect
                options={uniqueTimezones}
                value={timezone}
                onValueChange={val => {
                  setTimezone(val);
                  handleSaveSchool({ timezone: val });
                }}
                placeholder="Choose… (we suggest Lagos, WAT)"
                searchPlaceholder="Search time zone..."
                className="h-10 w-full rounded-xl"
              />
            </div>
          </section>

          <section className={CARD}>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Branches</h2>
                <p className="text-text-muted text-sm">Each campus or site of your school.</p>
              </div>
              <PermissionCheck permissionUtility={canManageSettings}>
                <Button
                  className={`${PINK_BTN} shrink-0`}
                  onClick={() => {
                    setActiveBranchId(null);
                    setBranchName("");
                    setBranchAddress("");
                    setEdit("newBranch");
                  }}
                >
                  <PlusIcon className="size-4" /> Add branch
                </Button>
              </PermissionCheck>
            </div>

            <div className="flex flex-col gap-3">
              {isLoadingBranch ? (
                <Skeleton className="bg-bg-input-soft h-24 w-full rounded-xl" />
              ) : (
                branchList.map((branch: Branch, index: number) => (
                  <div key={branch.id} className="border-border-default flex flex-col gap-4 rounded-xl border p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF1F8] [&_svg]:size-5">
                        <School fill="#1c1b29" />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="font-semibold">{branch.name || `Branch ${index + 1}`}</div>
                        <div className="text-text-muted truncate text-sm">{branch.address || "No address yet — add one"}</div>
                        {(levelsByBranch.get(branch.id) ?? []).length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {(levelsByBranch.get(branch.id) ?? []).map(level => (
                              <span key={level} className="rounded-full bg-[#E8EEFF] px-2.5 py-0.5 text-xs font-medium text-[#3730A3] capitalize">
                                {level.toLowerCase().replace(/_/g, " ")}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <PermissionCheck permissionUtility={canManageSettings}>
                        <Button
                          onClick={() => {
                            setActiveBranchId(branch.id);
                            setBranchName(branch.name || "");
                            setBranchAddress(branch.address ?? "");
                            setEdit("editBranch");
                          }}
                          className={OUTLINE_BTN}
                        >
                          Edit
                        </Button>
                      </PermissionCheck>
                    </div>

                    {edit === "editBranch" && activeBranchId === branch.id && (
                      <div className="flex flex-col gap-3">
                        <div className="flex justify-end">
                          <PermissionCheck permissionUtility={canManageSettings}>
                            <Button
                              onClick={() => setDeleteBranchOpen(true)}
                              className="bg-bg-default! hover:bg-bg-state-ghost-hover! text-text-destructive flex h-9 items-center gap-1 rounded-xl border-none text-sm font-medium"
                            >
                              <DeleteBin fill="var(--color-icon-destructive)" /> Delete branch
                            </Button>
                          </PermissionCheck>
                        </div>
                        {BranchForm}
                      </div>
                    )}
                  </div>
                ))
              )}

              {edit === "newBranch" && BranchForm}
            </div>
          </section>
        </div>

        <aside className="xl:sticky xl:top-4">
          <section className={CARD}>
            <h2 className="text-lg font-semibold">How parents see it</h2>
            <p className="text-text-muted mb-4 text-sm">The top of every report card and invoice.</p>

            <div className="border-border-default bg-bg-state-soft/40 flex flex-col gap-4 rounded-2xl border p-4">
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  <Avatar className="border-border-default size-12 shrink-0 rounded-xl border" url={logoUrl} />
                ) : (
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#C7DCFF] text-base font-bold text-[#1c1b29]">
                    {initials}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-bold tracking-wide uppercase">{schoolName || "Your school"}</p>
                  <p className={`truncate text-xs italic ${motto_ ? "text-text-default" : "text-text-muted"}`}>
                    {motto_ || "Your motto will appear here"}
                  </p>
                </div>
              </div>
              <p className="text-text-muted truncate text-xs">
                {school?.email || "email"} · {phoneNumber.trim() || "phone number"}
              </p>
            </div>

            {missingContact && (
              <p className="mt-4 rounded-xl bg-[#FFF8E6] p-3 text-sm text-[#9A4A0A]">
                Add {[!motto_ && "a motto", !phoneNumber.trim() && "a phone number"].filter(Boolean).join(" and ")} so parents can reach you from an
                invoice.
              </p>
            )}
          </section>
        </aside>
      </div>

      <DeleteBranchModal
        open={deleteBranchOpen}
        setOpen={setDeleteBranchOpen}
        branchId={activeBranchId}
        branchName={branchList.find(branch => branch.id === activeBranchId)?.name ?? undefined}
        onDeleted={() => {
          setBranchList(list => list.filter(branch => branch.id !== activeBranchId));
          resetBranchForm();
        }}
      />
    </div>
  );
};
