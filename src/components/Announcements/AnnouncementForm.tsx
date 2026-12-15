"use client";
import { AnnouncementAudience, AnnouncementRequest, AudiencePreview } from "@/api/announcement";
import { BranchWithClassLevels, ClassType } from "@/api/types";
import { BackLink } from "@/components/BackLink";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateAnnouncement,
  useGetAnnouncement,
  usePreviewAnnouncementAudience,
  usePublishAnnouncement,
  useScheduleAnnouncement,
  useUpdateAnnouncement,
} from "@/hooks/queryHooks/useAnnouncement";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetClasses } from "@/hooks/queryHooks/useClass";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { getApiErrorReason } from "@/lib/apiError";
import { canSendAnnouncement } from "@/lib/permissions/announcement";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormikErrors, useFormik } from "formik";
import { ANNOUNCEMENT_BODY_MAX, announcementSchema } from "@/schema/announcement";
import { ClassPicker } from "./ClassPicker";
import { RecipientOption, RecipientPicker } from "./RecipientPicker";
import { useGetParents } from "@/hooks/queryHooks/useParent";
import { useGetStaffs } from "@/hooks/queryHooks/useStaff";
import useDebounce from "@/hooks/useDebounce";
import { AUDIENCE_HINT, AUDIENCE_LABEL, toApiLocalDateTime, toInputLocalDateTime } from "./utils";

const ALL_BRANCHES = "all";

interface AnnouncementFormValues {
  title: string;
  body: string;
  audience: AnnouncementAudience;
  branchId: number | null;
  classIds: number[];
  armIds: number[];
  parentUserIds: number[];
  staffUserIds: number[];
  scheduledAt: string;
}

