"use client";
import { Announcement, AnnouncementStatus } from "@/api/announcement";
import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { Modal } from "@/components/Modal";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  useCancelAnnouncementSchedule,
  useDeleteAnnouncement,
  useGetAnnouncements,
  usePublishAnnouncement,
  useScheduleAnnouncement,
  useWithdrawAnnouncement,
} from "@/hooks/queryHooks/useAnnouncement";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { getApiErrorReason, getErrorStateProps } from "@/lib/apiError";
import { canManageAnnouncement, canSendAnnouncement } from "@/lib/permissions/announcement";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AUDIENCE_LABEL, canEditAnnouncement, createdAgo, formatLocal, readSummary, STATUS_LABEL, STATUS_STYLE, toApiLocalDateTime } from "./utils";

const FILTERS: { value: AnnouncementStatus | undefined; label: string }[] = [
  { value: undefined, label: "All" },
  { value: "DRAFT", label: "Drafts" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "PUBLISHED", label: "Sent" },
  { value: "WITHDRAWN", label: "Withdrawn" },
];

type Pending = { kind: "withdraw" | "delete" | "schedule" | "view"; announcement: Announcement };

export const Announcements = () => {
  useBreadcrumb([{ label: "Announcements", url: "" }]);
  const router = useRouter();
  const { permissions, branchIds, isMain, isAdmin, adminBranchIds } = useLoggedInUser();
  const canManage = canManageAnnouncement(permissions);
  const canSend = canSendAnnouncement(permissions);
  // Branch-limited staff can read school-wide announcements but get 403 changing them.
  const isBranchLimited = !(isMain || isAdmin || (adminBranchIds?.length ?? 0) > 0) && (branchIds?.length ?? 0) > 0;

  const [status, setStatus] = useState<AnnouncementStatus | undefined>();
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Pending | null>(null);
  const [scheduleAt, setScheduleAt] = useState("");

  const { data, isPending, isError, error, isFetching } = useGetAnnouncements({ status, page });
  const publish = usePublishAnnouncement();
  const schedule = useScheduleAnnouncement();
  const cancelSchedule = useCancelAnnouncementSchedule();
  const withdraw = useWithdrawAnnouncement();
  const remove = useDeleteAnnouncement();

  const busy = publish.isPending || schedule.isPending || cancelSchedule.isPending || withdraw.isPending || remove.isPending;

  const run = async (action: () => Promise<unknown>, successTitle: string, failTitle: string) => {
    try {
      await action();
      toast({ title: successTitle, type: "success" });
      setPending(null);
    } catch (err) {
      toast({ title: failTitle, description: getApiErrorReason(err), type: "error" });
    }
  };

  const items = data?.content ?? [];

  return (
    <div className="space-y-5 p-4 md:px-8 md:py-6">
      <Modal
        open={pending?.kind === "withdraw"}
        setOpen={open => !open && !busy && setPending(null)}
        title="Withdraw announcement?"
        className="block"
        ActionButton={
          <Button
            disabled={busy}
            onClick={() =>
              pending && run(() => withdraw.mutateAsync(pending.announcement.id), "Announcement withdrawn", "Could not withdraw announcement")
            }
            className="bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover! h-7 rounded-md text-sm font-medium"
          >
            {busy && <Spinner className="text-text-white-default" />}
            Withdraw
          </Button>
        }
      >
        <DialogDescription className="text-text-subtle px-6 py-5 text-sm">
          This removes “{pending?.announcement.title}” from every recipient’s notification list. It cannot be undone.
        </DialogDescription>
      </Modal>

      <Modal
        open={pending?.kind === "delete"}
        setOpen={open => !open && !busy && setPending(null)}
        title="Delete announcement?"
        className="block"
        ActionButton={
          <Button
            disabled={busy}
            onClick={() => pending && run(() => remove.mutateAsync(pending.announcement.id), "Announcement deleted", "Could not delete announcement")}
            className="bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover! h-7 rounded-md text-sm font-medium"
          >
            {busy && <Spinner className="text-text-white-default" />}
            Delete
          </Button>
        }
      >
        <DialogDescription className="text-text-subtle px-6 py-5 text-sm">
          This hides “{pending?.announcement.title}” from the list.
          {pending?.announcement.status === "PUBLISHED" || pending?.announcement.status === "SCHEDULED"
            ? " A sent announcement is also withdrawn from every recipient."
            : ""}
        </DialogDescription>
      </Modal>

      <Modal
        open={pending?.kind === "schedule"}
        setOpen={open => !open && !busy && setPending(null)}
        title="Schedule announcement"
        className="block"
        ActionButton={
          <Button
            disabled={busy || !scheduleAt}
            onClick={() =>
              pending &&
              run(
                () => schedule.mutateAsync({ id: pending.announcement.id, scheduledAt: toApiLocalDateTime(scheduleAt) }),
                "Announcement scheduled",
                "Could not schedule announcement",
              )
            }
            className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default h-7 rounded-md text-sm font-medium"
          >
            {busy && <Spinner className="text-text-white-default" />}
            Schedule
          </Button>
        }
      >
        <div className="space-y-2 px-6 py-5">
          <p className="text-text-subtle text-sm">Pick a future date and time (school time).</p>
          <Input type="datetime-local" value={scheduleAt} onChange={e => setScheduleAt(e.target.value)} />
        </div>
      </Modal>

      <Modal
        open={pending?.kind === "view"}
        setOpen={open => !open && setPending(null)}
        title={pending?.announcement.title}
        className="block"
        showFooter={false}
      >
        <div className="max-h-[60vh] space-y-3 overflow-y-auto px-6 py-5">
          <p className="text-text-muted text-xs">
            {pending && AUDIENCE_LABEL[pending.announcement.audience]} · {pending && createdAgo(pending.announcement.createdAt)}
          </p>
          {/* Plain text with line breaks kept; shown in full, not truncated. */}
          <p className="text-text-default text-sm whitespace-pre-line">{pending?.announcement.body}</p>
        </div>
      </Modal>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-text-default text-lg font-semibold">Announcements</h1>
          <p className="text-text-subtle text-sm">Free in-app notices. Nothing is charged and no SMS or email is sent.</p>
        </div>
        <PermissionCheck permissionUtility={canManageAnnouncement}>
          <Button
            onClick={() => router.push("/staff/announcements/new")}
            className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default h-8 rounded-md px-3 text-sm font-medium"
          >
            New announcement
          </Button>
        </PermissionCheck>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map(f => (
          <Button
            key={f.label}
            onClick={() => {
              setStatus(f.value);
              setPage(1);
            }}
            className={cn(
              "h-7 rounded-md px-2.5 text-sm font-medium",
              status === f.value ? "bg-bg-state-primary text-text-white-default" : "bg-bg-state-soft text-text-subtle",
            )}
          >
            {f.label}
          </Button>
        ))}
        {isFetching && !isPending && <Spinner className="text-text-muted size-4 self-center" />}
      </div>

      {isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map(i => (
            <Skeleton key={i} className="bg-bg-input-soft h-24 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorComponent title="Could not get announcements" {...getErrorStateProps(error)} />
      ) : items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-text-default text-base font-medium">No announcements</p>
          <p className="text-text-muted text-sm">Announcements you create will show up here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map(a => {
            // Branch-limited staff can't change a school-wide (branchId null) announcement.
            const locked = isBranchLimited && a.branchId === null;
            const read = readSummary(a);
            return (
              <li key={a.id} className="border-border-default bg-bg-card space-y-2 rounded-lg border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <button type="button" onClick={() => setPending({ kind: "view", announcement: a })} className="min-w-0 text-left">
                    <p className="text-text-default truncate text-sm font-semibold">{a.title}</p>
                    <p className="text-text-subtle line-clamp-2 text-xs whitespace-pre-line">{a.body}</p>
                  </button>
                  <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", STATUS_STYLE[a.status])}>{STATUS_LABEL[a.status]}</span>
                </div>

                <p className="text-text-muted text-xs">
                  {AUDIENCE_LABEL[a.audience]}
                  {a.status === "SCHEDULED" && a.scheduledAt ? ` · Goes out ${formatLocal(a.scheduledAt)}` : ""}
                  {a.status === "PUBLISHED" && a.publishedAt ? ` · Sent ${formatLocal(a.publishedAt)}` : ""}
                  {a.status === "WITHDRAWN" && a.withdrawnAt ? ` · Withdrawn ${formatLocal(a.withdrawnAt)}` : ""}
                  {read ? ` · ${read}` : ""}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {canManage && canEditAnnouncement(a) && (
                    <Button
                      disabled={locked}
                      onClick={() => router.push(`/staff/announcements/${a.id}/edit`)}
                      className="bg-bg-state-secondary border-border-darker text-text-default h-7 border px-2.5 text-xs font-medium"
                    >
                      Edit
                    </Button>
                  )}
                  {canSend && a.status === "DRAFT" && (
                    <>
                      <Button
                        disabled={locked || busy}
                        onClick={() => run(() => publish.mutateAsync(a.id), "Announcement sent", "Could not send announcement")}
                        className="bg-bg-state-primary text-text-white-default h-7 px-2.5 text-xs font-medium"
                      >
                        Send now
                      </Button>
                      <Button
                        disabled={locked}
                        onClick={() => {
                          setScheduleAt("");
                          setPending({ kind: "schedule", announcement: a });
                        }}
                        className="bg-bg-state-secondary border-border-darker text-text-default h-7 border px-2.5 text-xs font-medium"
                      >
                        Schedule
                      </Button>
                    </>
                  )}
                  {canSend && a.status === "SCHEDULED" && (
                    <Button
                      disabled={locked || busy}
                      onClick={() => run(() => cancelSchedule.mutateAsync(a.id), "Schedule cancelled", "Could not cancel schedule")}
                      className="bg-bg-state-secondary border-border-darker text-text-default h-7 border px-2.5 text-xs font-medium"
                    >
                      Cancel schedule
                    </Button>
                  )}
                  {canSend && a.status === "PUBLISHED" && (
                    <Button
                      disabled={locked}
                      onClick={() => setPending({ kind: "withdraw", announcement: a })}
                      className="bg-bg-state-secondary border-border-darker text-text-default h-7 border px-2.5 text-xs font-medium"
                    >
                      Withdraw
                    </Button>
                  )}
                  {/* Deleting a sent one also withdraws it, which needs the send permission as well. */}
                  {canManage && (a.status !== "PUBLISHED" || canSend) && (
                    <Button
                      disabled={locked}
                      onClick={() => setPending({ kind: "delete", announcement: a })}
                      className="text-text-destructive h-7 bg-transparent px-2.5 text-xs font-medium"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <Button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="bg-bg-state-soft text-text-subtle h-7 text-sm">
            Previous
          </Button>
          <span className="text-text-subtle text-sm">
            Page {data.number + 1} of {data.totalPages}
          </span>
          <Button disabled={page >= data.totalPages} onClick={() => setPage(p => p + 1)} className="bg-bg-state-soft text-text-subtle h-7 text-sm">
            Next
          </Button>
        </div>
      )}
    </div>
  );
};