export const AnnouncementForm = ({ announcementId }: { announcementId?: number }) => {
  const router = useRouter();
  const editing = !!announcementId;
  useBreadcrumb([
    { label: "Announcements", url: "/staff/announcements" },
    { label: editing ? "Edit announcement" : "New announcement", url: "" },
  ]);

  const { permissions, branchIds, isMain, isAdmin, adminBranchIds } = useLoggedInUser();
  const canSend = canSendAnnouncement(permissions);
  const isBranchLimited = !(isMain || isAdmin || (adminBranchIds?.length ?? 0) > 0) && (branchIds?.length ?? 0) > 0;

  const { data: existing, isPending: loadingExisting } = useGetAnnouncement(announcementId);
  const { data: branches } = useGetBranches();

  const [preview, setPreview] = useState<AudiencePreview | null>(null);

  const formik = useFormik<AnnouncementFormValues>({
    initialValues: {
      title: "",
      body: "",
      audience: "ALL_PARENTS",
      branchId: null,
      classIds: [],
      armIds: [],
      parentUserIds: [],
      staffUserIds: [],
      scheduledAt: "",
    },
    validationSchema: announcementSchema,
    validate: values => {
      const errors: FormikErrors<AnnouncementFormValues> = {};
      if (values.audience === "CLASS_PARENTS" && values.classIds.length === 0 && values.armIds.length === 0) {
        errors.classIds = "Pick at least one class or arm";
      }
      if (values.audience === "SELECTED_USERS" && values.parentUserIds.length + values.staffUserIds.length === 0) {
        errors.parentUserIds = "Pick at least one parent or staff member";
      }
      if (isBranchLimited && values.branchId === null) errors.branchId = "Branch is required!";
      return errors;
    },
    // Submit is the primary action: Send now when allowed, otherwise save as a draft.
    onSubmit: () => (canSend ? handleSend() : handleSave()),
  });
  const { values, errors, touched, handleChange, handleBlur, setFieldValue } = formik;
  const { title, body, audience, branchId, classIds, armIds, parentUserIds, staffUserIds, scheduledAt } = values;

  const { data: classes } = useGetClasses(branchId ?? undefined);
  const classList: ClassType[] = classes?.data?.content ?? [];

  const create = useCreateAnnouncement();
  const update = useUpdateAnnouncement();
  const publish = usePublishAnnouncement();
  const schedule = useScheduleAnnouncement();
  const previewMutation = usePreviewAnnouncementAudience();
  // Which button was pressed, so only that one shows a spinner (all of them are disabled while any is running).
  const [action, setAction] = useState<"save" | "send" | "schedule" | null>(null);
  const saving = create.isPending || update.isPending || publish.isPending || schedule.isPending;

  useEffect(() => {
    if (!existing) return;
    formik.setValues({
      title: existing.title,
      body: existing.body,
      audience: existing.audience,
      branchId: existing.branchId,
      classIds: existing.classIds ?? [],
      armIds: existing.armIds ?? [],
      parentUserIds: existing.parentUserIds ?? [],
      staffUserIds: existing.staffUserIds ?? [],
      scheduledAt: toInputLocalDateTime(existing.scheduledAt),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existing]);

  // A branch-limited sender must pick one of their branches: a school-wide send is a 403.
  useEffect(() => {
    if (isBranchLimited && branchId === null && !editing && branches?.data) {
      const first = branches.data.find((b: BranchWithClassLevels) => branchIds?.includes(b.branch.id));
      if (first) setFieldValue("branchId", first.branch.id);
    }
  }, [isBranchLimited, branchId, editing, branches, branchIds]);

  const visibleBranches: BranchWithClassLevels[] = (branches?.data ?? []).filter(
    (b: BranchWithClassLevels) => !isBranchLimited || branchIds?.includes(b.branch.id),
  );

  const usesClasses = audience === "CLASS_PARENTS";
  const usesSelected = audience === "SELECTED_USERS";

  // People pickers. Names of ticked people are remembered here so their chips stay when a new search replaces the list.
  const [parentSearch, setParentSearch] = useState("");
  const [staffSearch, setStaffSearch] = useState("");
  const debouncedParentSearch = useDebounce(parentSearch, 400);
  const debouncedStaffSearch = useDebounce(staffSearch, 400);
  const [names, setNames] = useState<Record<string, string>>({});

  const { data: parentsData, isPending: loadingParents } = useGetParents({
    limit: 50,
    branchId: branchId ?? undefined,
    search: debouncedParentSearch,
    enabled: usesSelected,
  });
  const { data: staffData, isPending: loadingStaff } = useGetStaffs({ limit: 50, branchId: branchId ?? undefined, search: debouncedStaffSearch });
  // parentUserIds / staffUserIds must be USER ids. GET /parents and GET /staffs do not return one yet (backend to add `userId`),
  // so until they do this falls back to the record id, which is only right where the two happen to match.
  const parentOptions: RecipientOption[] = (
    (parentsData?.pages[0]?.content ?? []) as { id: number; userId?: number; firstName: string; lastName: string; email?: string }[]
  ).map(p => ({ id: p.userId ?? p.id, name: [p.firstName, p.lastName].filter(Boolean).join(" "), detail: p.email }));
  const staffOptions: RecipientOption[] = (
    (staffData?.pages[0]?.content ?? []) as { staffId: number; userId?: number; fullName: string; roleName?: string }[]
  ).map(s => ({ id: s.userId ?? s.staffId, name: s.fullName, detail: s.roleName }));

  const toggleRecipient = (kind: "parent" | "staff", option: RecipientOption, checked: boolean) => {
    const field = kind === "parent" ? "parentUserIds" : "staffUserIds";
    setNames(prev => ({ ...prev, [`${kind}-${option.id}`]: option.name }));
    setFieldValue(field, checked ? [...new Set([...values[field], option.id])] : values[field].filter(x => x !== option.id));
  };
  const selectedOf = (kind: "parent" | "staff", ids: number[]): RecipientOption[] =>
    ids.map(id => ({ id, name: names[`${kind}-${id}`] ?? `${kind === "parent" ? "Parent" : "Staff"} #${id}` }));
  const request = (extra: Partial<AnnouncementRequest> = {}): AnnouncementRequest => ({
    title: title.trim(),
    body,
    audience,
    branchId,
    // Class and arm ids only apply to CLASS_PARENTS; the server ignores them otherwise.
    ...(usesClasses && { classIds, armIds }),
    ...(usesSelected && { parentUserIds, staffUserIds }),
    ...extra,
  });

  const problem = Object.keys(formik.errors).length > 0 || !title.trim() || !body.trim();

  // Any change to who it goes to makes the earlier count stale.
  useEffect(() => setPreview(null), [audience, branchId, classIds, armIds, parentUserIds, staffUserIds]);

  const fail = (err: unknown, titleText: string) => toast({ title: titleText, description: getApiErrorReason(err), type: "error" });

  const handlePreview = () =>
    previewMutation.mutate(request(), { onSuccess: setPreview, onError: err => fail(err, "Could not preview the audience") });

  const done = (message: string) => {
    toast({ title: message, type: "success" });
    router.push("/staff/announcements");
  };

  const handleSave = async () => {
    setAction("save");
    try {
      if (editing) await update.mutateAsync({ id: announcementId!, ...request() });
      else await create.mutateAsync(request());
      done(editing ? "Announcement updated" : "Draft saved");
    } catch (err) {
      fail(err, "Could not save announcement");
    }
  };

  const handleSend = async () => {
    setAction("send");
    try {
      if (editing) {
        await update.mutateAsync({ id: announcementId!, ...request() });
        await publish.mutateAsync(announcementId!);
      } else {
        await create.mutateAsync(request({ sendNow: true }));
      }
      done("Announcement sent");
    } catch (err) {
      fail(err, "Could not send announcement");
    }
  };

  const handleSchedule = async () => {
    setAction("schedule");
    try {
      const at = toApiLocalDateTime(scheduledAt);
      if (editing) {
        await update.mutateAsync({ id: announcementId!, ...request() });
        await schedule.mutateAsync({ id: announcementId!, scheduledAt: at });
      } else {
        await create.mutateAsync(request({ scheduledAt: at }));
      }
      done("Announcement scheduled");
    } catch (err) {
      fail(err, "Could not schedule announcement");
    }
  };

  if (editing && loadingExisting) {
    return (
      <div className="p-4 md:p-8">
        <Skeleton className="bg-bg-input-soft h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <div className="px-4 pt-3 md:hidden">
        <BackLink href="/staff/announcements" />
      </div>

      <div className="border-border-default bg-bg-card-subtle flex justify-between border-b px-4 py-3 md:px-30 xl:px-70">
        <h1 className="text-text-default text-base font-semibold">{editing ? "Edit Announcement" : "New Announcement"}</h1>
      </div>

      <form
        noValidate
        onSubmit={e => {
          e.preventDefault();
          formik.handleSubmit();
        }}
        className="text-text-default flex-1 overflow-y-auto px-4 pt-4 md:px-30 md:pt-8 xl:px-70"
      >
        <div className="border-border-default space-y-6 border-b pb-6">
          <h2 className="text-lg font-semibold">Announcement</h2>

          <div className="space-y-2">
            <Label htmlFor="title" className="text-text-default text-sm font-medium">
              Title<small className="text-text-destructive text-xs">*</small>
            </Label>
            <Input
              id="title"
              name="title"
              value={title}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Add title"
              className="bg-bg-input-soft! text-text-muted placeholder:text-text-hint border-none text-sm font-normal"
            />
            {touched.title && errors.title && <p className="text-text-destructive text-xs font-light">{errors.title}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="body" className="text-text-default text-sm font-medium">
              Message<small className="text-text-destructive text-xs">*</small>
            </Label>
            <Textarea
              id="body"
              name="body"
              value={body}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Add message"
              className="bg-bg-input-soft! focus-visible:border-ring focus-visible:ring-border-highlight text-text-muted flex h-32 w-full resize-none items-start rounded-md p-2 text-sm font-normal focus-visible:border-none! focus-visible:ring-2 focus-visible:ring-offset-2"
            />
            <div className="flex justify-between">
              {touched.body && errors.body ? <p className="text-text-destructive text-xs font-light">{errors.body}</p> : <span />}
              <span className="text-text-muted text-xs">
                {body.length.toLocaleString()} / {ANNOUNCEMENT_BODY_MAX.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="border-border-default space-y-6 border-b py-6">
          <h2 className="text-lg font-semibold">Audience</h2>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-5">
            <div className="space-y-2">
              <Label className="text-text-default text-sm font-medium">
                Send to<small className="text-text-destructive text-xs">*</small>
              </Label>
              <Select value={audience} onValueChange={v => setFieldValue("audience", v as AnnouncementAudience)}>
                <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
                  <SelectValue placeholder="Audience" />
                </SelectTrigger>
                <SelectContent className="bg-bg-card border-none">
                  {(Object.keys(AUDIENCE_LABEL) as AnnouncementAudience[]).map(a => (
                    <SelectItem key={a} className="text-text-default" value={a}>
                      {AUDIENCE_LABEL[a]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-text-muted text-xs">{AUDIENCE_HINT[audience]}</p>
            </div>

            <div className="space-y-2">
              <Label className="text-text-default text-sm font-medium">
                Branch{isBranchLimited && <small className="text-text-destructive text-xs">*</small>}
              </Label>
              <Select
                value={branchId === null ? ALL_BRANCHES : String(branchId)}
                onValueChange={v => {
                  setFieldValue("branchId", v === ALL_BRANCHES ? null : Number(v));
                  setFieldValue("classIds", []);
                  setFieldValue("armIds", []);
                  // People ticked under the old branch may not belong to the new one; the server rejects them ("not staff in this branch").
                  setFieldValue("parentUserIds", []);
                  setFieldValue("staffUserIds", []);
                }}
              >
                <SelectTrigger className="text-text-muted bg-bg-input-soft! w-full border-none text-sm font-normal">
                  <SelectValue placeholder="Branch" />
                </SelectTrigger>
                <SelectContent className="bg-bg-card border-none">
                  {!isBranchLimited && (
                    <SelectItem className="text-text-default" value={ALL_BRANCHES}>
                      All branches
                    </SelectItem>
                  )}
                  {visibleBranches.map(b => (
                    <SelectItem key={b.branch.id} className="text-text-default" value={String(b.branch.id)}>
                      {b.branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.branchId && <p className="text-text-destructive text-xs font-light">{errors.branchId}</p>}
            </div>
          </div>

          {usesClasses && (
            <ClassPicker
              classes={classList}
              classIds={classIds}
              armIds={armIds}
              onChange={(c, a) => {
                setFieldValue("classIds", c);
                setFieldValue("armIds", a);
              }}
              error={errors.classIds as string | undefined}
            />
          )}

          {usesSelected && (
            <div className="space-y-6">
              <p className="text-text-muted text-xs">Pick the exact people who should get this. You can choose parents, staff, or both.</p>
              <RecipientPicker
                title="Parents"
                noun="parents"
                options={parentOptions}
                loading={loadingParents}
                search={parentSearch}
                onSearch={setParentSearch}
                selected={selectedOf("parent", parentUserIds)}
                onToggle={(o, c) => toggleRecipient("parent", o, c)}
                onClear={() => setFieldValue("parentUserIds", [])}
              />
              <RecipientPicker
                title="Staff"
                noun="staff"
                options={staffOptions}
                loading={loadingStaff}
                search={staffSearch}
                onSearch={setStaffSearch}
                selected={selectedOf("staff", staffUserIds)}
                onToggle={(o, c) => toggleRecipient("staff", o, c)}
                onClear={() => setFieldValue("staffUserIds", [])}
              />
              {errors.parentUserIds && <p className="text-text-destructive text-xs font-light">{errors.parentUserIds as string}</p>}
            </div>
          )}

          <div className="bg-bg-state-soft flex flex-wrap items-center justify-between gap-3 rounded-md p-3">
            <p className="text-text-default text-sm">
              {preview ? (
                <>
                  This will reach <strong>{preview.parents}</strong> parent{preview.parents !== 1 && "s"} and <strong>{preview.staff}</strong> staff.
                </>
              ) : (
                "Check who this will reach before sending."
              )}
            </p>
            <Button
              type="button"
              disabled={problem || previewMutation.isPending}
              onClick={handlePreview}
              className="bg-bg-state-secondary border-border-darker text-text-default h-7 border px-2.5 text-sm font-medium"
            >
              {previewMutation.isPending && <Spinner />}
              Preview audience
            </Button>
          </div>
        </div>

        {canSend && (
          <div className="space-y-2 py-6">
            <Label htmlFor="scheduledAt" className="text-text-default text-sm font-medium">
              Schedule for later <span className="text-text-default text-xs font-light">(school time, optional)</span>
            </Label>
            <Input
              id="scheduledAt"
              name="scheduledAt"
              type="datetime-local"
              value={scheduledAt}
              onChange={handleChange}
              className="bg-bg-input-soft! text-text-muted w-full border-none text-sm font-normal sm:w-64"
            />
          </div>
        )}

        <div className="border-border-default bg-bg-default sticky bottom-0 w-full border-t py-3">
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              onClick={() => router.push("/staff/announcements")}
              className="bg-bg-state-soft text-text-subtle hover:bg-bg-state-soft-hover! h-7! text-sm"
            >
              Cancel
            </Button>

            <div className="flex gap-2">
              <Button
                type="button"
                disabled={problem || saving}
                onClick={handleSave}
                className="bg-bg-state-secondary border-border-darker text-text-default h-7! border text-sm font-medium"
              >
                {saving && action === "save" && <Spinner />}
                {editing ? "Save Changes" : "Save Draft"}
              </Button>
              {canSend && (
                <>
                  <Button
                    type="button"
                    disabled={problem || saving || !scheduledAt}
                    onClick={handleSchedule}
                    className="bg-bg-state-secondary border-border-darker text-text-default h-7! border text-sm font-medium"
                  >
                    {saving && action === "schedule" && <Spinner />}
                    Schedule
                  </Button>
                  <Button
                    type="submit"
                    disabled={problem || saving}
                    className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default h-7! text-sm"
                  >
                    {saving && action === "send" && <Spinner className="text-text-white-default" />}
                    Send Now
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
